// (Brandon's change note 013, item 14: the Submit button stays as it is: change nothing in the walk, the landing or the press. The sheet critic on sheet 70, December 1, 7:55 PM MT: "under
// the button, in the slit, in both rings and along his walk the ground stays the join's own ground, pixel for pixel, and your ground is feathered in over the next 20 to 30 px." The Builder,
// 8:05 PM MT: the ring rule can be met only by the join's ground; the kept zone is how it is met. The zone must not read as an island.)
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { KEPT, keptIn, keptNew, keptOff, keptOld, keptSoft, keptZone } from '../src/arena/wounds/kept'
import { CUE, SCENE } from '../src/boss/film/cues'
import { KEEP, walkLine, wordsBox } from '../src/arena/clear'
import { PAGE } from '../src/arena/layout'
import { SIZE } from '../src/boss/look1/pose'

const ax = (x: number): number => x - PAGE.w / 2, ay = (y: number): number => PAGE.h / 2 - y
const read = (name: string): string => readFileSync(new URL(`../src/arena/wounds/${name}`, import.meta.url), 'utf8')

describe('the ground of the join kept under the button, the words and the walk', () => {
  it('holds the button with its housing and the ring of 10 px round it, at the widest lens too', () => {
    // (the housing is 9 px round the cap; the ring 10 px more; at the pulled-back lens a film px is about two page px)
    expect(KEPT.button).toBeGreaterThanOrEqual(2 * (9 + 10) * 0.5 + 10)
    const z = keptZone()
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]] as const) {
      const x = ax(KEEP.button.x) + sx * (SIZE.button.w / 2 + 19), y = ay(KEEP.button.y) + sy * (SIZE.button.h / 2 + 19)
      expect(keptOff(x, y)).toBeLessThan(0)
      expect(keptNew(x, y)).toBe(0)
      expect(keptOld(x, y)).toBe(1)
    }
    expect(z.half[0]).toBe(SIZE.button.w / 2)
  })
  it('holds the words Click to submit and 10 px round them', () => {
    // (MEASURED in the join's picture at the home view: the letters are 181 film px wide and 12 high about the middle of the words' box, which is 92 by 6 page px to either side)
    const b = wordsBox(), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2
    expect(KEPT.words.half[0]).toBeGreaterThanOrEqual(92)
    expect(KEPT.words.half[1]).toBeGreaterThanOrEqual(6)
    expect(KEPT.words.more).toBeGreaterThanOrEqual(10 + 10)
    for (const x of [cx - 92 - 10, cx, cx + 92 + 10]) for (const y of [cy - 6 - 10, cy, cy + 6 + 10]) {
      expect(keptNew(ax(x), ay(y))).toBe(0)
      expect(keptOld(ax(x), ay(y))).toBe(1)
    }
  })
  it('holds the ground he walks and kneels on, with his ring of 10 px', () => {
    // (MEASURED in the join's pictures, page px, his whole figure against the line his feet walk: walking at 10166 he reaches 61 px above the line and 22 below it; kneeling at the button,
    // 10237 to 10370, 81 above and 15 below, and 58 to either side of his middle)
    const w = walkLine()
    const whole = (x: number, y: number): void => { expect(keptNew(ax(x), ay(y))).toBe(0); expect(keptOld(ax(x), ay(y))).toBe(1) }
    for (let i = 0; i <= 40; i++) {
      const x = w.from.x + ((w.to.x - w.from.x) * i) / 40, y = w.from.y + ((w.to.y - w.from.y) * i) / 40
      for (const up of [-61 - 10, -30, 0, 22 + 10]) whole(x, y + up)
    }
    for (const dx of [-58, 0, 58]) for (const dy of [-81, -40, 15]) whole(w.to.x + 9 + dx * (dy === -40 ? 1 : 0.6), w.to.y + dy + (dy < -40 ? -10 : dy > 0 ? 10 : 0))
    whole(w.to.x + 9 - 58 - 10, w.to.y - 35); whole(w.to.x + 9 + 58 + 10, w.to.y - 35)
  })
  it('never lets the floor through where the two grounds meet, and is all the new ground far from it', () => {
    for (let y = -520; y <= 520; y += 7) for (let x = -940; x <= 940; x += 7) {
      const n = keptNew(x, y), o = keptOld(x, y)
      // (one of the two is whole at every place)
      expect(Math.max(n, o)).toBe(1)
      // (the soft edge never reaches into the kept ground proper)
      expect(keptSoft(x, y)).toBeLessThanOrEqual(keptOff(x, y) + 1e-9)
      if (keptSoft(x, y) >= KEPT.soft) { expect(n).toBe(1); expect(o).toBe(0) }
    }
    // (the edge wanders outward only: the shader takes its tongues off the distance, never adds them)
    expect(read('kept.ts')).toMatch(/return e - \$\{glf\(KEPT\.ragged\)\} \* \(/)
  })
  it('is there from the frame the boss is gone to the end of the scene, and not before: nothing changes while the blast burns', () => {
    for (let f = CUE.FIRE; f < CUE.GONE; f++) expect(keptIn(f, CUE.GONE)).toBe(0)
    for (let f = CUE.GONE; f <= SCENE.last; f++) expect(keptIn(f, CUE.GONE)).toBe(1)
    expect(CUE.WALK).toBeGreaterThan(CUE.GONE)
  })
  it('draws the join\'s ground with the join\'s own stuff, and the new ground gives way to it in every stuff that lies on the floor', () => {
    const old = read('old.ts'), stuff = read('stuff.ts'), index = read('index.ts')
    expect(old).toContain('wKeptOld')
    expect(stuff).toContain('gl_FragColor = vec4( col, wKeptNew( vX ) )')
    expect(stuff).toContain('if ( wKeptPick( vX, 0.04 ) > 0.5 ) discard')
    expect(index).toContain('keptNow.value = keptIn(f, CUE.GONE)')
    // (film only: the wreck's group is drawn only while the film runs, and the kept ground is 0 on every frame before the boss is gone)
    expect(index).toMatch(/visible = keptNow\.value > 0|keptNow\.value > 0/)
  })
})
