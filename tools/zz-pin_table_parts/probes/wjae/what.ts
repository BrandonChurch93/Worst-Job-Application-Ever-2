// Scratch probe (never wired): what of the table lies near a picture point through a cell's lens.
import { lens } from '../s04/lens'
import { project, toWorld } from '../../../stage/camera'
import { BALL, floorZ, table } from '../../../table/layout'
const n = Number(process.argv[2]), px = Number(process.argv[3]), py = Number(process.argv[4]), near = Number(process.argv[5] ?? 90)
const pose = lens({ n } as never)!
const W = 960, H = 540
const at = (x: number, y: number, tier: number, up: number): { x: number; y: number } => project(pose, toWorld(x * BALL, y * BALL, floorZ(tier) * BALL + up) as [number, number, number], W, H)
const out: [number, string][] = []
const T = table as unknown as Record<string, unknown>
for (const key of Object.keys(T)) {
  const list = T[key]
  if (!Array.isArray(list)) continue
  for (const it of list as Record<string, unknown>[]) {
    if (!it || typeof it !== 'object' || typeof it.id !== 'string') continue
    const tier = typeof it.tier === 'number' ? it.tier : 2
    let c: [number, number] | null = null
    if (Array.isArray(it.box)) { const b = it.box as number[]; c = [b[0]! + b[2]! / 2, b[1]! + b[3]! / 2] }
    else if (Array.isArray(it.c)) c = it.c as [number, number]
    else if (Array.isArray(it.a) && Array.isArray(it.b)) { const a = it.a as number[], b = it.b as number[]; c = [(a[0]! + b[0]!) / 2, (a[1]! + b[1]!) / 2] }
    if (!c) continue
    const h = typeof it.h === 'number' ? (it.h as number) : 0
    for (const up of [0, h * BALL * 0.5]) {
      const q = at(c[0], c[1], tier, up)
      const d = Math.hypot(q.x - px, q.y - py)
      if (d < near) out.push([d, `${key} ${it.id} part ${String(it.part ?? it.kind ?? '')} tone ${String(it.tone ?? '')} tier ${tier} at ${c[0].toFixed(2)},${c[1].toFixed(2)} up ${up.toFixed(0)} -> ${q.x.toFixed(0)},${q.y.toFixed(0)}` + (Array.isArray(it.box) ? ` box ${(it.box as number[]).map((v) => v.toFixed(2)).join(' ')} h ${h}` : '')])
    }
  }
}
out.sort((a, b) => a[0] - b[0])
for (const [d, s] of out.slice(0, 25)) console.log(d.toFixed(0), s)
