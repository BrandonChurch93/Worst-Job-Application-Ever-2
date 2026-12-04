// SCRATCH: what a hop over the highway's foot must be (his xy as the take has it, only his height changes).
import { readFileSync } from 'node:fs'
import { model, off } from './model.mjs'
const M = await model()
if (process.argv[4] === 'foot') M.rods = M.rods.filter((r) => !/^(leg [1-9]|hoop [1-9])/.test(r.name))
const take = JSON.parse(readFileSync('/home/user/workspace/film/out/t6/v8/take.json', 'utf8'))
const when = (n) => take.names.find((x) => x.name === n).t
const placeAt = (t) => { let leg = take.legs[0]; for (const x of take.legs) if (x.t <= t + 1e-12) leg = x; const u = t - leg.t; const a = leg.acc ?? [0, 0]; return [leg.p[0] + leg.v[0] * u + 0.5 * a[0] * u * u, leg.p[1] + leg.v[1] * u + 0.5 * a[1] * u * u, leg.z] }
const NEED = Number(process.argv[2] ?? 0.6)
const STEP = 0.025 // of a frame
const F0 = 379, F1 = 386.975
const HS = 0.01, HMAX = 4
const T = [], grid = [], who = []
for (let f = F0; f <= F1 + 1e-9; f += STEP) {
  const p = placeAt(f / 60)
  const row = new Uint8Array(Math.round(HMAX / HS) + 1)
  const w = []
  for (let i = 0; i < row.length; i++) {
    const h = i * HS
    let worst = Infinity, name = ''
    for (const r of M.rods) { const d = off([p[0], p[1], p[2] + h + 0.5], r) - r.r; if (d < worst) { worst = d; name = r.name } }
    row[i] = worst >= NEED ? 1 : 0
    w.push(name)
  }
  T.push(f); grid.push(row); who.push(w)
}
// the bands of height that are clear at a time
const bands = (row) => { const out = []; let a = null; for (let i = 0; i <= row.length; i++) { if (i < row.length && row[i]) { if (a === null) a = i } else if (a !== null) { out.push([a * HS, (i - 1) * HS]); a = null } } return out }
console.log('need', NEED, 'wireHop', (when('wireHop') * 60).toFixed(3), 'houseMouth', (when('houseMouth') * 60).toFixed(3), 'houseSlam', (when('houseSlam') * 60).toFixed(3))
for (let f = 380; f <= 386; f += 0.25) {
  const i = Math.round((f - F0) / STEP)
  const p = placeAt(f / 60)
  const b = bands(grid[i])
  // what bars just under the top band
  const top = b[b.length - 1]
  const k = Math.max(0, Math.round(top[0] / HS) - 1)
  console.log('frame', f.toFixed(2), 'at', p[0].toFixed(2), p[1].toFixed(2), 'clear heights:', b.map((x) => x[0].toFixed(2) + ' to ' + (x[1] >= HMAX - 0.011 ? 'up' : x[1].toFixed(2))).join(' | ') || 'none', top[0] > 0 ? ' barred below by ' + who[i][k] : '')
}
// floor clear?
let runs = [], a = null
for (let i = 0; i < T.length; i++) { if (!grid[i][0]) { if (a === null) a = T[i] } else if (a !== null) { runs.push([a, T[i - 1]]); a = null } }
if (a !== null) runs.push([a, T[T.length - 1]])
console.log('on the floor he is NOT clear by', NEED, 'on:', runs.map((r) => r[0].toFixed(2) + ' to ' + r[1].toFixed(2)).join('; '))

const hmin = grid.map((row) => { const b = bands(row); return b[b.length - 1][0] })
const LAND = Number(process.argv[3] ?? 386)
const hAt = (t, t0, t1, H) => (t > t0 && t < t1 ? (4 * H * (t - t0) * (t1 - t)) / ((t1 - t0) * (t1 - t0)) : 0)
const ok = (t0, t1, H) => { for (let i = 0; i < T.length; i++) { const k = Math.round(hAt(T[i], t0, t1, H) / HS); if (k >= grid[i].length) continue; if (!grid[i][k]) return false } return true }
const search = (lo, hi, label) => {
  let best = null
  for (let t0 = lo; t0 <= hi + 1e-9; t0 += 0.05) for (let t1 = t0 + 0.5; t1 <= LAND + 1e-9; t1 += 0.05) for (let H = 0.05; H <= (best ? best.H - 0.005 : 3.9); H += 0.01) if (ok(t0, t1, H)) { best = { t0, t1, H }; break }
  if (!best) { console.log(label + ': NO ONE THROW under 3.9 balls'); return }
  const { t0, t1, H } = best
  console.log(label + ': up on', t0.toFixed(2), 'at', placeAt(t0 / 60).slice(0, 2).map((x) => x.toFixed(2)).join(', '), 'down on', t1.toFixed(2), 'at', placeAt(t1 / 60).slice(0, 2).map((x) => x.toFixed(2)).join(', '), 'PEAK', H.toFixed(2), 'on frame', ((t0 + t1) / 2).toFixed(2), '; fall it needs', ((8 * H) / (((t1 - t0) / 60) ** 2)).toFixed(0), '(the take\'s airFall 363); speed up at the start', ((4 * H) / ((t1 - t0) / 60)).toFixed(1), 'balls a second')
  console.log('   ' + [380, 381, 382, 383, 384, 385, 386].map((f) => f + ': ' + hAt(f, t0, t1, H).toFixed(2)).join('  '))
}
search(379, 383.5, 'LEAST ONE THROW, up anywhere')
search(382.0, 382.87, 'up between 382.0 and wireHop 382.87')
search(382.5, 382.87, 'up between 382.5 and wireHop 382.87')
