import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { cover } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/cover'
import { len } from './len'
import { type V3 } from './geo'
const [a, b, st, dist, el, az0, az1, azs] = process.argv.slice(2).map(Number)
let head = '        '
for (let az = az0!; az <= az1!; az += azs!) head += String(az).padStart(4)
console.log(head)
for (let n = a!; n <= b!; n += st!) {
  const bl = take.ballAt(n); const c: V3 = [bl.x, bl.y, bl.z + 0.5]
  let row = ''
  for (let az = az0!; az <= az1!; az += azs!) {
    const e = (el! * Math.PI) / 180, z = (az * Math.PI) / 180
    const eye: V3 = [c[0] + dist! * Math.cos(e) * Math.sin(z), c[1] + dist! * Math.cos(e) * Math.cos(z), c[2] + dist! * Math.sin(e)]
    const k = cover(eye, c)
    row += k.solid > 0 ? '   S' : String(Math.min(99, Math.round(len(eye, c) * 10))).padStart(4)
  }
  console.log(`n ${n} ${n % 2 ? ' ' : '*'} ${row}`)
}
