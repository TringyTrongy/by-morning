import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { finder, ALSO } from '../src/find.js';
const S = JSON.parse(readFileSync(new URL('../data/stations.json', import.meta.url))), order = S.code.map((_, i) => i).filter((i) => S.stops[i]).sort((a, b) => S.stops[b] - S.stops[a]), find = finder(S, order), code = (q) => S.code[find(q).at];
test('every other name leads to a station with trains', () => { for (const k in ALSO) assert.equal(code(k), ALSO[k], k); });
test('towns people type go to the right town', () => { for (const [q, c] of [['Goa', 'MAO'], ['Ooty', 'UAM'], ['Katra', 'KEA'], ['Delhi', 'NDLS'], ['new  delhi', 'NDLS'], ['Nagpur', 'NGP'], ['Varanasi', 'BSB'], ['Pune', 'PUNE'], ['Jabalpur Jn.', 'JBP'], ['MAS', 'MAS'], ['Katra (KEA)', 'KEA'], ['Mysore', 'MYS']]) assert.equal(code(q), c, q); });
test('a near miss gets a guess, nonsense does not', () => { assert.ok(find('Nagpor').like.map((i) => S.code[i]).includes('NGP')); assert.deepEqual(find('zzzzzzzz').like, []); assert.equal(find('zzzzzzzz').at, undefined); });
