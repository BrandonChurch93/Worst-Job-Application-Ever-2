const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const d = await load('/src/table/draw.ts')
for (const y of [3900, 4000, 4060, 4070, 4075, 4081, 4085, 4090, 4095, 4100, 4116, 4200]) console.log(y, d.zoneAt(y))
await close()
