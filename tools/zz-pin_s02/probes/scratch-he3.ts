import { project } from './src/stage/camera'
import { BALL } from './src/table/layout'
import { glassOf } from './src/scenes/pinball/kit/poses-2'
import * as L from './src/scenes/pinball/s03/lens'
import * as path from './src/scenes/pinball/kit/path'
const n = 386
const pose = (L as any).lens({ n } as never)!, g = glassOf(path.ballAt(n)), q = project(pose, g.at as never, 16, 9)
console.log(n, (q.x / 16).toFixed(4), (q.y / 9).toFixed(4), ((BALL * q.pxPerUnit) / 9).toFixed(4))
