import { describe, expect, it } from 'vitest'
import { forked, resting, turnsOf, visit } from './polish-hand-run'
import { underHand } from './under-hand'

// On the frames after a page meets its seat the view hops and slides what stands loose on the page (shiver of src/shell/view.ts: shiverAt up off the page, rattleAt up the page).
// An arrow under a visitor's hand that lies on such a thing is drawn with the thing's whole motion, so that its tip keeps its place on the thing's label on every frame.
// The thing's motion is worked out here as the view draws it (underHand) and the stage's drawn arrow is held to it: the two are the same numbers but for the last bits of two sums, and 1e-9 px holds that.
// Where nothing loose lies under the hand the drawn arrow is at the hand's own place and height to the bit.
const LEAD = 10
const AFTER = 61
// A slide the eye sees, px: on a turn where the arrow rides a thing, the thing slides at least this far on one frame, so that an arrow which did not take the slide would be found here.
const SEEN = 3
// The turns of the keen visit on which the hand, at rest where it pressed, lies on a loose thing of the coming page when that page meets its seat, and the thing.
const RIDES: Record<string, string> = { 'step1>step2': 'continue-cap', 'step4>step5': 'wait-counter' }

const v = visit(400)
const turns = turnsOf(v.rows)

interface Rode { i: number; id: string | null; seated: boolean; lift: number; slide: number; dx: number; dy: number; dz: number }

const rode = turns.map((t) => {
  const rows: Rode[] = []
  forked(v, t.start, t.flat - t.start + AFTER, resting, LEAD, (s, i) => {
    const f = s.frameAt(s.time)
    const b = s.cursor.pose()
    const on = underHand(f, b.x, b.y)
    rows.push({ i, id: on.id, seated: f.settle !== undefined && f.settle >= 0, lift: on.lift, slide: on.slide, dx: f.cursor.x - b.x, dy: b.y - f.cursor.y, dz: f.cursor.z - b.z })
  })
  const seated = rows.filter((r) => r.seated)
  return { name: `${t.from}>${t.to}`, seated, moved: seated.filter((r) => r.lift !== 0 || r.slide !== 0) }
})

describe('the arrow under a hand takes the whole motion of the thing it lies on when a page meets its seat', () => {
  it('names the turns on which the resting hand lies on a loose thing that the seat moves', () => {
    const found = Object.fromEntries(rode.filter((t) => t.moved.length > 0).map((t) => [t.name, [...new Set(t.moved.map((r) => r.id))].join(' ')]))
    console.log(JSON.stringify(Object.fromEntries(rode.map((t) => [t.name, { seated: t.seated.length, moved: t.moved.length, thing: found[t.name] ?? null, slides: t.moved.map((r) => Math.round(r.slide * 100) / 100), lifts: t.moved.map((r) => Math.round(r.lift * 100) / 100) }]))))
    expect(found).toEqual(RIDES)
  })

  for (const t of rode) {
    it(`${t.name}: on every frame of the seat the drawn arrow is the hand's own, as much higher and as far up the page as the thing under the hand is on that frame`, () => {
      expect(t.seated.length).toBeGreaterThan(0)
      for (const r of t.seated) {
        expect(r.dx, `frame ${r.i}`).toBe(0)
        if (r.lift === 0 && r.slide === 0) {
          expect(r.dy, `frame ${r.i}`).toBe(0)
          expect(r.dz, `frame ${r.i}`).toBe(0)
        } else {
          expect(Math.abs(r.dy - r.slide), `frame ${r.i}`).toBeLessThan(1e-9)
          expect(Math.abs(r.dz - r.lift), `frame ${r.i}`).toBeLessThan(1e-9)
        }
      }
      if (t.name in RIDES) expect(Math.max(...t.moved.map((r) => Math.abs(r.slide)))).toBeGreaterThan(SEEN)
    })
  }
})
