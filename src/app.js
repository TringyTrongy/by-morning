import { unpack, weave, searcher, journey, rails, DAY } from './rail.js';
import { finder } from './find.js';

const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)'), cv = $('map'), c = cv.getContext('2d');
const HOME = 'MAS', SHORT = { MAS: 'Chennai', NDLS: 'New Delhi', HWH: 'Howrah', CSTM: 'Mumbai', BCT: 'Mumbai Central' };
let find, until = DAY, S, T, W, go, R = null, L = [], from = 0, now = 0, playing = false, last = 0, chosen = -1, X, Y, order = [], dot = 1, back = null, k = 1, VW = 0, VH = 0;
const mins = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, start = () => +$('day').value * DAY + +$('hour').value * 60, DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const at = (t) => { const m = start() + Math.round(t); return `${mins(m % DAY)}`; }, dayOf = (t) => DAYS[Math.floor((start() + t) / DAY) % 7], label = (i) => SHORT[S.code[i]] || S.name[i].replace(/ (Jn|Jn\.|Junction)$/, '');

function size() {
  const r = cv.getBoundingClientRect(); k = Math.min(2, devicePixelRatio || 1); VW = r.width; VH = r.height; cv.width = VW * k; cv.height = VH * k; if (!S) return;
  const wide = VW > 860 || VW > VH * 1.3, top = wide ? 22 : ($('way').hidden ? $('state') : $('way')).getBoundingClientRect().bottom - r.top + 4, lat = (v) => Math.log(Math.tan(Math.PI / 4 + v * Math.PI / 360)) * 180 / Math.PI;
  const x0 = 68.8, x1 = 96, y0 = lat(8), y1 = lat(34.2), box = wide ? [VW * 0.36, top, VW - 24, VH - 18] : [10, top, VW - 10, VH - 8], z = Math.min((box[2] - box[0]) / (x1 - x0), (box[3] - box[1]) / (y1 - y0)), ox = (box[0] + box[2]) / 2 - (x0 + x1) / 2 * z, oy = (box[1] + box[3]) / 2 + (y0 + y1) / 2 * z;
  const n = S.code.length; X = new Float32Array(n); Y = new Float32Array(n); for (let i = 0; i < n; i++) { X[i] = ox + S.at[2 * i] * z; Y[i] = oy - lat(S.at[2 * i + 1]) * z; } dot = Math.max(0.75, z / 30);
  back = document.createElement('canvas'); back.width = cv.width; back.height = cv.height; const b = back.getContext('2d'); b.scale(k, k); b.fillStyle = '#ffcb05'; b.fillRect(0, 0, VW, VH); b.fillStyle = '#b98f00'; for (let i = 0; i < n; i++) b.fillRect(X[i] - dot * 0.6, Y[i] - dot * 0.6, dot * 1.2, dot * 1.2);
  draw();
}
function draw() {
  if (!back || !R) return; c.setTransform(k, 0, 0, k, 0, 0); c.drawImage(back, 0, 0, VW, VH); const n = S.code.length;
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#14110a';
  for (const [a, b, w] of [[0, 180, 2.6], [180, 480, 1.8], [480, 1e9, 1.1]]) { c.lineWidth = w * Math.max(0.8, dot); c.beginPath(); for (const [p, q, s, e] of L) { if (s > now) break; if (s < a || s >= b) continue; const f = e <= now ? 1 : (now - s) / Math.max(1, e - s); c.moveTo(X[p], Y[p]); c.lineTo(X[p] + (X[q] - X[p]) * f, Y[p] + (Y[q] - Y[p]) * f); } c.stroke(); }
  c.fillStyle = '#14110a'; c.beginPath(); for (let i = 0; i < n; i++) if (R.reach[i] <= now) { const r = dot * (S.stops[i] > 60 ? 2.1 : S.stops[i] > 20 ? 1.5 : 1.05); c.moveTo(X[i] + r, Y[i]); c.arc(X[i], Y[i], r, 0, 7); } c.fill();
  if (now > 0 && now < DAY) { c.fillStyle = '#c8102e'; c.beginPath(); for (const [p, q, s, e] of L) { if (s > now) break; if (e <= now) continue; const f = (now - s) / Math.max(1, e - s), x = X[p] + (X[q] - X[p]) * f, y = Y[p] + (Y[q] - Y[p]) * f, r = 1.9 * Math.max(1, dot); c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill(); }
  if (chosen >= 0 && R.reach[chosen] < 1e9) { const legs = journey(T, R, chosen); for (const [col, w] of [['#fff', 11], ['#14110a', 4.5]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const l of legs) for (let i = l.a + 1; i <= l.b; i++) { const p = T.at[i - 1], q = T.at[i]; if (apart(p, q) >= GAP) continue; c.moveTo(X[p], Y[p]); c.lineTo(X[q], Y[q]); } c.stroke(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(X[chosen], Y[chosen], 11, 0, 7); c.fill(); c.fillStyle = '#14110a'; c.beginPath(); c.arc(X[chosen], Y[chosen], 7.5, 0, 7); c.fill(); }
  mark(from, '#14110a'); names();
}
function mark(i, col) { c.fillStyle = '#fff'; c.beginPath(); c.arc(X[i], Y[i], 9, 0, 7); c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.stroke(); }
function names() { // the big places reached so far, where there is room for them
  c.font = `800 ${VW > 860 ? 16 : 13}px Anek, sans-serif`; c.textBaseline = 'middle'; const taken = [[X[from] - 14, Y[from] - 14, X[from] + 14, Y[from] + 14]]; let count = 0;
  const put = (i, must) => { const w = c.measureText(label(i)).width, h = 20; for (const [x, y] of [[X[i] + 9, Y[i]], [X[i] - 9 - w, Y[i]]]) { const b = [x - 4, y - h / 2, x + w + 4, y + h / 2]; if (b[0] < 4 || b[2] > VW - 4 || b[1] < 4 || b[3] > VH) continue; if (!must && taken.some((t) => b[0] < t[2] + 5 && b[2] > t[0] - 5 && b[1] < t[3] + 5 && b[3] > t[1] - 5)) continue; taken.push(b); c.fillStyle = '#ffcb05'; c.globalAlpha = 0.9; c.fillRect(b[0], b[1], b[2] - b[0], h); c.globalAlpha = 1; c.fillStyle = '#14110a'; c.fillText(label(i), x, y + 1); return true; } };
  if (chosen >= 0) { put(chosen, true); if (R.reach[chosen] < 1e9) { for (const l of journey(T, R, chosen)) put(l.from); return; } } for (const i of order) { if (count >= (VW > 860 ? 16 : 7)) break; if (i !== from && i !== chosen && R.reach[i] <= now && Math.hypot(X[i] - X[from], Y[i] - Y[from]) > 40 && put(i)) count++; }
}
function tell(loud) {
  let n = 0, far = 0, best = -1; const o = [S.at[2 * from], S.at[2 * from + 1]]; for (let i = 0; i < S.code.length; i++) if (R.reach[i] <= now && i !== from) { n++; const d = Math.hypot((S.at[2 * i] - o[0]) * Math.cos(o[1] * Math.PI / 180), S.at[2 * i + 1] - o[1]); if (d > far && S.stops[i] > 12) { far = d; best = i; } }
  const s = (now === 0 ? `It is ${mins(start() % DAY)} on ${dayOf(0)}. Press play, or drag the marker.` : n === 0 ? 'No train has got you anywhere yet.' : `You could be at ${n === 1 ? 'one other station' : `any of ${n.toLocaleString('en-IN')} stations`}${best >= 0 ? `, as far as ${label(best)}` : ''}. Tap one, or drag the marker.`);
  $('state').textContent = s; $('time').textContent = `${at(now)}, ${dayOf(now)}`; $('t').value = now; $('t').style.setProperty('--fill', `${now / DAY * 100}%`); $('t').setAttribute('aria-valuetext', `${at(now)} on ${dayOf(now)}. ${s}`); if (loud) { $('heard').textContent = `From ${label(from)}, ${at(now)}. ${s}`; list(); }
}
function list() { // the busiest places reached so far, in words
  const got = order.filter((i) => i !== from && R.reach[i] <= now).slice(0, 30).sort((a, b) => R.reach[a] - R.reach[b]); $('listed').textContent = got.length ? `From ${label(from)}, by ${at(now)} on ${dayOf(now)}` : `Nowhere yet from ${label(from)}`;
  $('list').replaceChildren(...got.map((i) => { const e = document.createElement('li'), b = document.createElement('button'), t = document.createElement('b'); t.textContent = at(R.reach[i]); b.append(t, ` ${label(i)}`); b.onclick = () => show(i); e.append(b); return e; }));
}
function show(i) { stop(); way(i); draw(); $('view').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' }); $('way').focus({ preventScroll: true }); }
function set(t) { now = Math.max(0, Math.min(DAY, t)); tell(); draw(); }
const GAP = 70, apart = (a, b) => Math.hypot((S.at[2 * a] - S.at[2 * b]) * Math.cos(S.at[2 * a + 1] * Math.PI / 180), S.at[2 * a + 1] - S.at[2 * b + 1]) * 111.2;
// Some records skip hundreds of km. Those get no line.
function look() { R = go(from, start()); L = rails(T, R, S.code.length).filter(([a, b]) => apart(a, b) < GAP); $('name').textContent = label(from); $('name').className = label(from).length > 9 ? 'long' : ''; if (chosen >= 0) way(chosen); tell(); draw(); }
function leave(i, loud) { if (i < 0) return; from = i; shut(); look(); if (loud) { size(); tell(true); } }
function shut() { const was = !$('way').hidden; chosen = -1; $('way').hidden = true; if (was && VW <= 860) size(); }
function way(i) {
  chosen = i; const j = R.reach[i] < 1e9 ? journey(T, R, i) : []; $('way').hidden = false; $('wayname').textContent = label(i);
  $('legs').replaceChildren(...(j.length ? j.map((l) => { const e = document.createElement('li'), b = document.createElement('b'); b.textContent = `${dayOf(l.leave).slice(0, 3)} ${at(l.leave)} to ${dayOf(l.arrive) === dayOf(l.leave) ? '' : `${dayOf(l.arrive).slice(0, 3)} `}${at(l.arrive)}`; e.append(b, ` ${S.train[l.train]} ${S.called[l.train]}, ${label(l.from)} to ${label(l.to)}`); return e; }) : [Object.assign(document.createElement('li'), { textContent: S.stops[i] ? 'Not within a day of leaving.' : 'Trains pass here, but this timetable has none stopping.' })]));
  $('heard').textContent = `${label(i)}. ${[...$('legs').children].map((e) => e.textContent).join('. ')}`; if (VW <= 860) size();
}
function tick(t) { if (!playing) return; now += Math.min(60, t - last) / 1000 * 62; last = t; if (now >= until) { now = until; stop(); tell(true); } tell(); draw(); requestAnimationFrame(tick); }
function stop() { playing = false; until = DAY; $('play').textContent = 'Play'; }
function play() { if (playing) return stop(); until = DAY; if (now >= DAY) now = 0; shut(); if (calm.matches) { set(now < 600 ? 600 : DAY); tell(true); return; } playing = true; last = performance.now(); $('play').textContent = 'Pause'; requestAnimationFrame(tick); }

function near(x, y, any) { let b = -1, d = 30 ** 2; for (let i = 0; i < X.length; i++) { if (!any && !S.stops[i]) continue; const e = (X[i] - x) ** 2 + (Y[i] - y) ** 2 - Math.min(90, S.stops[i]); if (e < d) { d = e; b = i; } } return b; }
let down = null; const spot = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', (e) => { if (!R) return; const p = spot(e); down = { p, drag: Math.hypot(p[0] - X[from], p[1] - Y[from]) < 34, moved: false }; if (down.drag) { cv.setPointerCapture(e.pointerId); } });
cv.addEventListener('touchstart', (e) => { if (R) { const t = e.touches[0], p = spot(t); if (Math.hypot(p[0] - X[from], p[1] - Y[from]) < 34) e.preventDefault(); } }, { passive: false }); // only the marker holds the page still
cv.addEventListener('pointermove', (e) => { if (!down) { if (R) { const p = spot(e); cv.style.cursor = Math.hypot(p[0] - X[from], p[1] - Y[from]) < 34 ? 'grab' : 'pointer'; } return; } const p = spot(e); if (Math.hypot(p[0] - down.p[0], p[1] - down.p[1]) > 6) down.moved = true; if (down.drag && down.moved) { if (now === 0) now = 600; const i = near(...p); if (i >= 0 && i !== from) leave(i); } });
cv.addEventListener('pointerup', (e) => { const d = down; down = null; if (!d) return; if (d.drag && d.moved) { size(); tell(true); return; } if (d.moved) return; const i = near(...spot(e)); if (i < 0) return shut(), draw(); if (i === from) return; stop(); way(i); draw(); });
cv.addEventListener('pointercancel', () => { down = null; });
$('t').oninput = () => { stop(); set(+$('t').value); }; $('t').onchange = () => tell(true); $('play').onclick = play; $('here').onclick = () => { const i = chosen; if (now === 0) now = 600; leave(i, true); $('play').focus(); }; $('shut').onclick = () => { shut(); draw(); $('play').focus(); };
$('day').onchange = $('hour').onchange = () => { look(); tell(true); };
const seek = () => {
  const text = $('q').value.trim(); if (!text) return; const { at: i, like } = find(text), to = $('way2').value === 'to';
  if (i === undefined) { stop(); $('state').textContent = `I can’t find “${text}” in this timetable.${like.length ? ` Did you mean ${like.map((v) => label(v)).join(', ').replace(/, ([^,]*)$/, ' or $1')}?` : ''}`; $('heard').textContent = $('state').textContent; if (VW <= 860) size(); return; }
  $('q').value = ''; if (now === 0) now = 600; if (!to) { leave(i, true); return; } if (i === from) { $('state').textContent = 'You are already there.'; $('heard').textContent = $('state').textContent; return; } stop(); if (R.reach[i] < 1e9 && R.reach[i] > now) now = R.reach[i]; tell(true); way(i); draw();
};
$('way2').onchange = () => { $('q').placeholder = $('way2').value === 'to' ? 'Where to?' : 'Your station'; $('q').focus(); };
$('find').onsubmit = (e) => { e.preventDefault(); seek(); }; $('q').onchange = () => { if (/\([A-Z]+\)$/.test($('q').value)) seek(); };

for (let h = 0; h < 24; h++) $('hour').add(new Option(`${String(h).padStart(2, '0')}:00`, h)); $('hour').value = 21; $('day').value = 5;
try {
  const [s, z] = await Promise.all([fetch('data/stations.json').then((r) => r.json()), fetch('data/trains.bin').then((r) => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())]);
  S = s; T = unpack(new Uint8Array(z)); W = weave(T); go = searcher(T, W, S.code.length); order = S.code.map((_, i) => i).filter((i) => S.stops[i]).sort((a, b) => S.stops[b] - S.stops[a]); find = finder(S, order);
  $('places').append(...order.map((i) => Object.assign(document.createElement('option'), { value: `${S.name[i]} (${S.code[i]})` }))); from = Math.max(0, S.code.indexOf(HOME)); await document.fonts.load('800 16px Anek'); look(); new ResizeObserver(size).observe(cv); document.querySelector('.desk').inert = false; size(); if (!calm.matches) { play(); until = 600; } else { set(600); tell(true); } // run the first night, and stop at seven in the morning
} catch (e) { console.error(e); $('state').textContent = 'The timetable did not load. Try again in a moment.'; document.querySelector('.desk').hidden = true; }
