/** The timetable, and the search over it. Minutes count from Sunday 00:00; a week is a loop. */
export const DAY = 1440, WEEK = 10080, CHANGE = 20; // minutes allowed to change trains (my choice)

export function unpack(bytes) {
  let p = 0; const n = () => { let v = 0, s = 0, b; do { b = bytes[p++]; v += (b & 127) * 2 ** s; s += 7; } while (b & 128); return v; }, z = () => { const v = n(); return v & 1 ? -(v + 1) / 2 : v / 2; };
  const count = n(), first = new Int32Array(count + 1), days = new Uint8Array(count), at = [], arr = [], dep = [], stop = [];
  for (let k = 0; k < count; k++) {
    days[k] = n(); let t = n(), c = 0; const len = n(), from = at.length; first[k] = from;
    for (let i = 0; i < len; i++) { c += z(); const v = n(); t += v >> 1; at.push(c); arr.push(t); dep.push(t); stop.push(v & 1); }
    for (let i = from; i < at.length; i++) if (stop[i]) dep[i] += n();
  }
  first[count] = at.length; return { count, first, days, at: Uint16Array.from(at), arr: Int32Array.from(arr), dep: Int32Array.from(dep), stop: Uint8Array.from(stop) };
}

/** Every hop from one stop to the next, for every day a train starts, in order of departure through the week. */
export function weave(T) {
  const hop = [], next = [], train = []; for (let k = 0; k < T.count; k++) { let a = -1; for (let i = T.first[k]; i < T.first[k + 1]; i++) if (T.stop[i]) { if (a >= 0) { hop.push(a); next.push(i); train.push(k); } a = i; } }
  const at = new Int32Array(WEEK + 2), bits = T.days, N = hop.length; let total = 0;
  const each = (f) => { for (let h = 0; h < N; h++) for (let d = 0; d < 7; d++) if (bits[train[h]] >> d & 1) f(h, d, (d * DAY + T.dep[hop[h]]) % WEEK); };
  each((h, d, m) => { at[m + 1]++; total++; }); for (let m = 0; m <= WEEK; m++) at[m + 1] += at[m];
  const hops = new Int32Array(total), start = new Uint8Array(total), fill = at.slice(); each((h, d, m) => { const j = fill[m]++; hops[j] = h; start[j] = d; });
  return { at, hops, start, hop: Int32Array.from(hop), next: Int32Array.from(next), train: Int32Array.from(train) };
}

export function searcher(T, W, stations) {
  const board = new Int32Array(T.count * 7), stamp = new Int32Array(T.count * 7), when = new Int32Array(T.count * 7); let run = 0;
  /** Earliest arrival everywhere, leaving `from` at minute `t0` of the week. Times in the answer are minutes after t0. */
  return function search(from, t0, most = DAY) {
    run++; const reach = new Int32Array(stations).fill(1e9), via = new Int32Array(stations).fill(-1), on = new Int32Array(stations).fill(-1), used = []; reach[from] = 0;
    for (let t = 0; t <= most; t++) { // zero-minute hops within a minute are settled by a second pass
      const m = (t0 + t) % WEEK, a = W.at[m], b = W.at[m + 1];
      for (let turn = 0, more = b > a; more && turn < 4; turn++) {
        more = false;
        for (let j = a; j < b; j++) {
          const h = W.hops[j], i = W.hop[h], k = W.train[h], r = k * 7 + W.start[j], c = T.at[i];
          if (stamp[r] !== run) { if (reach[c] + (c === from ? 0 : CHANGE) > t) continue; stamp[r] = run; board[r] = i; when[r] = t - T.dep[i]; used.push(r); }
          else if (T.dep[i] < T.dep[board[r]]) continue;
          const q = W.next[h], e = T.at[q], arrive = when[r] + T.arr[q]; if (arrive < reach[e] && arrive <= most) { reach[e] = arrive; via[e] = q; on[e] = r; if (arrive === t) more = true; }
        }
      }
    }
    return { from, t0, most, reach, via, on, used, board: Int32Array.from(used, (r) => board[r]), shift: Int32Array.from(used, (r) => when[r]), boardOf: new Map(used.map((r) => [r, board[r]])) };
  };
}

/** The trains taken to reach `to`, first to last. */
export function journey(T, R, to) {
  const legs = []; let c = to; while (c !== R.from && R.via[c] >= 0 && legs.length < 40) { const r = R.on[c], i = R.boardOf.get(r), off = R.via[c], s = R.reach[c] - T.arr[off]; legs.unshift({ train: r / 7 | 0, from: T.at[i], to: c, leave: s + T.dep[i], arrive: R.reach[c], a: i, b: off }); c = T.at[i]; }
  return c === R.from ? legs : [];
}

/** The rails first travelled, as segments: from, to, and the minutes they are begun and finished. */
export function rails(T, R, stations) {
  const seen = new Int32Array(stations).fill(1e9), back = new Int32Array(stations).fill(-1), begun = new Int32Array(stations); seen[R.from] = 0; const order = R.used.map((_, j) => j).sort((x, y) => R.shift[x] + T.dep[R.board[x]] - R.shift[y] - T.dep[R.board[y]]);
  for (const j of order) { const k = R.used[j] / 7 | 0; let p = R.board[j]; for (let i = p + 1; i < T.first[k + 1]; i++) { const t = R.shift[j] + T.arr[i], c = T.at[i]; if (t > R.most) break; if (t < seen[c]) { seen[c] = t; back[c] = T.at[p]; begun[c] = R.shift[j] + T.dep[p]; } p = i; } }
  const out = []; for (let c = 0; c < stations; c++) if (back[c] >= 0) out.push([back[c], c, begun[c], seen[c]]); return out.sort((a, b) => a[2] - b[2]);
}
