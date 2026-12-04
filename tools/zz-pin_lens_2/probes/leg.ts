import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { STREET } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/cover'
import { TIER_Y, floorZ } from '/home/user/workspace/base/src/table/layout'
const Y2 = TIER_Y[2]!, G2 = floorZ(2)
const things = STREET.filter((t) => t.id.startsWith('highway'))
const out: string[] = []
for (let n = 462; n <= 499; n += 0.25) {
  let b: any
  try { b = take.ballAt(n) } catch { continue }
  if (!b || !Number.isFinite(b.x)) continue
  const hit: Record<string, number> = {}
  // how deep a thing reaches into his glass: the least distance from his middle of a place of the thing inside his round (0.5)
  for (let dx = -0.5; dx <= 0.5; dx += 0.05) for (let dy = -0.5; dy <= 0.5; dy += 0.05) for (let dz = -0.5; dz <= 0.5; dz += 0.05) {
    const r = Math.hypot(dx, dy, dz)
    if (r > 0.5) continue
    for (const t of things) if (t.has([b.x + dx, b.y + dy, b.z + 0.5 + dz])) hit[t.id] = Math.min(hit[t.id] ?? 9, r)
  }
  if (Object.keys(hit).length) out.push(`${n}: he (${b.x.toFixed(2)}, ${(b.y - Y2).toFixed(2)}, ${(b.z + 0.5 - G2).toFixed(2)}) ` + Object.entries(hit).map(([k, v]) => `${k} reaches to ${v.toFixed(2)} balls from his middle`).join('; '))
}
console.log(out.join('\n') || 'nothing of the highway inside his round on 462 to 499')
