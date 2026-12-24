import json,math,collections as C,struct,gzip,statistics as st
T=json.load(open('dl/trains.json',encoding='utf8')); S={s['code']:s for s in json.load(open('dl/stations.json',encoding='utf8'))}
sec=lambda s:None if not s else int(s[:2])*60+int(s[3:5])
km=lambda a,b:math.hypot((a[0]-b[0])*math.cos(math.radians((a[1]+b[1])/2)),a[1]-b[1])*111.2
pos={c:(s['coordinates']['longitude'],s['coordinates']['latitude']) for c,s in S.items() if s['coordinates'].get('latitude') and 68<s['coordinates']['longitude']<98 and 6<s['coordinates']['latitude']<37}
name={}; trips=[]; seen=set(); drop=C.Counter(); halts=C.Counter()
for t in T:
    r=[]; last=-1; ok=True
    for x in t['completeOrderedRoute']:
        a,d=sec(x['arrivalTime']),sec(x['departureTime']); name.setdefault(x['stationCode'],x['stationName'])
        if a is None and d is None: drop['untimed stop']+=1; continue
        a=d if a is None else a; d=a if d is None else d; base=(x['journeyDay']-1)*1440; A=base+a; Dp=base+d
        if Dp<A: Dp+=1440
        while A<last: A+=1440; Dp+=1440
        halts[min(Dp-A,6)]+=1; last=Dp; r.append((x['stationCode'],A,Dp,x['distance']))
    if len(r)<2: drop['short']+=1; continue
    if r[-1][1]-r[0][2]>5760: drop['over 4 days']+=1; continue
    trips.append((t['trainNumber'],t['trainName'],t['type'],[t['runningDays'][d] for d in ('SUN','MON','TUE','WED','THU','FRI','SAT')],r))
print(len(trips),drop,'halts',sorted(halts.items()))
# stations whose place cannot be right: most of the trains through them would need over 140 km/h on both sides
def suspects():
    bad=C.Counter(); n=C.Counter()
    for *_,r in trips:
        q=[(c,a,d) for c,a,d,_ in r if c in pos]
        for i in range(1,len(q)-1):
            p,c,z=q[i-1],q[i],q[i+1]; n[c[0]]+=1; d1,d2,d3=km(pos[p[0]],pos[c[0]]),km(pos[c[0]],pos[z[0]]),km(pos[p[0]],pos[z[0]])
            if d1+d2>d3+25 and d1+d2>3*d3+10: bad[c[0]]+=1
    return [c for c in bad if bad[c]>n[c]*.5]
moved=set()
for _ in range(4):
    b=suspects(); print('misplaced',len(b),b[:14]); moved|=set(b)
    for c in b: del pos[c]
    if not b: break
need={c for *_,r in trips for c,*_ in r}-set(pos); est=C.defaultdict(list)
for *_,r in trips:
    for i,(c,a,d,_) in enumerate(r):
        if c not in need: continue
        L=next((r[j] for j in range(i-1,-1,-1) if r[j][0] in pos),None); R=next((r[j] for j in range(i+1,len(r)) if r[j][0] in pos),None)
        if L and R:
            f=(a-L[2])/max(1,R[1]-L[2]); f=min(1,max(0,f)); A,B=pos[L[0]],pos[R[0]]; est[c].append((A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f))
for c,v in est.items(): pos[c]=(st.median(p[0] for p in v),st.median(p[1] for p in v))
print('placed by neighbours',len(est),'still nowhere',len(need-set(est)),sorted(need-set(est))[:20])
v=[]
for no,*_,r in trips:
    q=[x for x in r if x[0] in pos]
    for a,b in zip(q,q[1:]):
        k=km(pos[a[0]],pos[b[0]]); s=k/max(1,b[1]-a[2])*60
        if s>140 and k>15: v.append((round(s),round(k),no,a[0],b[0]))
v.sort(reverse=True); print('impossible hops',len(v),v[:10],C.Counter(x[2] for x in v).most_common(5))
json.dump({'pos':pos,'name':{c:(S[c]['name'] if c in S else name[c]) for c in name},'state':{c:S[c]['state'] for c in S},'trips':trips,'guess':sorted(est)},open('clean.json','w'))
