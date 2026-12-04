import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const t = L.table
console.log(Object.keys(t))
for (const r of t.rails ?? []) {
  const pts = r.pts ?? r.path ?? r.points
  console.log(r.id, pts ? pts.filter((_, i) => i % Math.max(1, Math.floor(pts.length / 8)) === 0).map((p) => [(p[0] - 10).toFixed(1), (p[1] - 37.75).toFixed(1), (p[2] ?? 0).toFixed(1)].join(',')).join(' | ') : Object.keys(r))
}
await close()
