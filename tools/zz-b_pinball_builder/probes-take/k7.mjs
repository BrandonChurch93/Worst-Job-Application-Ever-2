import { readFileSync, writeFileSync } from 'node:fs'
let s = readFileSync('pipeline/change002/pinball-take.mjs', 'utf8')
s = s.replace("if (nBorder4 > frame(tEnd)) throw new Error('The border of sequence 4 lies after the end of what exists')", `
say('click at', pClick.map(f3), 'tSag', tSag, 'along', along, 'land', hD.p.map(f3), 'frames', nSlow, frame(tLand3), nClick)
for (let a = -175; a <= -60; a += 2.5) { const v = [Math.cos(a / deg) * 36, Math.sin(a / deg) * 36]; const h = S.fly(pClick, v, 2, tClick, 1, S.thing(2, flipS.id)); say(a, 'off square', f3(angle(v, l1.n)), h ? h.th.id + ' ' + h.p.map(f3) + ' fr ' + f3(h.T * 60) + ' into ' + f3(angle(h.v, [-h.n[0], -h.n[1]])) : 'none') }
process.exit(0)`)
s = s.replace(/from '\.\/pinball-sim\.mjs'/, "from '../../pipeline/change002/pinball-sim.mjs'").replace("path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')", "path.resolve('.')")
writeFileSync('out/ps/k7-run.mjs', s)
