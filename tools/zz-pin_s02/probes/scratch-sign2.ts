import { project, toWorld } from './src/stage/camera'
import { BALL, floorZ, table } from './src/table/layout'
import { lens } from './src/scenes/pinball/s02/lens'
import { frame } from './src/scenes/pinball/s02/table'
const TEXT: Record<string, string> = { 'corporate.hq': 'Corporate HQ', 'corporate.beach': 'Retirement', 'office.coffee': 'Coffee', 'street.firehouse': "You're Fired", 'street.bank': 'Student Loans', 'street.police': 'Background Check', 'street.mom': "Mom's Basement" }
const S = { cos: 0.866, sin: 0.5, inset: 8, lift: 6, back: ['corporate.beach'], px: 32 }
for (const m of (table as any).models.filter((m: any) => m.sign)) {
  const px = m.signPx ?? S.px, w = TEXT[m.id]!.length * px * 0.55, h = px * 1.25
  const foot = S.back.includes(m.id) ? m.box[1] * BALL + S.inset + h * S.cos : (m.box[1] + m.box[3]) * BALL - S.inset
  const cx = (m.box[0] + (m.signAt ? m.signAt[0] : m.box[2] / 2)) * BALL, z = (floorZ(m.tier) + (m.base ?? 0) + m.h) * BALL + S.lift + (h / 2) * S.sin
  const runs: string[] = []; let a = -1, best = 0
  const f0 = frame('land'), f1 = frame('slam')
  for (let n = f0; n <= f1; n++) {
    let inF = false
    if (n < f1) {
      const pose = lens({ n } as never)!
      const p0 = project(pose, [...toWorld(cx - w / 2, foot - (h / 2) * S.cos, z)] as never, 16, 9), p1 = project(pose, [...toWorld(cx + w / 2, foot - (h / 2) * S.cos, z)] as never, 16, 9)
      const ok = (p: any): boolean => p.depth > 0 && p.x > 0 && p.x < 16 && p.y > 0 && p.y < 9
      inF = ok(p0) || ok(p1)
      if (inF) best = Math.max(best, Math.abs(p1.x - p0.x) / 16 * 1920)
    }
    if (inF && a < 0) a = n
    if (!inF && a >= 0) { runs.push(`${a}-${n - 1}`); a = -1 }
  }
  console.log(m.id, `"${TEXT[m.id]}"`, 'in frame on', runs.join(' ') || 'none', 'widest', best.toFixed(0), 'of 1920')
}
