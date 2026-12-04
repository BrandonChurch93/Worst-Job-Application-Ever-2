import { FLIP, FLIP_REACH, tierAt, floorZ, table } from '/home/user/workspace/wja-view/src/table/layout.ts'
console.log(JSON.stringify(FLIP), FLIP_REACH, tierAt(22), tierAt(24.5), floorZ(0), (table as any).inserts.length, (table as any).inserts.map((i:any)=>i.tier).join(','))
