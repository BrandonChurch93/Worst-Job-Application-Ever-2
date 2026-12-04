import { readFileSync, writeFileSync } from 'node:fs'
let s = readFileSync('pipeline/change002/pinball-take.mjs', 'utf8')
s = s.replace("const nBorder4 = nClick + P.s04After", `
for (const sp of [28.8]) for (const ax of [0]) {
  let p = pOut4, v = [Math.sin(ax / deg) * sp, Math.cos(ax / deg) * sp], t = tCoilOut, skip = null
  const line = ['exit tilt', ax]
  for (let i = 0; i < 12; i++) {
    const h = S.fly(p, v, 2, t, 1.5, skip)
    if (!h) { line.push('nothing'); break }
    line.push(h.th.id.replace('street.', ''), h.p.map(f3).join(','), 'fr', f3(h.T * fps), 'in', f3(Math.atan2(h.v[1], h.v[0]) * deg))
    if (h.th.kind === 'sling') break
    v = add(h.v, h.n, -2 * dot(h.v, h.n)); p = h.p; t += h.T; skip = h.th
  }
  say(line.join(' '))
}
process.exit(0)
const nBorder4 = nClick + P.s04After`)
s = s.replace(/from '\.\/pinball-sim\.mjs'/, "from '../../pipeline/change002/pinball-sim.mjs'").replace("path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')", "path.resolve('.')")
writeFileSync('out/ps/k9-run.mjs', s)
