import { readFileSync, writeFileSync } from 'node:fs'
let s = readFileSync('pipeline/change002/pinball-take.mjs', 'utf8')
const mark = "const h1 = meet(pRampOff,"
if (!s.includes(mark)) throw new Error('mark')
s = s.replace(mark, `
const postC = L.table.posts.find((q) => q.id === 'street.sling.post.right.c')
for (const a of [-3, -2, -1.5, -1, 0, 2, 5, 10, 15, 20, 25]) {
  const q = lineAt(a)
  const base = add(flipS.pivot, q.n, R + L.FLIP.radius)
  const den = eF[0] * q.e[1] - eF[1] * q.e[0]
  const wF = ((base[0] - hB.p[0]) * q.e[1] - (base[1] - hB.p[1]) * q.e[0]) / den
  const fl = slide(eF, len(hB.v), wF)
  const pOn = add(hB.p, eF, wF)
  const wR = (L.FLIP_REACH - dot(sub(pOn, flipS.pivot), q.d)) / dot(q.e, q.d)
  const rd = slide(q.e, fl.v1, wR)
  const pOff = add(pOn, q.e, wR)
  let gap = 9
  for (let u = 0; u <= wR; u += 0.01) gap = Math.min(gap, len(sub(add(pOn, q.e, u), postC.c)) - R - postC.r)
  let p = pOff, v = [q.e[0] * rd.v1, q.e[1] * rd.v1], skip = S.thing(2, flipS.id)
  const way = []
  for (let k = 0; k < 4; k++) {
    const h = S.fly(p, v, 2, 20, 2, skip)
    if (!h) { way.push('out'); break }
    way.push(h.th.id.replace('street.', '') + ' ' + h.p.map(f3).join(',') + ' fr ' + f3(h.T * fps) + ' in ' + f3(angle(h.v, [-h.n[0], -h.n[1]])) + ' sp ' + f3(len(h.v)))
    v = add(h.v, h.n, -2 * dot(h.v, h.n)); p = h.p; skip = h.th
  }
  say('STAND', a, 'gap to the post', f3(gap), 'on at', f3(dot(sub(pOn, flipS.pivot), q.d)), 'kink', f3(angle(eF, q.e)), 'off', pOff.map(f3).join(','), 'heading', f3(Math.atan2(q.e[1], q.e[0]) * deg), 'speed', f3(rd.v1), '|', way.join(' | '))
}
await server.close()
process.exit(0)
` + mark)
s = s.replace("from './pinball-sim.mjs'", "from '../../pipeline/change002/pinball-sim.mjs'").replace("from './pinball-take-span5.mjs'", "from '../../pipeline/change002/pinball-take-span5.mjs'").replace("const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')", "const root = path.resolve('.')")
writeFileSync('out/ps/k20-run.mjs', s)
