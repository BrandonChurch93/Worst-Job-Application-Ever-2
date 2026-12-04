import { readFileSync, writeFileSync } from 'node:fs'
let s = readFileSync('pipeline/change002/pinball-take.mjs', 'utf8')
s = s.replace("const nBorder4 = nClick + P.s04After", `
const floorT = S.thing(2, hB.th.id)
say('floor thing', hB.th.id, hB.th.kind, 'square', hB.n.map(f3), 'at', hB.p.map(f3))
const eF = unit([-hB.n[1], hB.n[0]][0] < 0 ? [-hB.n[1], hB.n[0]] : [hB.n[1], -hB.n[0]])
for (const up of [-25, -24, -23.1, -23, -22, -21]) for (const sp of [0.8]) {
  const q = lineAt(up)
  // where his line along the floor meets his line along the flipper
  const base = add(flipS.pivot, q.n, R + L.FLIP.radius)
  const den = eF[0] * q.e[1] - eF[1] * q.e[0]
  const w = sub(base, hB.p)
  const a = (w[0] * q.e[1] - w[1] * q.e[0]) / den
  const b = (w[0] * eF[1] - w[1] * eF[0]) / den
  const pOn = add(hB.p, eF, a)
  const sOn = dot(sub(pOn, flipS.pivot), q.d)
  const wayUp = (L.FLIP_REACH - sOn) / dot(q.e, q.d)
  const pOff = add(pOn, q.e, wayUp)
  const v = [q.e[0] * P.full * sp, q.e[1] * P.full * sp]
  let line = ['up', up, 'floor way', f3(a), 'on at', pOn.map(f3).join(','), 'balls from pivot', f3(sOn), 'kink', f3(angle(eF, q.e)), 'ramp way', f3(wayUp), 'off at', pOn.map(f3) && pOff.map(f3).join(','), 'heading', f3(Math.atan2(v[1], v[0]) * deg)]
  const h = S.fly(pOff, v, 2, 0, 2, S.thing(2, flipS.id))
  line.push(h ? [h.th.id, h.th.kind, h.p.map(f3).join(','), 'frames', f3(h.T * fps), 'off square', f3(angle(h.v, [-h.n[0], -h.n[1]]))].join(' ') : 'nothing')
  say(line.join(' '))
}
process.exit(0)
const nBorder4 = nClick + P.s04After`)
s = s.replace(/from '\.\/pinball-sim\.mjs'/, "from '../../pipeline/change002/pinball-sim.mjs'").replace("path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')", "path.resolve('.')").replace("writeFileSync(root + '/src/scenes/pinball/take.json'", "if (0) writeFileSync(root + '/src/scenes/pinball/take.json'")
writeFileSync('out/ps/k11-run.mjs', s)
