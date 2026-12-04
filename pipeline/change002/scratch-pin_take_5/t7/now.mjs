// SCRATCH: the take as it stands against the highway's drawn things, frame by frame and between frames.
import { readFileSync } from 'node:fs'
import { model, nearest } from './model.mjs'
const M = await model()
console.log('floor of the Street', M.floor, 'hoops:', M.hoops.map((h) => 'hoop ' + h.k + ' at ' + h.at.map((v) => v.toFixed(2)).join(' ') + ' low ' + h.low.toFixed(2) + (h.leg === null ? ' no legs' : ' leg ' + h.leg)).join('; '))
const rows = readFileSync(process.argv[2], 'utf8').trim().split('\n').slice(1).map((l) => l.split(','))
for (const r of rows) {
  const n = +r[0]
  if (n < +process.argv[3] || n > +process.argv[4]) continue
  const near = nearest(M.rods, [+r[3], +r[4], +r[5]]).filter((x) => x.d < 0.75)
  console.log(n, r[3], r[4], r[5], near.map((x) => x.name + ' ' + x.d.toFixed(2)).join(', '))
}
