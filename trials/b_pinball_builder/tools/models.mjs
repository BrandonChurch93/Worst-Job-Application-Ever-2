const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const t = L.table ?? L.default
const Y2 = L.TIER_Y[2], Y1 = L.TIER_Y[1]
for (const m of t.models) if (m.tier >= 1) console.log(JSON.stringify({ id: m.id, tier: m.tier, x: [+(m.box[0] - 10).toFixed(2), +(m.box[0] + m.box[2] - 10).toFixed(2)], y: [+(m.box[1] - Y2).toFixed(2), +(m.box[1] + m.box[3] - Y2).toFixed(2)], h: m.h, part: m.part }))
for (const d of t.displays) console.log(JSON.stringify({ id: d.id, x: [d.box[0] - 10, d.box[0] + d.box[2] - 10], y: [+(d.box[1] - Y2).toFixed(2), +(d.box[1] + d.box[3] - Y2).toFixed(2)] }))
await close()
