import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const out = []
for (let f = 4758; f <= 7040; f++) for (const sub of [0, 0.25, 0.5, 0.75]) {
  const fr = st.frameAt((f - 4758 + sub) / 60)
  const h = fr.list.find((x) => x.id === 'fx.hero')
  const m = fr.state?.balls?.[0]?.mode
  out.push([f + sub, h ? 1 : 0, h ? Math.round(h.v[4] * 10) / 10 : -1, h ? h.v[5] : -1])
}
let was = -1, from = 0
for (const [t, h] of out) { if (h !== was) { if (was >= 0) console.log(from, 'to', t, was ? 'hero' : 'none'); was = h; from = t } }
console.log('speeds 6524 to 6532', out.filter((o) => o[0] >= 6524 && o[0] < 6532).map((o) => `${o[0]}:${o[2]}`).join(' '))
console.log('speeds 6657 to 6670', out.filter((o) => o[0] >= 6657 && o[0] < 6670 && o[0] % 1 === 0).map((o) => `${o[0]}:${o[2]}`).join(' '))
await close()
