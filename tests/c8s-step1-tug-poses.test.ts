import crypto from 'node:crypto'
import { beforeAll, describe, expect, it } from 'vitest'
import { FILM_SLOT, SLOT } from '../src/pages/step1/layout'
import { film, type FilmRow } from './polish-tug3-run'

// Change note 012, items 15 and 17, in the film: the machine stands out of the page under the drop zone and the arrow pulls back harder.
// Stands in for tests/polish-tug3.test.ts, "is as it was, and turns no more than the named degrees in a frame": that test's count of rows, count of strains and limit of the turn are kept as they are, and its hash of the old tug is restated on the new one.
const HOLD = { film: 9.5, filmTug: 271 }

// The first 12 letters of the sha1 of the frames, poses and events of the film's arrow from its grab to the frame before the slot takes it, MEASURED on 122e2266. On 7b4c3150 it was 6716d2638880.
const FILM_POSES = '1fb50fcdc21e'

// The row of the grab, counted from the first frame of step 1. On 7b4c3150 it was 1285: the slower start of item 14 puts it 66 frames later.
const GRAB = 1351

// The strains, as frames after the grab: where they were on 7b4c3150.
const STRAINS = [34, 88, 142, 197, 251]

// Where the arrow's tip stood on 7b4c3150, every 45th frame from the grab, MEASURED there. The arrow now stands as far from the film's mouth as it stood from the old one, within `near` px.
const WAS: [number, number][] = [[763.141, 518.262], [756.576, 525.294], [746.342, 538.17], [738.776, 549.116], [746.853, 560.333], [780.204, 557.119], [788.553, 560.778]]
const EVERY = 45
const NEAR = 0.05

const deg = (r: number): number => (r * 180) / Math.PI

let shot: FilmRow[]

beforeAll(() => {
  shot = film()
})

describe('change note 012: the arrow in the tug of the film', () => {
  it('is the tug of note 012, pose for pose, and turns no more than the named degrees in a frame', () => {
    const grab = shot.findIndex((r) => r.events.includes('arms-out'))
    expect(grab).toBe(GRAB)
    const rows = shot.slice(grab, grab + HOLD.filmTug)
    expect(rows.length).toBe(HOLD.filmTug)
    expect(rows.map((r, n) => (r.events.includes('paper-strain') ? n : -1)).filter((n) => n >= 0)).toEqual(STRAINS)
    for (let n = 1; n < rows.length; n++) {
      const turn = Math.abs(deg(rows[n]!.pose.lean + rows[n]!.pose.spin) - deg(rows[n - 1]!.pose.lean + rows[n - 1]!.pose.spin))
      expect(turn, `film frame ${rows[n]!.frame}`).toBeLessThanOrEqual(HOLD.film)
    }
    const sum = crypto.createHash('sha1').update(JSON.stringify(rows.map((r) => [r.frame, r.pose, r.events]))).digest('hex').slice(0, 12)
    expect(sum).toBe(FILM_POSES)
  })

  it('stands as far from the mouth as it stood before the mouth was moved', () => {
    const grab = shot.findIndex((r) => r.events.includes('arms-out'))
    const moved = { x: FILM_SLOT.cx - SLOT.cx, y: FILM_SLOT.cy - SLOT.cy }
    WAS.forEach(([x, y], k) => {
      const p = shot[grab + k * EVERY]!.pose
      expect(Math.abs(p.x - (x + moved.x)), `x, ${k * EVERY} frames after the grab`).toBeLessThanOrEqual(NEAR)
      expect(Math.abs(p.y - (y + moved.y)), `y, ${k * EVERY} frames after the grab`).toBeLessThanOrEqual(NEAR)
    })
  })
})
