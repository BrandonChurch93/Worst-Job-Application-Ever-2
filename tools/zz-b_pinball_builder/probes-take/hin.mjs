import { readFileSync, writeFileSync } from 'node:fs'
let s = readFileSync('pipeline/change002/pinball-take.mjs', 'utf8')
s = s.replace('P.houseIn]', 'Number(process.env.HIN)]')
s = s.replace("const wire = L.railOf('highway').points", `say('HIN', process.env.HIN, 'front', front.map(f3), 'down', f3(front[1] - L.TIER_Y[2]), 'crack off square', f3(angle(rC.v0, cur.n)), 'cone', P.kickCone, 'T frames', f3(rC.T * 60), 'slam frame', f3((tCrack + rC.T) * 60), 'in at', f3(Math.atan2(rC.v0[1] + g * rC.T, rC.v0[0]) * deg), hF ? 'STRIKES ' + hF.th.id + ' ' + hF.p.map(f3) : 'clear')
process.exit(0)
const wire = L.railOf('highway').points`)
s = s.replace("if (hF) throw new Error('On the way to the firehouse he strikes ' + hF.th.id + ' at ' + hF.p.map(f3))", '')
s = s.replace(/from '\.\/pinball-sim\.mjs'/, "from '../../pipeline/change002/pinball-sim.mjs'").replace("path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')", "path.resolve('.')")
writeFileSync('out/ps/hin-run.mjs', s)
