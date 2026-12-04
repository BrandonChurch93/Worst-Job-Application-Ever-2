import { table } from '../../../table/layout'
const t = table as unknown as Record<string, unknown>
const near = (x: number, y: number) => Math.hypot(x - 13.47, y - 46.7) < 2.2
for (const [k, v] of Object.entries(t)) {
  if (!Array.isArray(v)) continue
  for (const it of v as Record<string, unknown>[]) {
    const s = JSON.stringify(it)
    const c = (it.c ?? it.at ?? it.pivot ?? it.p ?? (it.box ? [(it.box as number[])[0]! + (it.box as number[])[2]! / 2, (it.box as number[])[1]! + (it.box as number[])[3]! / 2] : null) ?? (it.x !== undefined ? [it.x, it.y] : null)) as number[] | null
    if (c && near(c[0]!, c[1]!)) console.log(k, s.slice(0, 260))
  }
}
console.log(Object.keys(t).join(' '))
