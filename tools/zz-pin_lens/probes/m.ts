import { table, BALL, floorZ } from '/home/user/workspace/wjae/src/table/layout'
const m = table.models.find((x) => x.id === 'street.firehouse')!
console.log(JSON.stringify(m), BALL, floorZ(2))
