const root = '/tmp/wt-m'
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const r = L.railOf('spiral'), h = L.railOf('highway')
const n = L.railLength(r)
console.log('spiral length', n, 'highway length', L.railLength(h))
let sx = 0, sy = 0, k = 0
for (let g = 0; g <= n; g += n / 40) { const p = L.railAt(r, g); sx += p.x; sy += p.y; k++; if (Math.round(g / (n / 40)) % 4 === 0) console.log(g.toFixed(2), p.x.toFixed(2), p.y.toFixed(2), p.z.toFixed(2)) }
console.log('mid', (sx / k).toFixed(2), (sy / k).toFixed(2))
const e = L.railAt(h, L.railLength(h)); console.log('highway end', e.x.toFixed(2), e.y.toFixed(2), e.z.toFixed(2))
await close()
