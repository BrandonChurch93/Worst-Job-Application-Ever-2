import { describe, expect, it } from 'vitest'
import { FURROW, inFilm, seenAt, furrowFree, onCut, offBarrel, stoneCoversFrom } from '../src/arena/wounds/furrow'
import { offWords } from '../src/arena/wounds/arrow'
import { offButton } from '../src/arena/clear'
import { slabOf } from '../src/arena/wounds/plan'
import { arrowAt } from '../src/boss/film/path'
describe('zz', () => { it('map', () => {
  for (const f of [9609, 9613, 9615, 9617]) { const s = seenAt(f)!, a = arrowAt(f)!; console.log(`MAP ${f} arrow page (${a.x.toFixed(0)},${a.y.toFixed(0)}) z ${(a.z ?? 0).toFixed(0)} film (${s.him?.sx.toFixed(0)},${s.him?.sy.toFixed(0)}) d ${s.him?.d.toFixed(0)} mast film x ${s.mast.sx.toFixed(0)} d ${s.mast.d.toFixed(0)} eye page (${(s.eye[0]! + 960).toFixed(0)},${(540 - s.eye[1]!).toFixed(0)},${s.eye[2]!.toFixed(0)})`) }
  for (let py = 300; py <= 800; py += 50) {
    let row = `MAP y ${py}:`
    for (let px = 500; px <= 1400; px += 75) {
      const x = px - 960, y = 540 - py, v = inFilm(x, y, 0, 60, 9615), h = 30
      const why = !furrowFree(px, py, 9608, h) ? 'F' : onCut(x, y, h) ? 'C' : offBarrel(px, py) < h ? 'B' : offWords(px, py) < FURROW.blown.words + h ? 'W' : offButton(px, py) < FURROW.blown.button + h ? 'U' : stoneCoversFrom(x, y, 60, 9667) < Infinity ? 'V' : slabOf(px, py) < 0 ? 'S' : '.'
      row += ` ${why}${v ? v.sx.toFixed(0).padStart(5) + ',' + v.sy.toFixed(0).padStart(4) : '   -     '}`
    }
    console.log(row)
  }
  expect(1).toBe(1)
}) })
