import { ballAt } from './src/scenes/pinball/s02/table'
import { lens } from './src/scenes/pinball/s02/lens'
for (let n = 306; n <= 346; n += 1) { const b = ballAt(n) as any, l = lens({ n } as never) as any
  console.log(n, b.x.toFixed(1), b.y.toFixed(1), b.z.toFixed(1), 'v', b.vx.toFixed(1), b.vy.toFixed(1), '| lens', JSON.stringify(l, (k, v) => typeof v === 'number' ? +v.toFixed(1) : v).slice(0, 170)) }
