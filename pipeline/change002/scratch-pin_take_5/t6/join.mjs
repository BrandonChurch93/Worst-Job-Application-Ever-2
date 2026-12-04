// SCRATCH: the join. The take's last frames from its frames list against Thursday's own pose of 5334 to 5336, in balls and through Thursday's lens of 5334.
import { readFileSync } from 'node:fs'
const rows = readFileSync(process.argv[2], 'utf8').trim().split('\n').slice(1).map((l) => l.split(','))
const take = JSON.parse(readFileSync(process.argv[3], 'utf8'))
const at = (n) => { const r = rows.find((x) => +x[0] === n); return r ? [+r[3], +r[4], +r[5], +r[6]] : null }
const F = 270 / Math.tan((10 * Math.PI) / 180)
const eye = [-657.9240597974946, -5072.891751121096, 1025.638330857792], tgt = [-657.9240597974946, -4611.360152125634, 8.577752321493975]
const v = tgt.map((q, i) => q - eye[i]), L = Math.hypot(...v), f = v.map((q) => q / L)
const up = [0, -f[2], f[1]].map((q) => q / Math.hypot(f[1], f[2]))
const proj = (b) => { const p = [(b[0] - 10) * 96, -(b[1] - 5.625) * 96, b[2] * 96].map((q, i) => q - eye[i]); const d = p[0] * f[0] + p[1] * f[1] + p[2] * f[2]; return [480 + (p[0] / d) * F, 270 - ((p[1] * up[1] + p[2] * up[2]) / d) * F, (96 / d) * F] }
const out = take.length
console.log('speeds, balls a second, by frame:', rows.filter((x) => +x[0] >= 654).map((x) => x[0] + ' ' + x[6]).join(', '))
const hold = take.legs.at(-1)
console.log('the take\'s end (the hold leg):', JSON.stringify(hold))
const places = []
for (let n = out - 4; n < out; n++) places.push([n, at(n)])
places.push([out, [hold.p[0], hold.p[1], hold.p[2]]])
let was = null
for (const [n, p] of places) {
  const q = proj([p[0], p[1], p[2] + 0.5])
  const step = was ? ' step ' + Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]).toFixed(4) + ' (down the page ' + (p[1] - was[1]).toFixed(4) + ', sinks ' + (was[2] - p[2]).toFixed(4) + ')' : ''
  console.log('take', n, 'place', p.slice(0, 3).map((x) => x.toFixed(4)).join(' '), 'through the lens of 5334: across', q[0].toFixed(1), 'down', q[1].toFixed(1), 'wide', q[2].toFixed(1), step)
  was = p
}
const th = [[5334, 5194.481471493955, -21.81510700213167], [5335, 5214.50, -24.700], [5336, 5234.51, -27.585], [5337, 5254.53, -30.470]]
was = null
for (const [n, y, z] of th) {
  const p = [293 / 96, y / 96, (z + 49) / 96 - 0.5]
  const q = proj([p[0], p[1], p[2] + 0.5])
  const step = was ? ' step ' + Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]).toFixed(4) + ' (down the page ' + (p[1] - was[1]).toFixed(4) + ', sinks ' + (was[2] - p[2]).toFixed(4) + ')' : ''
  console.log('Thursday', n, 'place', p.map((x) => x.toFixed(4)).join(' '), 'through the lens of 5334: across', q[0].toFixed(1), 'down', q[1].toFixed(1), 'wide', q[2].toFixed(1), step)
  was = p
}
