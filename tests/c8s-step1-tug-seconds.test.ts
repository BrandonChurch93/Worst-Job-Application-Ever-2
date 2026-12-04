import { beforeAll, describe, expect, it } from 'vitest'
import { stepHz, unitStart } from '../src/config'
import { UNIT } from '../src/cursor/contract'
import { pages } from '../src/pages'
import { FILM_SLOT } from '../src/pages/step1/layout'
import { FEED } from '../src/pages/step1/real/shreds'
import { RESUME_TIMES } from '../src/pages/step1/resume/script'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'

// Change note 012, item 17, in the film: after the sheet is gone the arrow is dragged to the mouth for 1.1 s before the cutters have it.
// The two tests here stand in for tests/step1.test.ts, "fights the tug in every second: paper left, the place of the cursor and the stretch of the arms all change". That test reads every step the page calls the tug; with note 012 those steps reach into the drag, where no paper is left to change.
// The first holds the kept test's figures, as they are, on the tug itself. The second holds the drag to figures of its own kind.

// Kept from tests/step1.test.ts as they are: in every second of the tug the paper left changes by more than `paper`, the arrow's place by more than `place` px and the stretch of the arms by more than `arms` px; the paper is won back at least `backs` times; and the steps the page calls the tug are more than `seconds` seconds.
const KEPT = { paper: 0.08, place: 5, arms: 12, backs: 4, seconds: 5 }

// The drag. In every second of it the arrow ends more than `place` px from where it began, MEASURED on 62bb8f8e as 21.6 px at the least. The end of its tail is within `near` px of the nip on film frame `frame` and within `last` px on the last step of the drag, MEASURED as 14.2 px and 8.9 px; on the next step the cutters have it.
const DRAG = { place: 18, frame: 2828, near: 16, last: 10 }

interface Row { step: number; amount: number; x: number; y: number; arm: number; tail: number }

const FIRST = Math.round(unitStart('step1') * 60)
const frameOf = (step: number): number => FIRST + (step * 60) / stepHz

let tug: Row[] = []
let drag: Row[] = []
let after = ''

beforeAll(() => {
  const s = new Stage({ mode: 'film', flow: filmFlow('step1'), pages, driver: new ScriptDriver(), film: filmOptions('step1') })
  for (let i = 0; i < 32 * stepHz; i++) {
    s.advance(1)
    const st = (s.page.save() as { resume: { phase: string; lost: number; tug: { amount: number; reach: number } } }).resume
    if (st.phase !== 'tug') {
      if (drag.length && !after) after = st.phase
      continue
    }
    const c = s.cursor.pose()
    const turn = -c.lean - c.spin
    const tx = FEED.tail[0] * UNIT
    const ty = -FEED.tail[1] * UNIT * c.squash
    const tail = Math.hypot(c.x + tx * Math.cos(turn) - ty * Math.sin(turn) - FILM_SLOT.cx, c.y - (tx * Math.sin(turn) + ty * Math.cos(turn)) - (FILM_SLOT.cy + FEED.through.y))
    ;(st.lost < 0 ? tug : drag).push({ step: i + 1, amount: st.tug.amount, x: s.cursor.x, y: s.cursor.y, arm: st.tug.reach, tail })
  }
})

describe('change note 012, item 17: the tug and the drag of the film', () => {
  it('fights the tug in every second of the tug: paper left, the place of the cursor and the stretch of the arms all change', () => {
    const second = stepHz
    expect(tug.length).toBe(Math.round(RESUME_TIMES.tugFilm * stepHz))
    expect(tug.length + drag.length).toBeGreaterThan(KEPT.seconds * second)
    for (let i = 0; i + second < tug.length; i += 6) {
      const p = tug[i]!
      const q = tug[i + second]!
      expect(q.amount - p.amount, `paper ${i}`).toBeGreaterThan(KEPT.paper)
      expect(Math.hypot(q.x - p.x, q.y - p.y), `cursor ${i}`).toBeGreaterThan(KEPT.place)
    }
    for (let i = 0; i + second < tug.length; i += 6) {
      const span = tug.slice(i, i + second).map((r) => r.arm)
      expect(Math.max(...span) - Math.min(...span), `arms ${i}`).toBeGreaterThan(KEPT.arms)
    }
    let backs = 0
    for (let i = 1; i < tug.length; i++) if (tug[i]!.amount < tug[i - 1]!.amount && tug[i - 1]!.amount >= (tug[i - 2]?.amount ?? 0)) backs++
    expect(backs).toBeGreaterThanOrEqual(KEPT.backs)
  })

  it('is dragged to the mouth in every second of the drag, its tail on the nip when the cutters take it', () => {
    const second = stepHz
    expect(drag.length).toBe(Math.round(RESUME_TIMES.lostFilm * stepHz) + 1)
    expect(drag[0]!.step).toBe(tug[tug.length - 1]!.step + 1)
    let place = Infinity
    let path = Infinity
    for (let i = 0; i + second < drag.length; i++) {
      const p = drag[i]!
      const q = drag[i + second]!
      place = Math.min(place, Math.hypot(q.x - p.x, q.y - p.y))
      let went = 0
      for (let n = i + 1; n <= i + second; n++) went += Math.hypot(drag[n]!.x - drag[n - 1]!.x, drag[n]!.y - drag[n - 1]!.y)
      path = Math.min(path, went)
    }
    const on = drag.find((r) => frameOf(r.step) === DRAG.frame)!
    const last = drag[drag.length - 1]!
    console.log(`the drag: ${drag.length} steps, film frames ${frameOf(drag[0]!.step).toFixed(2)} to ${frameOf(last.step).toFixed(2)}; in a second the arrow ends ${place.toFixed(1)} px away at the least and travels ${path.toFixed(0)} px at the least; its tail ${on.tail.toFixed(1)} px from the nip on frame ${DRAG.frame}, ${last.tail.toFixed(1)} px on the last step; then the page is in ${after}`)
    expect(place).toBeGreaterThan(DRAG.place)
    expect(on.tail).toBeLessThan(DRAG.near)
    expect(last.tail).toBeLessThan(DRAG.last)
    expect(after).toBe('shredded')
  })
})
