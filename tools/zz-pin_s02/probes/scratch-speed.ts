import { ballAt, frame } from './src/scenes/pinball/s02/table'
const row: string[] = []
for (let n = frame('land'); n < frame('slam'); n += 3) { const b = ballAt(n); row.push(`${n}:${b.speed.toFixed(0)}${b.st[0]}`) }
console.log(row.join(' '))
import * as st from './src/scenes/pinball/kit/s02-standin'
console.log(['tripleAir', 'tripleKick', 'try2Pass', 'edge2', 'chuteRail.1', 'chuteRail.2', 'chuteRail.3', 'shot3.1', 'houseMouth', 's03'].map((k) => `${k} ${st.frameOf(k)}`).join(', '))
const h = st.namesLike('cupHit'); console.log('blows', h.length, h.map((e) => e.n).join(' '))
