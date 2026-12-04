// scratch, unread, imported by nothing. Would be the new file tests/b-pinball-whole.test.ts (replaces none); it asks for the switch heroWhole on. Below this line: my machine's copy, md5 85e36f8fe5760472ce7d07bfd6e23c96.
// He, his glass and the steel ball whole on every frame of the pinball scene (rulings T123 j, k; src/scenes/pinball/kit/whole.ts): across the samples
// of one frame's open shutter each of the three stands on one spot of the picture, as far from the eye, whatever the lens does inside the frame.
import { describe, expect, it } from 'vitest'
import './setup'
import { config } from '../src/config'
import { samples } from '../src/core/sampler'
import { project, toWorld } from '../src/stage/camera'
import type { CameraPose, Shape } from '../src/stage/types'
import { scene } from '../src/scenes/pinball'
import { FRAMES } from '../src/scenes/pinball/clock'
import { ONCE, onceSeen, seenAs, wholeOf } from '../src/scenes/pinball/kit/whole'
import * as switches from '../src/scenes/pinball/switches'

type V3 = [number, number, number]
const on = (switches as { heroWhole?: boolean }).heroWhole === true
const open = config.film.shutterDegrees / 360
// The moments inside a frame the film asks for at its fullest setting; of them the first, the middle one and the last are asked of every frame of the scene.
const inside = samples(config.tiers.final.samplesPerFrame).map((s) => s.shutter * open)
const three = [inside[0]!, inside[inside.length >> 1]!, inside[inside.length - 1]!]
// The scene is asked four times a frame: this long is allowed, in milliseconds.
const LONG = 120000
// A hundredth of a pixel of the picture at its full size.
const SPOT = 0.01
const middle = (s: Shape): V3 => toWorld(s.x + s.w / 2, s.y + s.h / 2, (s.z0 + s.z1) / 2)
const spot = (pose: CameraPose, p: V3) => project(pose, p, config.formats.hd.width, config.formats.hd.height)

describe('whole on every frame', () => {
  it('a whole frame is itself and a moment inside it is that frame', () => {
    for (const n of [0, 1, 509, FRAMES - 1]) {
      expect(wholeOf(n)).toBe(n)
      for (const s of inside) expect(wholeOf(n + s)).toBe(n)
      expect(wholeOf(n - 1e-7)).toBe(n)
      expect(wholeOf(n - 1e-3)).toBe(n - 1)
    }
  })

  it('a place is seen by a lens that has moved, turned and drawn in on the spot the first lens saw it, as far from the eye', () => {
    const was: CameraPose = { eye: [120, -300, 900], target: [80, -2400, 40], fov: 34 }
    const now: CameraPose = { eye: [190, -350, 870], target: [60, -2300, 55], up: [0.1, 1, 0.05], fov: 29 }
    for (const p of [[70, -2380, 60], [-400, -2000, 0], [300, -2900, 250]] as V3[]) {
      const a = spot(was, p), b = spot(now, seenAs(p, was, now))
      expect(b.x).toBeCloseTo(a.x, 6)
      expect(b.y).toBeCloseTo(a.y, 6)
      expect(b.depth).toBeCloseTo(a.depth, 6)
    }
  })

  it('moves his glass, his arrow with it and the steel ball, and nothing else of the list', () => {
    const was: CameraPose = { eye: [0, -3000, 1200], target: [0, -3900, 0], fov: 30 }
    const now: CameraPose = { eye: [40, -3020, 1200], target: [40, -3920, 0], fov: 30 }
    const box = (id: string, x: number): Shape => ({ id, part: 'p', kind: 'ball', x, y: 4400, w: 96, h: 96, z0: 10, z1: 106, tone: 'glass' })
    const list = [box('table.thing', 700), box(ONCE.glass, 900), box(`${ONCE.steel}1`, 1100)]
    const arrow = { ...scene.frameAt(0).frame.cursor, x: 948, y: 4448, z: 9 }
    const out = onceSeen(list, arrow, was, now)
    expect(out.list[0]).toBe(list[0])
    for (const i of [1, 2]) {
      const a = spot(was, middle(list[i]!)), b = spot(now, middle(out.list[i]!))
      expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThan(1e-6)
      expect(out.list[i]!.w).toBe(96)
      expect(out.list[i]!.z1 - out.list[i]!.z0).toBe(96)
    }
    expect(out.arrow!.x - arrow.x).toBeCloseTo(out.list[1]!.x - list[1]!.x, 9)
    expect(out.arrow!.y - arrow.y).toBeCloseTo(out.list[1]!.y - list[1]!.y, 9)
    expect(out.arrow!.z - arrow.z).toBeCloseTo(out.list[1]!.z0 - list[1]!.z0, 9)
    expect(out.arrow!.lean).toBe(arrow.lean)
    expect(list[1]!.x).toBe(900)
  })

  it.skipIf(!on)('in the scene he, his arrow and the steel ball stand on one spot across every frame\'s samples, his arrow keeps its seat, and the lens alone moves', () => {
    let rode = 0
    let steel = 0
    for (let n = 0; n < FRAMES; n++) {
      const first = scene.frameAt(n)
      const glass = first.frame.list.find((s) => s.id === ONCE.glass)
      const balls = first.frame.list.filter((s) => s.id.startsWith(ONCE.steel))
      steel += balls.length
      const he = first.frame.cursors[0]
      for (const s of three) {
        const f = scene.frameAt(n + s)
        expect(f.frame.list.length, `n ${n}`).toBe(first.frame.list.length)
        if (glass) {
          const g = f.frame.list.find((x) => x.id === ONCE.glass)!
          const a = spot(first.pose, middle(glass)), b = spot(f.pose, middle(g))
          expect(Math.hypot(b.x - a.x, b.y - a.y), `his glass, n ${n}`).toBeLessThan(SPOT)
          expect(Math.abs(b.depth - a.depth), `his glass, n ${n}`).toBeLessThan(SPOT)
          if (he) {
            const c = f.frame.cursors[0]!
            expect(Math.hypot(c.x - g.x - (he.x - glass.x), c.y - g.y - (he.y - glass.y), c.z - g.z0 - (he.z - glass.z0)), `his seat, n ${n}`).toBeLessThan(1e-6)
            expect(c.lean, `n ${n}`).toBe(he.lean)
            expect(c.face, `n ${n}`).toEqual(he.face)
          }
        }
        for (const ball of balls) {
          const g = f.frame.list.find((x) => x.id === ball.id)!
          const a = spot(first.pose, middle(ball)), b = spot(f.pose, middle(g))
          expect(Math.hypot(b.x - a.x, b.y - a.y), `the steel ball, n ${n}`).toBeLessThan(SPOT)
        }
        // every other shape is the whole frame's own
        f.frame.list.forEach((x, i) => { if (x.id !== ONCE.glass && !x.id.startsWith(ONCE.steel)) expect(x, `n ${n} ${x.id}`).toEqual(first.frame.list[i]) })
      }
      const last = scene.frameAt(n + three[2]!)
      if (JSON.stringify(last.pose) !== JSON.stringify(first.pose)) rode++
    }
    // the lens keeps the open shutter: it moves inside most frames of the scene
    expect(rode).toBeGreaterThan(FRAMES / 2)
    expect(steel).toBeGreaterThan(0)
  }, LONG)
})
