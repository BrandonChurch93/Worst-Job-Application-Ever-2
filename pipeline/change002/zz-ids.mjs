import { logic } from '../../tools/lib/logic.mjs'
const { load, close } = await logic()
const { pages } = await load('/src/pages/index.ts')
for (const u of ['step1', 'step2']) {
  const p = pages[u]()
  const list = []
  p.draw(list)
  const seen = new Map()
  for (const s of list) {
    const k = String(s.id ?? s.name ?? s.kind).replace(/[-_]?\d+$/, '')
    const b = seen.get(k) ?? [Infinity, Infinity, -Infinity, -Infinity, 0]
    seen.set(k, [Math.min(b[0], s.x), Math.min(b[1], s.y), Math.max(b[2], s.x + s.w), Math.max(b[3], s.y + s.h), Math.max(b[4], s.z1 ?? 0)])
  }
  console.log(u, Object.keys(list[0] ?? {}).join(','))
  for (const [k, b] of seen) console.log(' ', k, b.map((n) => Math.round(n)).join(' '))
}
await close()
