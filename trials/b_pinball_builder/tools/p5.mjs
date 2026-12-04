import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { projectPage } = await load('/src/stage/camera.ts')
const { STORM } = await load('/src/pages/step3/storm.ts')
for (const set of [{}, { pan: 0, truck: 0, tilt: 0, kick: 0, near: 0 }]) {
  Object.assign(STORM, set)
  const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  for (let f = 6100; f < 6135; f++) st.frameAt((f - 4758) / 60)
  for (const f of [6135]) {
    const rows = []
    for (let k = 0; k < 8; k++) {
      const t = (f - 4758 + 0.5 * (k + 0.5) / 8) / 60
      const fr = st.frameAt(t); const v = st.page.camera('film', t)
      const b = fr.list.find((s) => s.id === 'ball.clear')
      const q = projectPage(v, b.x + b.w / 2, b.y + b.h / 2, b.z0 + b.w / 2)
      const c = projectPage(v, 960, 3034, -192)
      const cur = fr.cursor
      const e2 = projectPage(v, b.x + b.w, b.y + b.h / 2, b.z0 + b.w / 2); rows.push({ wide: Math.round(2 * Math.hypot(e2.x - q.x, e2.y - q.y)), ball: [Math.round(q.x), Math.round(q.y)], floor: [Math.round(c.x), Math.round(c.y)], page: [((b.x + 48 - 960) / 96).toFixed(2), ((b.y + 48) / 96).toFixed(2)], cur })
    }
    console.log('P5 ' + JSON.stringify(set) + ' ball on screen: ' + rows.map((r) => r.ball.join(',')).join(' ') + ' | ball px wide ' + rows[0].wide + ' | face ' + rows.map((r) => [r.cur.face.x, r.cur.face.y, r.cur.face.z].map((n) => n.toFixed(3)).join(',')).join(' ') + ' | lean+spin ' + rows.map((r) => (r.cur.lean + r.cur.spin).toFixed(3)).join(' ') + ' | floor point: ' + rows.map((r) => r.floor.join(',')).join(' ') + ' | ball in balls: ' + rows.map((r) => r.page.join(',')).join(' '))
    if (!set.pan && set.pan !== 0) console.log('P5 cursor keys ' + JSON.stringify(rows[0].cur).slice(0, 600) + '\nP5 cursor last ' + JSON.stringify(rows[7].cur).slice(0, 600))
  }
}
await close()
