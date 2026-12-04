import { readFileSync, writeFileSync } from 'node:fs'
let s = readFileSync('pipeline/change002/pinball-take.mjs', 'utf8')
const mark = "const cross1 = crossWire(h2.p, sg.r.v0, sg.hit.T)"
if (!s.includes(mark)) throw new Error('mark')
s = s.replace(mark, `
say('SIGNBOX', signBox.join(','), 'corner', signCorner.join(','))
for (const sp of [0.6, 0.7, 0.8]) for (let up = 0; up <= 1.45; up += 0.05) {
  const aim = [signCorner[0] + R, signCorner[1] - up]
  const r = roll(h2.p, aim, P.full * P.bankSpeed)
  const hit = S.fly(h2.p, r.v0, 2, tBank2, r.T + 0.2, h2.th)
  if (!hit) { say('UP', sp, f3(up), 'nothing'); continue }
  if (hit.th.id !== P.signOn) { say('UP', sp, f3(up), 'meets', hit.th.id, hit.p.map(f3).join(',')); continue }
  const back = turned(hit)
  const vBack = [(back[0] / len(back)) * P.full * sp, (back[1] / len(back)) * P.full * sp]
  const home = S.fly(hit.p, vBack, 2, tBank2 + hit.T, 2, hit.th)
  const c1 = crossWire(h2.p, r.v0, hit.T)
  const c2 = home ? crossWire(hit.p, vBack, home.T) : null
  say('UP', sp, f3(up), 'hit', hit.p.map(f3).join(','), 'sq', hit.n.map(f3).join(','), 'fr', f3(hit.T * fps), 'off the slingshot square', f3(angle(r.v0, h2.n)), 'wire1', c1 ? f3(c1.at.way) + ' ' + f3(c1.at.z) : 'not', 'home', home ? home.th.id.replace('street.', '') + ' ' + home.p.map(f3).join(',') + ' fr ' + f3(home.T * fps) : 'none', 'share', home && home.th.id === slR.id ? f3(dot(sub(home.p, faceR(0)), fR) / len(sub(slR.c, slR.a))) : '-', 'wire2', c2 ? f3(c2.at.way) + ' ' + f3(c2.at.z) : 'not')
}
await server.close()
process.exit(0)
` + mark)
s = s.replace("from './pinball-sim.mjs'", "from '../../pipeline/change002/pinball-sim.mjs'").replace("from './pinball-take-span5.mjs'", "from '../../pipeline/change002/pinball-take-span5.mjs'").replace("const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')", "const root = path.resolve('.')")
writeFileSync('out/ps/k21-run.mjs', s)
