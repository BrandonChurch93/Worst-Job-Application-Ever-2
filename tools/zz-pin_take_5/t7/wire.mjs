import { model } from './model.mjs'
const M = await model()
const pts = M.rods.filter((r) => r.name === 'side wire south').map((r) => r.a).filter((a) => a[0] >= 7.2 && a[0] <= 9.0)
console.log(pts.map((a) => a[0].toFixed(2) + ',' + a[1].toFixed(2) + ' h ' + (a[2] - M.floor).toFixed(2)).join(' | '))
