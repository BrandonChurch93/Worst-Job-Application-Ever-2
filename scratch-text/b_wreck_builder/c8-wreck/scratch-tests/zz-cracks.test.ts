import { it } from 'vitest'
import { PAGE } from '../src/arena/layout'
import { HOLES, cracksOf, rubbleOf } from '../src/arena/wounds/plan'
import { arrowHalts } from '../src/arena/wounds/arrow'
import { wordsBox, offWords, offButton, KEEP } from '../src/arena/clear'
it('prints', () => {
  const P = (x: number, y: number) => [Math.round(x + PAGE.w / 2), Math.round(PAGE.h / 2 - y)] as [number, number]
  const off = (p: [number, number]) => Math.min(offWords(p[0], p[1]), offButton(p[0], p[1]))
  console.log('ZZ words box', JSON.stringify(wordsBox()), 'button', JSON.stringify(KEEP.button))
  console.log('ZZ halts from 9300:', arrowHalts().filter((q) => q.to >= 9300).map((q) => `${q.from}-${q.to} (${Math.round(q.x)},${Math.round(q.y)}) gap ${q.gap}`).join('; '))
  HOLES.forEach((o, n) => {
    if (o.kind !== 'slam') return
    const c = cracksOf(o)
    console.log('ZZ slam hole', n, 'id', o.id, 'page', P(o.x, o.y), 'r', Math.round(o.r), 'born', o.born, 'cracks', c.length)
    c.forEach((k, i) => {
      const pts = k.pts.map((p) => P(p.x, p.y)); const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
      const d = Math.min(...pts.map(off)); const dw = Math.min(...pts.map((p) => offWords(p[0], p[1])))
      console.log(`ZZ   crack ${i} pts ${pts.length} from (${pts[0]}) to (${pts[pts.length - 1]}) x ${Math.min(...xs)}..${Math.max(...xs)} y ${Math.min(...ys)}..${Math.max(...ys)} wide ${Math.max(...k.pts.map((p) => p.w)).toFixed(1)} hot ${k.hot} nearest to a box ${d.toFixed(0)} to the words ${dw.toFixed(0)}`)
    })
    const r = rubbleOf(o, n)
    console.log('ZZ   rubble', r.length, r.map((l) => { const q = P(l.x, l.y); return `(${q}) size ${l.size.toFixed(0)} off ${off(q).toFixed(0)}` }).join('; '))
  })
  // every hole: what lies within 140 px of either box
  let nc = 0, nr = 0
  HOLES.forEach((o, n) => {
    for (const k of cracksOf(o)) for (const p of k.pts) { const q = P(p.x, p.y); if (off(q) < 140) nc++ }
    for (const l of rubbleOf(o, n)) { const q = P(l.x, l.y); if (off(q) < 140) { nr++; console.log('ZZ   near rubble hole', n, o.kind, `(${q}) size ${l.size.toFixed(0)} off ${off(q).toFixed(0)} to the words ${offWords(q[0], q[1]).toFixed(0)} born ${l.born}`) } }
  })
  console.log('ZZ crack points within 140 px of a box', nc, 'rubble rests within 140 px', nr)
})
