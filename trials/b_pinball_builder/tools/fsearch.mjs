import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { project, toWorld, smooth } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const balls = []
let fov = 0
for (let f = 6495; f <= 6533; f++) {
  const fr = st.frameAt((f - 4758) / 60)
  const v = st.page.camera('film', (f - 4758) / 60)
  fov = v.fov
  const b = fr.list.find((s) => s.id === 'ball.clear')
  balls.push(toWorld(b.x + b.w / 2, b.y + b.h / 2, b.z0 + b.w / 2))
}
console.log('fov', fov)
const W = (p) => toWorld(p[0] * 96, p[1] * 96, p[2] * 96)
const E1 = [8.1, 44.2, 0.25], T1 = [4.45, 41.5, -1.95]
const from = 28.45, to = 29.095
const uOf = (i) => { const t = (6495 + i - 4758) / 60 - 0.5; const u = Math.max(0, Math.min(1, (t - from) / (to - from))); return 0.5 * u + 0.5 * smooth(u) }
const score = (c) => {
  let worst = 1e9, big = 0, small = 1e9
  for (let i = 0; i < balls.length; i++) {
    const u = uOf(i)
    const eye = [0, 1, 2].map((j) => c[j] + (c[6 + j] - c[j]) * u), at = [0, 1, 2].map((j) => c[3 + j] + (c[9 + j] - c[3 + j]) * u)
    const p = project({ eye: W(eye), target: W(at), up: [0, 0, 1], fov }, balls[i])
    if (p.depth <= 0) return [-1e9, 0, 0]
    const wide = p.pxPerUnit * 96
    const m = Math.min(p.x, 1920 - p.x, p.y, 1080 - p.y)
    worst = Math.min(worst, m); big = Math.max(big, wide); small = Math.min(small, wide)
    if (i >= 30) { const q = project({ eye: W(eye), target: W(at), up: [0, 0, 1], fov }, W([4.45, 41.5, -0.4])); const ms = Math.min(q.x, 1920 - q.x, q.y, 1080 - q.y) + 120; worst = Math.min(worst, ms) }
  }
  return [worst, big, small]
}
let seed = 12345
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
const cost = (c) => { const [w, big, small] = score(c); if (w < -1e8) return -1e9; const d1 = Math.hypot(c[6] - E1[0], c[7] - E1[1], c[8] - E1[2]) + Math.hypot(c[9] - T1[0], c[10] - T1[1], c[11] - T1[2]); const tr = Math.hypot(c[0] - c[6], c[1] - c[7], c[2] - c[8]); return Math.min(w, 160) - 8 * d1 - Math.max(0, big - 520) * 0.5 - Math.max(0, 200 - small) * 1.0 - 40 * Math.max(0, 1.2 - tr) - 6 * Math.max(0, tr - 2) }
let best = [9.37, 46.55, 0.93, 11.24, 43.45, -2.49, 9.2, 45.4, 0.6, 5.0, 41.8, -2.2], bc = cost(best)
const lo = [8, 43.5, 0.1, 4, 40.5, -2.6, 7, 43.5, 0.1, 4, 41, -2.6], hi = [16, 50, 3, 12, 44, -1.5, 11, 47.5, 2, 7, 42.6, -1.4]
for (let n = 0; n < 200000; n++) {
  const c = best.slice(); const s = n < 60000 ? 1 : n < 140000 ? 0.3 : 0.08
  for (let j = 0; j < 12; j++) if (rnd() < 0.4) c[j] = Math.max(lo[j], Math.min(hi[j], c[j] + (rnd() - 0.5) * s))
  const k = cost(c); if (k > bc) { bc = k; best = c }
}
console.log('best', bc.toFixed(1), best.map((v) => v.toFixed(2)).join(' '), 'score', score(best).map((v) => v.toFixed(0)).join(' '))
const rows = []
for (let i = 0; i < balls.length; i++) { const u = uOf(i); const eye = [0, 1, 2].map((j) => best[j] + (best[6 + j] - best[j]) * u), at = [0, 1, 2].map((j) => best[3 + j] + (best[9 + j] - best[3 + j]) * u); const p = project({ eye: W(eye), target: W(at), up: [0, 0, 1], fov }, balls[i]); rows.push(`${6495 + i}:${Math.round(p.x)},${Math.round(p.y)},w${Math.round(p.pxPerUnit * 96)}`) }
console.log(rows.join(' '))
await close()
