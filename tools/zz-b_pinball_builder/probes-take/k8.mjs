import { readFileSync, writeFileSync } from 'node:fs'
let s = readFileSync('pipeline/change002/pinball-take.mjs', 'utf8')
s = s.replace("if (nBorder4 > frame(tEnd)) throw new Error('The border of sequence 4 lies after the end of what exists')", `
const slL = L.table.slings.find((x) => x.id === 'street.sling.left')
const hw = L.railOf('highway')
const foot = hw.points[0]
const wdir = unit([hw.points[1][0] - foot[0], hw.points[1][1] - foot[1]])
const fd = unit(sub(slL.c, slL.a)); const fn = [fd[1], -fd[0]]
say('click', pClick.map(f3), 'foot', foot.map(f3), 'wire dir deg', f3(Math.atan2(wdir[1], wdir[0]) * deg), 'sling square', fn.map(f3), 'flipper square deg', f3(Math.atan2(l1.n[1], l1.n[0]) * deg))
for (let u = 0.02; u <= 0.6; u += 0.02) {
  const c = add(add(slL.a, sub(slL.c, slL.a), u), fn, R)
  const r = roll(pClick, c, P.full)
  const h = S.fly(pClick, r.v0, 2, tClick, 1, S.thing(2, flipS.id))
  if (!h) { say(f3(u), 'nothing'); continue }
  const k = roll(h.p, [foot[0], foot[1]], P.full)
  const h2 = S.fly(h.p, k.v0, 2, tClick + h.T, k.T - 1 / (fps * 8), h.th)
  say(f3(u), 'bat deg', f3(Math.atan2(r.v0[1], r.v0[0]) * deg), 'off flipper square', f3(angle(r.v0, l1.n)), 'meets', h.th.id, h.p.map(f3), 'fr', f3(h.T * fps), 'into face deg', f3(angle(h.v, [-h.n[0], -h.n[1]])), '| kick off square', f3(angle(k.v0, h.n)), 'fr to foot', f3(k.T * fps), 'turn onto wire', f3(angle(k.v1, wdir)), h2 ? 'STRIKES ' + h2.th.id : 'clear')
}
const d = roll(pClick, [foot[0], foot[1]], P.full); const hd = S.fly(pClick, d.v0, 2, tClick, d.T - 1 / (fps * 8), S.thing(2, flipS.id))
say('direct: bat deg', f3(Math.atan2(d.v0[1], d.v0[0]) * deg), 'fr', f3(d.T * fps), 'turn onto wire', f3(angle(d.v1, wdir)), hd ? 'STRIKES ' + hd.th.id : 'clear')
process.exit(0)`)
s = s.replace(/from '\.\/pinball-sim\.mjs'/, "from '../../pipeline/change002/pinball-sim.mjs'").replace("path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')", "path.resolve('.')")
writeFileSync('out/ps/k8-run.mjs', s)
