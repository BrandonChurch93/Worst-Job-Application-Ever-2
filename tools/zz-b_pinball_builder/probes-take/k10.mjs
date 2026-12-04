import { readFileSync, writeFileSync } from 'node:fs'
let s = readFileSync('pipeline/change002/pinball-take.mjs', 'utf8')
s = s.replace("const wire = L.railOf('highway').points", `
say('crack at', cur.p.map(f3), 'tCrack frames', f3(tCrack * fps), 'rC.T frames', f3(rC.T * fps), 'mouth', JSON.stringify(mouth), 'things', S.things(2).filter((x) => x.id.includes('firehouse')).map((x) => x.id + ':' + x.kind).join(' '))
for (const inn of [0.09, 0.12, 0.15, 0.2]) for (const x of [4.9, 4.7]) {
  const r = roll(cur.p, [x, mouth.a[1] + R - inn], P.full)
  const h = S.fly(cur.p, r.v0, 2, tCrack, r.T + 0.05, cur.th)
  say('in', inn, 'aim x', x, h ? [h.th.id, h.th.kind, h.p.map(f3).join(','), 'frames', f3((tCrack + h.T) * fps), 'square', h.n.map(f3).join(','), 'speed', f3(len(h.v))].join(' ') : 'nothing')
}
process.exit(0)
const wire = L.railOf('highway').points`)
s = s.replace(/from '\.\/pinball-sim\.mjs'/, "from '../../pipeline/change002/pinball-sim.mjs'").replace("path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')", "path.resolve('.')")
writeFileSync('out/ps/k10-run.mjs', s)
