import { test } from 'vitest'
import { frameOf, ballAt } from '../src/scenes/pinball/kit/standin-s04-take'
import { TRIAL, trialView, DOORWAY } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { DOORS } from '../src/table/draw'
test('scan', () => {
  const b = ballAt(frameOf('click3')); const home: any = [b.x, b.y, b.z + 0.5]
  const back = (Math.atan2(home[0] - DOORWAY[0], DOORWAY[1] - home[1]) * 180) / Math.PI
  console.log('s24 DOORS', JSON.stringify(DOORS), 'home', home, 'back', back.toFixed(1))
  TRIAL.forEach((t, i) => {
    const v = trialView(home, back, t)
    const he = seen(v, home), l = seen(v, [DOORWAY[0] - DOORS.w / 2, DOORWAY[1], DOORWAY[2]]), r = seen(v, [DOORWAY[0] + DOORS.w / 2, DOORWAY[1], DOORWAY[2]]), tp = seen(v, [DOORWAY[0], DOORWAY[1], DOORWAY[2] + DOORS.h / 2]), bt = seen(v, [DOORWAY[0], DOORWAY[1], DOORWAY[2] - DOORS.h / 2])
    console.log(`s24 ${i} n ${frameOf('shot4.5') + 4 * i} round ${t.round} far ${t.far} sy ${v.sy.toFixed(3)} up ${t.up} fov ${v.fov.toFixed(1)} eye ${v.eye.map((x) => x.toFixed(1))} he ${he.x.toFixed(2)},${he.y.toFixed(2)} ${he.ball.toFixed(3)} door x ${l.x.toFixed(3)}..${r.x.toFixed(3)} y ${tp.y.toFixed(3)}..${bt.y.toFixed(3)} width/his ${(((r.x - l.x) * 16) / 9 / he.ball).toFixed(2)}`)
  })
})
