const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const ph = await load('/src/table/physics.ts')
let seen = 0
ph.TAP.on = () => { seen++ }
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
for (const f of [5300, 5600, 6100]) {
  const fr = st.frameAt((f - 4758) / 60)
  console.log(f, 'taps', seen, 'mute', ph.TAP.mute, fr.list.filter((s) => /ball|steel|hero/i.test(s.id)).map((s) => s.id + ':' + [s.x, s.y, s.w, s.h, s.z0, s.z1].map((v) => typeof v === 'number' ? +v.toFixed(1) : v).join(',')).join(' | ').slice(0, 700))
}
await close()
