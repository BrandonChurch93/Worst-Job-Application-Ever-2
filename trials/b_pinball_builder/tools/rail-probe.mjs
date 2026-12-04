import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { seenAt } = await load('/src/pages/step3/show.ts')
const { TRACK } = await load('/src/table/pinfx.ts')
const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
console.log('TRACK', JSON.stringify(TRACK))
for (let f = 6660; f <= 6694; f++) {
  const fr = stage.frameAt((f - 4758) / 60)
  fr.view = stage.page.camera('film', (f - 4758) / 60)
  const ball = fr.list.find((s) => s.id === 'ball.clear')
  const fire = fr.list.find((s) => s.id === 'pinfx.fire.0')
  const coins = fr.list.filter((s) => /^fx\.\d+$/.test(s.id) && s.v[2] > 0).length
  if (!ball || !fire || !fr.view) { console.log(f, 'ball', !!ball, 'fire', !!fire, 'view', !!fr.view); continue }
  const head = seenAt(fr.view, ball.x + ball.w / 2, ball.y + ball.h / 2, ball.z0 + ball.w / 2)
  let inside = 0, len = 0, lenIn = 0
  for (let j = 1; j < TRACK.points; j++) {
    const p = [fire.v[5 + j * 3], fire.v[6 + j * 3], fire.v[7 + j * 3]]
    const d = Math.hypot(p[0] - fire.v[5], p[1] - fire.v[6], p[2] - fire.v[7])
    len = Math.max(len, d)
    const s = seenAt(fr.view, p[0], p[1], p[2])
    if (s[1] > 0) { inside++; lenIn = Math.max(lenIn, d) }
  }
  console.log(f, 'level', fire.v[0], 'since', fire.v[3].toFixed(2), 'scale', head[0].toFixed(2), 'ball px', (head[0] * ball.w).toFixed(0), 'edge', head[1].toFixed(0), 'tail in', inside, 'of', TRACK.points - 1, 'tail page px', len.toFixed(0), 'inside', lenIn.toFixed(0), 'coins', coins, 'fov', fr.view.fov)
}
await close()
