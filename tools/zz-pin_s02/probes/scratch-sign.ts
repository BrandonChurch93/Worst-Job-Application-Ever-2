import { project, toWorld } from './src/stage/camera'
import { BALL, floorZ, table } from './src/table/layout'
import { glassOf } from './src/scenes/pinball/kit/poses-2'
import { lens } from './src/scenes/pinball/s02/lens'
import { ballAt, frame } from './src/scenes/pinball/s02/table'
const S = { cos: 0.866, sin: 0.5, inset: 8, lift: 6, back: ['corporate.beach'], px: 32 }
const signs = (table as any).models.filter((m: any) => m.sign).map((m: any) => {
  const px = m.signPx ?? S.px, wrap = (m.signAt ? m.signAt[1] : m.box[2]) * BALL - 6
  const lines = Math.max(1, Math.ceil((String(m.sign).length * px * 0.6) / wrap)), h = lines * px * 1.25, w = Math.min(wrap, String(m.sign).length * px * 0.62)
  const foot = S.back.includes(m.id) ? m.box[1] * BALL + S.inset + h * S.cos : (m.box[1] + m.box[3]) * BALL - S.inset
  const cx = (m.box[0] + (m.signAt ? m.signAt[0] : m.box[2] / 2)) * BALL
  const z0 = (floorZ(m.tier) + (m.base ?? 0) + m.h) * BALL + S.lift
  // the board: foot edge at (y foot, z0), top edge at (y foot - h cos, z0 + h sin)
  const c = [[cx - w / 2, foot, z0], [cx + w / 2, foot, z0], [cx + w / 2, foot - h * S.cos, z0 + h * S.sin], [cx - w / 2, foot - h * S.cos, z0 + h * S.sin]]
  return { id: m.id, sign: m.sign, c }
})
console.log(signs.map((s: any) => `${s.id} "${s.sign}"`).join(' | '))
const over: Record<string, number[]> = {}
for (let n = frame('land'); n < frame('slam'); n++) {
  const pose = lens({ n } as never)!
  const g = glassOf(ballAt(n)), q = project(pose, g.at as never, 16, 9), r = (BALL * q.pxPerUnit) / 2
  for (const s of signs) {
    const p = s.c.map((k: number[]) => project(pose, [...toWorld(k[0]!, k[1]!, k[2]!)] as never, 16, 9))
    if (p.some((k: any) => k.depth <= 0)) continue
    const x0 = Math.min(...p.map((k: any) => k.x)), x1 = Math.max(...p.map((k: any) => k.x)), y0 = Math.min(...p.map((k: any) => k.y)), y1 = Math.max(...p.map((k: any) => k.y))
    const near = Math.min(...p.map((k: any) => k.depth)) < q.depth
    const dx = Math.max(x0 - q.x, 0, q.x - x1), dy = Math.max(y0 - q.y, 0, q.y - y1)
    if (near && Math.hypot(dx, dy) < r) (over[s.id] ??= []).push(n)
  }
}
console.log('signs over him (rough boards, bounding boxes, nearer than he):', JSON.stringify(over))
