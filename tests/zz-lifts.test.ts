import { it } from 'vitest'
import { PAGE } from '../src/arena/layout'
import { furrowLifts } from '../src/arena/wounds/furrow'
it('prints', () => {
  const walk = (x: number, y: number) => [Math.round((x - 960) * 0.985 + 659), Math.round((y - 650) * 0.985 + 378.5)]
  const all = furrowLifts() as any[]
  console.log('LIFTS', all.length, 'broken', all.filter((w) => w.broken).length, 'gone', all.filter((w) => w.gone !== undefined).length)
  all.forEach((w, i) => { const px = w.x + PAGE.w / 2, py = PAGE.h / 2 - w.y; if (w.broken) console.log(`BROKEN ${i} page (${px.toFixed(0)},${py.toFixed(0)}) walk film (${walk(px, py).join(',')}) long ${w.long.toFixed(0)} wide ${w.wide.toFixed(0)} thick ${w.thick.toFixed(1)} tip ${w.tip.toFixed(2)} from ${w.from}`) })
})
