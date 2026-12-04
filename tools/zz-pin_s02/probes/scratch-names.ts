import { frame, listOf } from './src/scenes/pinball/s02/table'
import { frameOf } from './src/scenes/pinball/kit/s02-standin'
const f0 = frame('land')
console.log(['officeLand', 'cupsFast', 'smokeFirst', 'stormStart', 'gapTry', 'gapBatted', 'tripleAir', 'tripleKick', 'shot2.4', 'try2Pass', 'edge2', 'streetLand', 'slingCrack', 's03'].map((k) => `${k} ${frameOf(k) - f0}`).join(', '))
console.log(listOf('cupHit').map((h) => `${h.name.split('.')[1]}:${h.n - f0}:${h.id.split('.').pop()}`).join(' '))
