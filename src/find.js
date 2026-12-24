/** Names people type that the 2016 timetable spells another way, or that could mean several stations. */
export const ALSO = {
  delhi: 'NDLS', mumbai: 'CSTM', bombay: 'CSTM', kolkata: 'HWH', calcutta: 'HWH', chennai: 'MAS', madras: 'MAS', bengaluru: 'SBC', bangalore: 'SBC', mysuru: 'MYS', kochi: 'ERS', cochin: 'ERS',
  thiruvananthapuram: 'TVC', trivandrum: 'TVC', prayagraj: 'ALD', trichy: 'TPJ', tiruchirappalli: 'TPJ', tiruchi: 'TPJ', pondicherry: 'PDY', pondy: 'PDY', baroda: 'BRC', gurugram: 'GGN', visakhapatnam: 'VSKP', vizag: 'VSKP',
  goa: 'MAO', ooty: 'UAM', calicut: 'CLT', simla: 'SML', kanniyakumari: 'CAPE', thoothukudi: 'TN', belagavi: 'BGM', kalaburagi: 'GR', hubballi: 'UBL', mangaluru: 'MAQ', benares: 'BSB', banaras: 'BSB', kashi: 'BSB',
  poona: 'PUNE', gauhati: 'GHY', tanjore: 'TJ', hyderabad: 'HYB', 'deen dayal upadhyaya': 'MGS',
};
export const tidy = (s) => s.toLowerCase().replace(/[.,]/g, ' ').replace(/ (jn|junction|station)\b/g, ' ').replace(/\s+/g, ' ').trim();
function far(a, b) { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(q[j - 1] + 1, p[j] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; }

/** order: stations that trains stop at, busiest first. Gives { at } or { like: [up to three guesses] }. */
export function finder(S, order) {
  const names = S.name.map(tidy);
  return (text) => {
    const picked = (text.match(/\(([A-Za-z]+)\)\s*$/) || [])[1], q = tidy(text), code = (c) => order.find((i) => S.code[i] === c); if (picked && code(picked.toUpperCase()) !== undefined) return { at: code(picked.toUpperCase()) };
    if (!q) return { like: [] };
    const shout = /^[A-Z]{1,5}$/.test(text.trim()), hit = (ALSO[q] && code(ALSO[q])) ?? (shout ? code(text.trim()) : undefined) ?? order.find((i) => names[i] === q) ?? order.find((i) => names[i].startsWith(q + ' ')) ?? order.find((i) => q.length > 2 && names[i].startsWith(q)) ?? code(q.toUpperCase()) ?? order.find((i) => q.length > 3 && names[i].includes(' ' + q));
    if (hit !== undefined) return { at: hit };
    const near = []; for (const i of order) { const d = far(q, names[i].slice(0, q.length + 1)); if (d <= Math.max(1, q.length / 3)) near.push([d, i]); } return { like: near.sort((a, b) => a[0] - b[0]).slice(0, 3).map((v) => v[1]) };
  };
}
