const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const t = await load('/src/pages/step3/tempo.ts')
const c = await load('/src/pages/step3/clock.ts')
for (const s of [29.45, 30.15]) console.log('scene', s, 'plain film frame', (4758 + c.filmOf(s) * 60).toFixed(2), 'with slow', (4758 + t.filmSlow(s) * 60).toFixed(2))
console.log('slowBy', t.slowBy, 'shots', JSON.stringify(t.slowShots()))
for (const f of [6555, 6556, 6557, 6558, 6638, 6639, 6640, 6641, 6642]) console.log('trial', f, 'scene', t.sceneSlow((f - 4758) / 60).toFixed(4), 'plain frame', (4758 + c.filmOf(t.sceneSlow((f - 4758) / 60)) * 60).toFixed(2))
await close()
