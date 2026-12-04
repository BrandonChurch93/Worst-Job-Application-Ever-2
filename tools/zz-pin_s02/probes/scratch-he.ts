import { project } from './src/stage/camera'
import { BALL } from './src/table/layout'
import { glassOf } from './src/scenes/pinball/kit/poses-2'
import { lens } from './src/scenes/pinball/s02/lens'
import { ballAt } from './src/scenes/pinball/s02/table'
for (const n of [364, 365, 366, 367, 368, 369, 370, 380, 381, 382, 383, 384, 385]) {
  const pose = lens({ n } as never)!, g = glassOf(ballAt(n)), q = project(pose, g.at as never, 16, 9)
  console.log(n, (q.x / 16).toFixed(4), (q.y / 9).toFixed(4), ((BALL * q.pxPerUnit) / 9).toFixed(4))
}
