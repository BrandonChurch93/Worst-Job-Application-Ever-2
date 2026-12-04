import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
for (let f = 6100; f < 6170; f++) st.frameAt((f - 4758) / 60)
for (const f of [6170, 6171, 6172, 6173, 6174, 6175, 6176]) {
  const out = []
  for (let k = 0; k < 8; k++) {
    const t = (f - 4758 + 0.5 * (k + 0.5) / 8) / 60
    const fr = st.frameAt(t); const v = st.page.camera('film', t)
    const ids = fr.list.filter((s) => /office\.bumper\.3/.test(s.id))
    const c = ids.find((s) => s.id === 'bumper.office.bumper.3')
    const fixed = projectPage(v, 960, 3034, 0)
    const own = projectPage(v, c.x + c.w / 2, c.y + c.h / 2, c.z0 ?? 0)
    out.push([Math.round(fixed.x), Math.round(fixed.y), Math.round(own.x - fixed.x), Math.round(own.y - fixed.y), (c.z0 ?? 0).toFixed(1), (c.rot ?? c.tilt ?? 0)])
    if (k === 0 && f === 6170) console.log('IDS ' + ids.map((s) => s.id).join(' ') + ' keys ' + Object.keys(c).join(','))
  }
  console.log('OWN ' + f + ' fixed point: ' + out.map((o) => o[0] + ',' + o[1]).join(' ') + ' | cup less fixed point: ' + out.map((o) => o[2] + ',' + o[3]).join(' ') + ' | z0 ' + out.map((o) => o[4]).join(' '))
}
await close()
