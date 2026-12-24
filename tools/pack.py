"""Packs clean.json (from clean.py) into data/trains.bin and data/stations.json. All numbers are LEB128 varints."""
import json, math, gzip, sys, collections as C
d = json.load(open(sys.argv[1])); pos = d['pos']
km = lambda a, b: math.hypot((a[0]-b[0])*math.cos(math.radians((a[1]+b[1])/2)), a[1]-b[1])*111.2
trips = []; cut = 0
for no, nm, ty, days, r in d['trips']:
    if no.startswith('0'): continue   # specials only ran on some dates, which the data does not give
    zero = all(a == b for _, a, b, _ in r[1:-1]) and ty in ('Pass', 'MEMU', 'DEMU', 'Hyd')   # local trains with no halts written down: count every station
    q = [[c, a, b, i in (0, len(r)-1) or b > a or zero] for i, (c, a, b, _) in enumerate(r) if c in pos]
    i = 1
    while i < len(q)-1:   # a station that would need an impossible detour is a wrong code: leave it out
        A, B, X = pos[q[i-1][0]], pos[q[i+1][0]], pos[q[i][0]]
        if km(A, X)+km(X, B) > km(A, B)*2.2+60 and max(km(A, X)/max(1, q[i][1]-q[i-1][2]), km(X, B)/max(1, q[i+1][1]-q[i][2])) > 2.6: q.pop(i); cut += 1; i = max(1, i-1)
        else: i += 1
    if len(q) < 2 or not any(days): continue
    if any(km(pos[a[0]], pos[b[0]]) > 30 and km(pos[a[0]], pos[b[0]])/max(1, b[1]-a[2]) > 2.7 for a, b in zip(q, q[1:])): cut += 1; continue   # still faster than 160 km/h somewhere: do not trust it
    trips.append((no, nm, days, q))
codes = sorted({s[0] for *_, q in trips for s in q}, key=lambda c: (round(pos[c][0]*4), pos[c][1])); ix = {c: i for i, c in enumerate(codes)}
out = bytearray()
def put(n):
    while n > 127: out.append(n & 127 | 128); n >>= 7
    out.append(n)
zig = lambda n: n*2 if n >= 0 else -n*2-1
put(len(trips))
for no, nm, days, q in trips:
    put(sum(1 << i for i, v in enumerate(days) if v)); put(q[0][1]); put(len(q)); t, last = q[0][1], 0
    for c, a, b, s in q: put(zig(ix[c]-last)); last = ix[c]; put((a-t)*2+s); t = a; 
    for c, a, b, s in q:
        if s: put(b-a)
open('data/trains.bin', 'wb').write(gzip.compress(bytes(out), 9, mtime=0))
uses = C.Counter(s[0] for *_, q in trips for s in q if s[3])
tidy = lambda s: ' '.join(w if len(w) > 3 and w.isupper() is False else w.capitalize() for w in s.replace('.', ' ').split())
json.dump({'code': codes, 'name': [tidy(d['name'][c]) for c in codes], 'at': [round(v, 3) for c in codes for v in pos[c]], 'stops': [uses[c] for c in codes], 'train': [no for no, *_ in trips], 'called': [tidy(nm) for _, nm, *_ in trips]}, open('data/stations.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(trips), 'trains', len(codes), 'stations', sum(1 for c in codes if uses[c]), 'with a stop', cut, 'cut', sum(uses.values()), 'stops', len(out), 'bytes')
