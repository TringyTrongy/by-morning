import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { unpack, weave, searcher, journey, rails, DAY, WEEK, CHANGE } from '../src/rail.js';

const S = JSON.parse(readFileSync(new URL('../data/stations.json', import.meta.url))), T = unpack(gunzipSync(readFileSync(new URL('../data/trains.bin', import.meta.url)))), W = weave(T), n = S.code.length, go = searcher(T, W, n), id = (c) => S.code.indexOf(c), FRI9 = 5 * DAY + 21 * 60;

/** The same question answered the slow way: keep relaxing every train until nothing improves. */
function slow(from, t0, most) {
  const best = new Int32Array(n).fill(1e9); best[from] = 0; let again = true;
  while (again) { again = false; for (let k = 0; k < T.count; k++) for (let d = 0; d < 7; d++) if (T.days[k] >> d & 1) for (let w = -1; w <= 1; w++) { const s = d * DAY + w * WEEK - t0; let on = false; for (let i = T.first[k]; i < T.first[k + 1]; i++) { if (!T.stop[i]) continue; const c = T.at[i], a = s + T.arr[i], l = s + T.dep[i]; if (on && a <= most && a < best[c]) { best[c] = a; again = true; } if (!on && l >= 0 && l <= most && best[c] + (c === from ? 0 : CHANGE) <= l) on = true; } } }
  return best;
}
test('the fast search agrees with the slow one', () => { for (const [c, t, h] of [['MAS', FRI9, 720], ['JBP', 2 * DAY + 300, 600], ['GHY', 6 * DAY + 1380, 900], ['TVC', 30, 480]]) { const a = go(id(c), t, h).reach, b = slow(id(c), t, h); let off = 0; for (let i = 0; i < n; i++) if (a[i] !== b[i]) off++; assert.equal(off, 0, `${c}: ${off} differ`); } });
test('every journey can be made: right order, time to change, trains that stop and run that day', () => {
  const R = go(id('MAS'), FRI9); let seen = 0;
  for (let i = 0; i < n; i++) { if (R.reach[i] > DAY || i === R.from) continue; const j = journey(T, R, i); assert.ok(j.length, S.code[i]); assert.equal(j[0].from, R.from); assert.equal(j.at(-1).to, i); assert.equal(j.at(-1).arrive, R.reach[i]); seen++;
    j.forEach((l, q) => { assert.ok(T.stop[l.a] && T.stop[l.b] && l.arrive >= l.leave && l.leave >= 0); if (q) { assert.equal(l.from, j[q - 1].to); assert.ok(l.leave - j[q - 1].arrive >= CHANGE); } const d = Math.floor(((FRI9 + l.leave - T.dep[l.a]) % WEEK + WEEK) % WEEK / DAY); assert.ok(T.days[l.train] >> d & 1); }); }
  assert.ok(seen > 1000);
});
test('a longer night never loses a station', () => { const a = go(id('NDLS'), FRI9, 600).reach, b = go(id('NDLS'), FRI9, 1200).reach; for (let i = 0; i < n; i++) if (a[i] < 1e9) assert.equal(a[i], b[i]); });
test('the week is a loop: Saturday night runs into Sunday', () => assert.ok(go(id('NDLS'), 6 * DAY + 23 * 60).reach.filter((t) => t > 60 && t <= 600).length > 200));
test('lines start where a line has already arrived', () => { const R = go(id('HWH'), FRI9), at = new Map([[R.from, 0]]); for (const [a, b, s, e] of rails(T, R, n)) { assert.ok(e >= s); at.set(b, e); } for (const [a, b, s] of rails(T, R, n)) assert.ok(at.has(a) && at.get(a) <= s); });
test('no train in the data goes faster than 162 km/h over a long hop', () => { const km = (a, b) => Math.hypot((S.at[2 * a] - S.at[2 * b]) * Math.cos((S.at[2 * a + 1] + S.at[2 * b + 1]) * Math.PI / 360), S.at[2 * a + 1] - S.at[2 * b + 1]) * 111.2; for (let k = 0; k < T.count; k++) for (let i = T.first[k]; i < T.first[k + 1] - 1; i++) { const d = km(T.at[i], T.at[i + 1]); if (d > 31) assert.ok(d / Math.max(1, T.arr[i + 1] - T.dep[i]) < 2.72, S.train[k]); } });
test('the numbers on the page', () => { assert.equal(T.count, 4979); assert.equal(S.train.length, 4979); });
