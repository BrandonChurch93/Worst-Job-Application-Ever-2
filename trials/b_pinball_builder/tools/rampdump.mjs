import fs from 'node:fs'
const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { zone } = await load('/src/table/real/zone.ts')
const { Bag } = await load('/src/table/real/play/g.ts')
const R = await load('/src/table/real/play/ramps.ts')
const z = zone('street')
const fixed = new Bag(); const fine = new Bag(); const clear = new Bag(true)
R.highway(z, fixed, fine)
R.spiral(z, clear)
const out = {}
for (const [k, bag] of [['fixed', fixed], ['fine', fine], ['clear', clear]]) {
  let g = bag.done()
  if (g.index) g = g.toNonIndexed()
  const col = g.getAttribute('color'); const al = []; if (col.itemSize === 4) for (let i = 0; i < col.count; i += 3) al.push(Math.round(col.getW(i) * 1000) / 1000)
  out[k] = { pos: Array.from(g.getAttribute('position').array).map((v) => Math.round(v * 100) / 100), alpha: al }
}
fs.writeFileSync('/tmp/ramp-geo.json', JSON.stringify(out))
console.log('DUMPED', Object.entries(out).map(([k, v]) => [k, v.pos.length / 9]).join(' | '))
await close()
