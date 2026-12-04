import * as path from './src/scenes/pinball/kit/path'
const p: any = path
for (const k of ['houseMouth','houseSlam','wireHop','slingCrack','s03','shot3.1']) { try { console.log(k, p.at ? p.at(k) : p.frameOf(k)) } catch (e) { console.log(k, 'ERR', String(e).slice(0,80)) } }
console.log(Object.keys(p).join(' '))
