import { table, BALL, floorZ } from '/home/user/workspace/wja/src/table/layout'
import { DOORS } from '/home/user/workspace/wja/src/table/draw'
const HQ = table.models.find((m:any) => m.id === 'corporate.hq') as any
console.log(BALL, HQ.box, HQ.h, HQ.base, HQ.tier, floorZ(HQ.tier), DOORS)
const glass0 = DOORS.plate + DOORS.plateH
console.log('glass0', glass0, 'fh', (HQ.h - 6/BALL - glass0)/4, 'wide', HQ.box[2]-12/BALL, 'front', HQ.box[1]+HQ.box[3])
