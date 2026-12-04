import { DOORS } from '../../../table/draw'
import { ballAt } from '../kit/path'
import { at } from '../clock'
console.log('band foot', DOORS.plate, 'top', DOORS.plate + DOORS.plateH, 'doors h', DOORS.h)
for (let n = at('hqDoorsIn'); n <= at('window.3'); n++) { const b = ballAt(n); const foot = b.z + 1; const lo = Math.max(foot, DOORS.plate), hi = Math.min(foot + 1, DOORS.plate + DOORS.plateH); console.log(n, 'foot', foot.toFixed(2), 'top', (foot + 1).toFixed(2), 'share of his height behind the band', Math.max(0, hi - lo).toFixed(2), 'y', b.y.toFixed(2)) }
