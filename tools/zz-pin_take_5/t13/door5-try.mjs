// scratch: flies the door's new end by pinball-take-door5.mjs outside the take, on a checkout of the builder's lay (its root in the word FINDROOT,
// with a copy of the module in its pipeline/change002), from a catch given in the words T0 (seconds) and TH0 (degrees); prints the names with the
// frames a clock of whole stands would give them, the notes, and the checks. PARTS picks the calls: l lap, s saves, g gold and out.
import { readFileSync } from 'node:fs'
import { L, makeSim, plan, done, f3, sub, len, unit, deg, root1, root } from './base.mjs'
const here = new URL('.', import.meta.url).pathname
const M = await import(root + '/pipeline/change002/pinball-take-door5.mjs')
const P = plan('take-plan-eleventh.json')
const Q = Object.fromEntries(Object.entries(JSON.parse(readFileSync(here + 'take-plan-door5.json', 'utf8'))).map(([k, v]) => [k, v.v]))
if (process.env.ROW) Q.save5 = [Q.save5[Number(process.env.ROW)]]
if (process.env.WORDS) for (const [k, v] of Object.entries(JSON.parse(process.env.WORDS))) { if (Array.isArray(v) && Array.isArray(Q[k])) v.forEach((x, i) => Object.assign(Q[k][i], x)); else if (typeof v === 'object' && !Array.isArray(v)) Object.assign(Q[k], v); else Q[k] = v }
const g = P.slope, fps = P.fps, R = 0.5
const S = makeSim(L, g, R, fps, () => L.FLIP.rest)
const hold = L.table.holds.find((x) => x.id === 'corporate.revolving')
const head = L.railOf('chute.corporate').points[0].slice(0, 2)
const legs = [], causes = [], notes = [], names = [], stops = []
const H = { L, S, P, g, fps, R, legs, causes, notes, name: (n, t, kind, id) => names.push({ n, t, kind, id }), sub, len, unit, root1, f3, stop: (t, n) => stops.push([t, n]), rows: process.env.ROWS ? [] : undefined }
const parts = process.env.PARTS ?? 'lsg'
let at = { t: Number(process.env.T0 ?? 10), th: Number(process.env.TH0 ?? 137.2) / deg, c: hold.c, r: hold.r, sense: 1, z: 0, id: hold.id, k: Number(process.env.K0 ?? 2), head, n: Number(process.env.N0 ?? 1) }
const t00 = at.t
const turns = []
try {
  if (parts.includes('l')) { const o = M.lap(H, at, Q); at = { ...at, t: o.t, th: o.th, k: at.k + 1 }; turns.push(o.rounds[0].first) }
  if (parts.includes('s')) { const o = M.saves(H, at, Q); at = { ...at, t: o.t, th: o.th, k: at.k + o.bats.length, tracks: o.tracks }; turns.push(...o.bats.map((x) => x.turn)); for (const [i, tr] of Object.entries(o.tracks)) console.log('flipper track', i, JSON.stringify(tr.map((x) => ({ f: f3((x.t - t00) * fps), a: x.a.map(f3) })))) }
  if (parts.includes('e')) { const o = M.doorEnd(H, at, Q); turns.push(o.turn); for (const [i, tr] of Object.entries(o.tracks)) console.log('flipper track', i, JSON.stringify(tr.map((x) => ({ f: f3((x.t - t00) * fps), a: x.a.map(f3) })))); console.log('the end: drain true frames', f3((o.t - t00) * fps), 'beside the head', f3(o.drain.miss), 'way', o.drain.v.map(f3)); console.log('door pieces', JSON.stringify(o.turn.th.map((x) => [f3((x.t - t00) * fps), ...x.a.map((v, i) => f3(v * deg / fps ** i))]))) }
  if (parts.includes('g')) { const o = M.goldOut(H, at, Q); turns.push(o.turn); console.log('the end: drain true frames', f3((o.t - t00) * fps), 'beside the head', f3(o.drain.miss), 'way', o.drain.v.map(f3)) }
} catch (e) { console.log('STOPPED:', e.message) }
// a clock of whole stands: every picture after a stand is the stand's count later; a blow's picture is the first not before its moment
names.sort((a, b) => a.t - b.t)
const film = (t) => (t - t00) * fps + stops.filter((s) => s[0] < t - 1e-9).reduce((a, s) => a + s[1], 0)
let last = null
for (const x of names) {
  const f = film(x.t), n = Math.ceil(f - 1e-6)
  const gap = x.kind === 'blow' && last !== null ? n - last : ''
  console.log(String(n).padStart(4), x.kind.padEnd(5), x.n.padEnd(14), (x.id ?? '').padEnd(26), 'true frames', f3((x.t - t00) * fps), 'film', f3(f), x.kind === 'blow' ? (Math.abs(f - n) < 1e-4 && n % 2 === 0 ? 'on an even picture' : 'NOT WHOLE AND EVEN') + (gap !== '' ? ', ' + gap + ' after the blow before' : '') : '')
  if (x.kind === 'blow') last = n
}
for (const n of notes) console.log(n.join(' '))
if (H.rows) { console.log('rows: bat, out, batFrames, thrown at, flipper degrees, x, y, off square, bat pace, catch at, against, carry frames'); for (const r of H.rows) console.log(r.join(' ')) }
// the legs join: each leg begins where the one before it ends
const at2 = (l, t) => { const u = t - l.t; if (l.k === 'free') return [l.p[0] + l.v[0] * u, l.p[1] + l.v[1] * u + 0.5 * g * u * u]; const c = l.th[0], a = c.a[0] + c.a[1] * u + c.a[2] * u * u + (c.a[3] ?? 0) * u * u * u; return [l.c[0] + l.r * Math.cos(a), l.c[1] + l.r * Math.sin(a)] }
let worst = 0
for (let i = 1; i < legs.length; i++) { const a = at2(legs[i - 1], legs[i].t), b = at2(legs[i], legs[i].t); worst = Math.max(worst, len(sub(a, b))) }
console.log('legs', legs.length, 'the widest step between two legs, balls', f3(worst), '| stands', JSON.stringify(stops.map((s) => [f3((s[0] - t00) * fps), s[1]])))
done()
