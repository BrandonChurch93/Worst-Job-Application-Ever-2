import { ballAt, cups, frame, listOf } from './src/scenes/pinball/s02/table'
let bad: string[] = []
for (let n = frame('land'); n < frame('tripleKick'); n += 0.25) { const b = ballAt(n); for (const c of cups) { const d = Math.hypot(b.x - c.c[0], b.y - c.c[1]); if (d < 1.2 && b.z < -2 + 0.9) bad.push(`${n} ${c.id} ${d.toFixed(2)}`) } }
console.log('in a cup', bad.length, bad.filter((_, i) => i % 6 === 0).join(' | '))
const h = listOf('cupHit'); console.log('blows', h.length, h.map((x) => x.n).join(' '))
console.log(['land', 'stormStart', 'gapTry', 'gapBatted', 'tripleAir', 'tripleKick', 'knock', 'edge', 'streetLand', 'crack', 'slam'].map((k) => `${k} ${frame(k as never)}`).join(' | '))
