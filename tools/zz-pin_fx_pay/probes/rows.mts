import { table, BALL, floorZ } from '/home/user/workspace/wja-view/src/table/layout.ts'
import { DOORS } from '/home/user/workspace/wja-view/src/table/draw.ts'
import { ballAt } from '/home/user/workspace/wja-view/src/scenes/pinball/kit/path.ts'
import { at as frameOf } from '/home/user/workspace/wja-view/src/scenes/pinball/clock.ts'
const HQ: any = table.models.find((m: any) => m.id === 'corporate.hq')
const ground = floorZ(HQ.tier) + (HQ.base ?? 0)
const glass0 = DOORS.plate + DOORS.plateH, roofDown = 6 / BALL
const fh = (HQ.h - roofDown - glass0) / 4
console.log({ BALL, ground, glass0, fh, roofDown, bay: 31 / BALL, inset: 6 / BALL, doorsH: DOORS.h, doorsW: DOORS.w })
for (let k = 1; k <= 4; k++) console.log('floor', k, 'from', (ground + glass0 + (k - 1) * fh).toFixed(2), 'to', (ground + glass0 + k * fh).toFixed(2))
for (const nm of ['window.1','window.2','window.3','window.4','window.5','window.6','windowsRoof']) console.log(nm, frameOf(nm))
for (let n = 621; n <= 641; n++) { const b: any = ballAt(n); const mid = b.z + 0.5; console.log(n, 'his middle', mid.toFixed(2), 'floor', ((mid - ground - glass0) / fh + 1).toFixed(2)) }
