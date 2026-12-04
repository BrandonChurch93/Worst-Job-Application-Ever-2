// SCRATCH: the save's ground, in the sim alone: node out/t10/save0.mjs '<json bats>' [last frames]
import { createServer } from 'vite'
import { readFileSync } from 'node:fs'
import { makeSim } from '/home/user/workspace/film/pipeline/change002/pinball-sim.mjs'
import { save } from '/home/user/workspace/film/pipeline/change002/pinball-take-bout.mjs'
const root = '/home/user/workspace/film/out/wt-lay'
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const g = 8, R = 0.5, fps = 60
const S = makeSim(L, g, R, fps, () => L.FLIP.rest)
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (a) => Math.hypot(a[0], a[1]), unit = (a) => [a[0] / len(a), a[1] / len(a)]
const f3 = (v) => Math.round(v * 1000) / 1000
const root1 = (f, lo, hi) => { let a = f(lo); for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, b = f(m); if ((a <= 0) === (b <= 0)) { lo = m; a = b } else hi = m } return (lo + hi) / 2 }
const plan = Object.fromEntries(Object.entries(JSON.parse(readFileSync('/home/user/workspace/film/src/scenes/pinball/take-plan-span5-save.json', 'utf8'))).map(([k, v]) => [k, v.v]))
const names = []
const mk = () => ({ L, S, P: { full: 36, kickCone: 80 }, g, fps, R, legs: [], causes: [], notes: [], name: (n, t) => names.push([n, f3(t * 60)]), sub, len, unit, root1, f3 })
const at = { t: 606.868 / 60, th: 148.419 / 57.29577951308232, c: L.holdOf('corporate.revolving').c, r: 0.75, sense: 1, z: 0, id: 'corporate.revolving', k: 6, head: [10, 26.3] }
const tryIt = (bats, quiet) => { const H = mk(); try { const o = save(H, at, { ...plan, saveBats: bats }); if (!quiet) for (const n of H.notes) console.log(n.join(' ')); return o } catch (e) { if (!quiet) console.log('NO:', e.message); return null } }
const bats = process.argv[2] ? JSON.parse(process.argv[2]) : plan.saveBats
const done = []
for (const q of bats) {
  if (q.offs) for (let off = q.offs[0]; off <= q.offs[1]; off += q.offs[2]) { let msg = ''; const H = mk(); try { const o = save(H, at, { ...plan, saveBats: [...done, { ...q, off, headOn: -9 }] }); const x = o.bats[done.length]; msg = 'bat pace ' + f3(x.bat.pace / 36) + ' catch at ' + f3((x.catch.th * 57.29577951308232 + 360) % 360) + ' against ' + f3(x.catch.against) } catch (e) { msg = 'no: ' + e.message.slice(0, 150) } console.log('  off', off, msg) }
  done.push(q)
}
const o = tryIt(done)
console.log(names.slice(-12).map((x) => x.join(' ')).join(' | '))
if (o) console.log('track', JSON.stringify(o.track.map((x) => ({ f: f3(x.t * 60), a: x.a.map(f3) }))))
await server.close()
