import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const [a, b, sub] = process.argv.slice(2).map(Number)
const r = (x) => +x.toFixed(3)
for (let f = 4758; f <= b; f++) {
  for (let k = 0; k < (f < a ? 1 : sub); k++) {
    const fr = st.frameAt((f - 4758 + (k + 0.5) / sub) / 60)
    if (f < a) continue
    const sv = st.save()
    const s = sv.page.s
    const c = fr.cursor ?? fr.list?.find?.((x) => x.id === 'cursor')
    console.log(f, k, 'time', s.time, 't', r(s.t), 'face', JSON.stringify(s.face.map(r)), 'was[lean,spin,squash,_,held]', JSON.stringify(s.was.map(r)), 'lay', JSON.stringify(s.lay.map(r)), 'hit', JSON.stringify((s.hit ?? []).map(r)), 'roll', JSON.stringify(s.roll), 'keys', k === 0 && f === a ? Object.keys(fr).join(',') : '')
  }
}
await close()
