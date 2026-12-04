import * as fxm from './src/scenes/pinball/s02/effects'
import { ballAt, NAMES } from './src/scenes/pinball/s02/table'
const draw = (fxm as any).draw
console.log(NAMES.wireHop)
for (const n of [468.125, 469.125, 470.125, 471.125]) { const out: any[] = []; draw({ n }, out); const b = ballAt(n); console.log(n, 'ball', b.x.toFixed(2), b.y.toFixed(2), b.z.toFixed(2), 'v', b.vx.toFixed(2), b.vy.toFixed(2), '|', out.filter((s) => /flare|blow|spark/.test(s.id)).map((s) => `${s.id} x=${(s.x/96).toFixed(2)} y=${(s.y/96).toFixed(2)} z=${(s.z0/96).toFixed(2)} v=${s.v.map((q:number)=>(+q).toFixed(2)).join(',')}`).join(' | ')) }
