import * as fxm from './src/scenes/pinball/s02/effects'
const draw = (fxm as any).draw
for (const n of [457.875, 458, 458.125, 458.375, 459.125, 460.125, 461.125, 462.125, 445.125, 448.125, 452.125, 439.125]) { const out: any[] = []; draw({ n }, out); console.log(n, out.filter((s) => /flare|dust|spark/.test(s.id)).map((s) => `${s.id} v0=${(+s.v[0]).toFixed(2)} v1=${(+s.v[1]).toFixed(1)}`).join(' | ')) }
