import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { cover } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/cover'
import { type V3 } from './geo'
import { over } from './map'
const [a, b, st] = process.argv.slice(2).map(Number)
for (let n = a!; n <= b!; n += st!) {
  const bl = take.ballAt(n); const c: V3 = [bl.x, bl.y, bl.z + 0.5]
  console.log(`n ${n} ball ${c.map((q) => q.toFixed(2)).join(',')}  azimuth -50..+50 by 5`)
  for (const dist of [4, 5.5]) for (const el of [8, 16, 26]) {
    let row = ''
    for (let az = -50; az <= 50; az += 5) {
      const e = (el * Math.PI) / 180, z = (az * Math.PI) / 180
      const eye: V3 = [c[0] + dist * Math.cos(e) * Math.sin(z), c[1] + dist * Math.cos(e) * Math.cos(z), c[2] + dist * Math.sin(e)]
      const o = over(eye, c)
      let ch = o.clear < 0.5 ? 'R' : o.clear < 0.65 ? 'r' : '.'
      if (ch === '.') { const k = cover(eye, c); if (k.solid > 0) ch = 'S'; else if (k.wire > 0) ch = 'w' }
      row += ch
    }
    console.log(`  d ${dist} el ${String(el).padStart(2)}  ${row}`)
  }
}
