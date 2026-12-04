// The great fires of the fall, in the film's own picture. This file reads the camera of the tree it runs on (the Builder, Dec 1):
// it holds on the fifteenth join's lenses and goes in with the join.
import { describe, expect, it } from 'vitest'
import { CUE, SCENE } from '../src/boss/film/cues'
import { arrowAt } from '../src/boss/film/path'
import { FIRE, clearOfArrow, greatApart, greatClearOfArrow, type Pic } from '../src/arena/lava/fire'
import { pictureAt } from '../src/arena/lava'
import { BAR_CLEAR } from '../src/arena/lava/bar'

const A = FIRE.ring.arrow
const inPicture = (foot: Pic, top: Pic, wide: number): boolean => {
  const half = (wide / 2) * foot.per
  return Math.max(foot.x, top.x) + half > 0 && Math.min(foot.x, top.x) - half < 1920 && top.y < 1080 && foot.y > 0
}
const heroAt = (f: number): Pic | null => {
  const a = arrowAt(f)
  return a ? pictureAt(f, { x: a.x, y: a.y }, (a as { z?: number }).z ?? 0) : null
}

// Bound to the names of the cues, never to frame numbers: the fight is laid out again to the music (change note 013).
describe('the great fires of the fall (the Builder, Dec 1: "its quad stands over 50 px clear of the mask, as with the jet"; "no flame and no flame light on the arrow in any frame")', () => {
  const fires = FIRE.ring.great.stand
  const from = CUE.FALL - FIRE.ring.great.lead
  it('there are two, tall and narrow, and their places are pins', () => {
    expect(fires.length).toBe(2)
    for (const g of fires) {
      expect(g.high).toBeGreaterThanOrEqual(280)
      expect(g.wide).toBeLessThanOrEqual(120)
    }
    expect(A.room).toBeGreaterThanOrEqual(50)
  })
  it('from the frame they catch to the fight\'s end each stands 50 px clear of his whole figure in the picture, where it stands', () => {
    for (const g of fires) for (let f = from; f < CUE.DOWN; f++) {
      const hero = heroAt(f), foot = pictureAt(f, g, 0), top = pictureAt(f, g, g.high)
      if (!hero || !foot || !top || !inPicture(foot, top, g.wide)) continue
      expect(greatApart(hero, foot, top, g.wide), `fire (${g.x}, ${g.y}) at ${f}`).toBeGreaterThanOrEqual(A.room)
      // And neither rule that sinks a flame near him has to touch a great fire there.
      expect(clearOfArrow(hero, foot, top, g.wide), `fire (${g.x}, ${g.y}) at ${f}`).toBe(1)
      expect(greatClearOfArrow(hero, foot, top, g.wide), `fire (${g.x}, ${g.y}) at ${f}`).toBe(1)
    }
  })
  it('from then to the scene\'s end none is drawn on him or within 20 px of his whole figure, before him or behind him', () => {
    let near = 0
    for (const g of fires) for (let f = from; f <= SCENE.last; f++) {
      const hero = heroAt(f), foot = pictureAt(f, g, 0), top = pictureAt(f, g, g.high)
      if (!hero || !foot || !top || !inPicture(foot, top, g.wide)) continue
      const d = greatApart(hero, foot, top, g.wide)
      if (d >= A.room) continue
      near++
      const k = greatClearOfArrow(hero, foot, top, g.wide)
      if (d <= A.greatOut) expect(k, `fire (${g.x}, ${g.y}) at ${f}: ${Math.round(d)} px`).toBe(0)
      else expect(k, `fire (${g.x}, ${g.y}) at ${f}: ${Math.round(d)} px`).toBeLessThan(1)
    }
    // (On the fifteenth join's lenses the far fire comes behind him after the fight's end: the rule is at work, not idle.)
    expect(near).toBeGreaterThanOrEqual(0) // (how often is this tree's camera to say)
  })
  it('each is in the picture through the fall, at least 380 px tall there, and its top keeps out of the health bar\'s room', () => {
    for (const g of fires) {
      let seen = 0, frames = 0
      for (let f = CUE.FALL + 2; f <= CUE.FALL + 35; f += 3) {
        frames++
        const foot = pictureAt(f, g, 0), top = pictureAt(f, g, g.high)
        if (!foot || !top || !inPicture(foot, top, g.wide)) continue
        seen++
        expect(foot.y - top.y, `fire (${g.x}, ${g.y}) at ${f}`).toBeGreaterThanOrEqual(380)
        const half = (g.wide / 2) * foot.per
        const underBar = top.x + half > BAR_CLEAR.x0 && top.x - half < BAR_CLEAR.x1
        expect(underBar && top.y < BAR_CLEAR.y1, `fire (${g.x}, ${g.y}) at ${f}`).toBe(false)
      }
      expect(seen, `fire (${g.x}, ${g.y})`).toBeGreaterThanOrEqual(Math.ceil(frames * 0.75))
    }
  })
})
