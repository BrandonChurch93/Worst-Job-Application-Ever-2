import { logic } from '/home/user/workspace/wja/tools/lib/logic.mjs'
const { load, close } = await logic()
const s = await load('/src/pages/step2/script.ts')
for (const t of [16.85, 17.0, 17.1, 17.3, 17.38, 17.96, 18.62, 18.95, 19.6]) console.log(t, s.filmAt(t).toFixed(4), (3264 + s.filmAt(t) * 60).toFixed(1))
for (const f of [4580, 4596, 4600, 4604]) console.log('frame', f, s.scriptAt((f - 3264) / 60).toFixed(4))
await close()
process.exit(0)
