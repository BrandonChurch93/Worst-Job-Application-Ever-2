import { test } from 'vitest'
import { scene } from '../src/scenes/pinball/index'
import { ROOM } from '../src/scenes/pinball/kit/seat'
import { project } from '../src/stage/camera'
import { toWorld } from '../src/stage/camera'
import { BALL } from '../src/table/layout'
import { ballAt, frameOf, takeFrame } from '../src/scenes/pinball/kit/standin-s04-take'
import { hqDoor } from '../src/scenes/pinball/kit/standin-s04'
import { noLens } from '../src/scenes/pinball/s04/hero'
test('chk', () => {
  const a = frameOf('s04'), b = frameOf('s05')
  console.log('noLens', noLens(a, b).length, 'takeFrame', [a, 906, 962, 974, 978, 1018, 1048, 1078, 1089, 1090].map((n) => `${n}>${takeFrame(n)}`).join(' '))
  const see = (n: number, p: number[]) => { const r = scene.frameAt(n), q = project(r.pose, toWorld(p[0]! * BALL, p[1]! * BALL, p[2]! * BALL), 16, 9); return `${(q.x / 16).toFixed(2)},${(q.y / 9).toFixed(2)}` }
  const Y2 = 37.75
  for (const n of [955, 962, 974, 978, 986, 994, 1004, 1018, 1027]) console.log(n, 'him', see(n, [ballAt(n).x, ballAt(n).y, ballAt(n).z + 0.5]), 'drain', see(n, [10, Y2 + 10.9, -3.6]), 'plate', see(n, [10, Y2 + 11.75, -3.9]), 'tip', see(n, [10.99, Y2 + 10.11, -2.6]), 'pivot', see(n, [13.47, Y2 + 8.95, -2.6]), 'meet3', see(n, [11.9, Y2 + 7.15, -2.5]))
  for (const n of [1028, 1050, 1078, 1082, 1087, 1089]) console.log(n, 'him', see(n, [ballAt(n).x, ballAt(n).y, ballAt(n).z + 0.5]), 'door', see(n, hqDoor), 'tip', see(n, [10.99, Y2 + 7.79, -2.6]), 'pivot', see(n, [13.47, Y2 + 8.95, -2.6]), 'wire0', see(n, [6.9, Y2 + 4.9, -3]))
})
