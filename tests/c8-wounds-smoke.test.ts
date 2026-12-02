// (Brandon's change note 013, item 13: scorched and smoking. The Builder, December 1: the arena helper owns the smoke over the channel; the wreck keeps ONE soft column at the cap,
// as in his approved picture of the button left behind; both stay off the Submit face, its words and the arrow.
// The Builder, 7:08 PM MT: thin smoke stays through the walk, the landing and the press, on the ground alone; 9:17 PM MT: clearance comes before length, 20 px at 1920 from the words' box.
// The sheet critic, 2:33 AM MT, December 2: "from above, smoke is a soft patch that spreads and thins as it rises toward the lens and drifts one way: widest and faintest at its far
// end, broken into two or three puffs, never one width. No part within 60 px of the button's housing on any walk frame".
// The Builder, 2:44 AM MT: "the column needs a foot on the ground, a width that grows and thins, tone that changes along it and drift from frame to frame".)
// (In the home view after the blast a page px is 0.985 px of the film at 960.)
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { SMOKE, SMOKE_REACH, smokeAge, smokeClear, smokeOn, smokePuff, smokeReach } from '../src/arena/wounds/smoke'
import { CUE, SCENE } from '../src/boss/film/cues'
import { KEEP } from '../src/arena/clear'
import { SIZE } from '../src/boss/look1/pose'
import { WORDS } from '../src/arena/wounds/arrow'

const on = (f: number): number => smokeOn(f, CUE.GONE)
const src = readFileSync(new URL('../src/arena/wounds/smoke.ts', import.meta.url), 'utf8')

const AT960 = 0.985
describe('the one smoke at the Submit button after the finishing blast', () => {
  it('has its foot on the hottest place of the upper bed, 60 px or more clear of the housing and well off the place he kneels', () => {
    // (The sheet critic on sheet 77a: "a dark foot on the hottest place of the upper bed". MEASURED on draw h6 at 10310: its orange hearts lie at page x 1160 to 1260, y 470 to 545;
    // the walk's lens shows the page to about x 1265.)
    expect(SMOKE.foot[0]).toBeGreaterThan(1160)
    expect(SMOKE.foot[0]).toBeLessThan(1245)
    expect(SMOKE.foot[1]).toBeGreaterThan(470)
    expect(SMOKE.foot[1]).toBeLessThan(545)
    expect(SMOKE.foot[0]).toBeGreaterThan(KEEP.button.x + SIZE.button.w / 2 + 100)
    expect(SMOKE.foot[1]).toBeLessThan(KEEP.button.y - SIZE.button.h / 2)
    expect(smokeClear().foot).toBeGreaterThanOrEqual(SMOKE.rim)
    // (60 px from the housing, which stands 7 px outside the button's box)
    expect(SMOKE.rim).toBeGreaterThanOrEqual(67)
    expect(Math.hypot(SMOKE.foot[0] - KEEP.kneel.x, SMOKE.foot[1] - KEEP.kneel.y)).toBeGreaterThan(140)
    // a foot that stays: small, dark, thick
    expect(SMOKE.root.r * 2 * AT960).toBeGreaterThanOrEqual(20)
    expect(SMOKE.root.r * 2 * AT960).toBeLessThanOrEqual(40)
    expect(SMOKE.root.dense).toBeGreaterThanOrEqual(0.5)
  })
  it('never lies across the cap, the word Submit, the words Click to submit or the arrow, seen from above, with its widest puff at every place of its way', () => {
    const c = smokeClear()
    // (the critic: no part within 60 px of the housing; counted in page px, which is more)
    expect(c.button).toBeGreaterThanOrEqual(67)
    // (the Builder: 20 px at 1920 from the words' box, which is 10 page px; the critic on sheet 71c: its top 40 px or more at 960 under the words' box, which is 41 page px)
    expect(SMOKE.words).toBeGreaterThanOrEqual(41)
    expect(c.words).toBeGreaterThanOrEqual(SMOKE.words)
    expect(c.walk).toBeGreaterThanOrEqual(SMOKE.walk)
    expect(WORDS.half[0]).toBeGreaterThanOrEqual(92)
    // it leans one way, to the left and up the page, staying right of the cap and of the words' right end, and never comes down the page toward the cap
    expect(SMOKE.end[0]).toBeLessThan(SMOKE.foot[0] - 50)
    expect(SMOKE.end[1]).toBeLessThanOrEqual(SMOKE.foot[1])
    expect(SMOKE.end[0]).toBeGreaterThan(KEEP.button.x + SIZE.button.w / 2 + 60)
    expect(SMOKE.end[0]).toBeGreaterThan(WORDS.x + WORDS.half[0] + 60)
    for (let i = 1; i <= 50; i++) { expect(smokePuff(i / 50).x).toBeLessThan(smokePuff((i - 1) / 50).x); expect(smokePuff(i / 50).y).toBeLessThanOrEqual(smokePuff((i - 1) / 50).y) }
    // all of it inside the walk's picture, which shows the page to about x 1265
    expect(SMOKE.foot[0] + SMOKE.root.r * 1.4).toBeLessThan(1240)
    // (nothing of a puff is drawn past SMOKE_REACH radii: the tear moves its rim by `torn` of the radius at most)
    expect(SMOKE_REACH).toBeGreaterThanOrEqual(1 / (1 - SMOKE.torn))
    expect(src).toContain('if ( d > 1.5 ) continue;')
    expect(SMOKE_REACH).toBeLessThanOrEqual(1.5)
  })
  it('spreads and thins as it goes: 30 to 40 px wide at the foot at 960, 90 px or more at its far end, never one width, faintest at the far end', () => {
    expect(2 * AT960 * smokePuff(0).r).toBeGreaterThanOrEqual(28)
    expect(2 * AT960 * smokePuff(0).r).toBeLessThanOrEqual(40)
    expect(2 * AT960 * smokePuff(1).r).toBeGreaterThanOrEqual(90)
    for (let i = 1; i <= 50; i++) expect(smokePuff(i / 50).r).toBeGreaterThan(smokePuff((i - 1) / 50).r)
    // thinner the farther, to nothing at the end
    for (let i = 5; i <= 50; i++) expect(smokePuff(i / 50).thick).toBeLessThan(smokePuff((i - 1) / 50).thick)
    expect(smokePuff(1).thick).toBe(0)
    // it rises toward the lens more than it travels: it leans 55 px or more at 960, and its far end is three times as wide as its foot
    // (was: 200 px or more from the foot to the end. Given up for the critic's ask on sheet 77a, the foot on the hottest place: the band between the words' box and the housing
    // left of that place is 116 px high and no puff of 90 px with its torn rim passes through it with the clearances kept.)
    expect(AT960 * Math.hypot(SMOKE.end[0] - SMOKE.foot[0], SMOKE.end[1] - SMOKE.foot[1])).toBeGreaterThanOrEqual(55)
    expect(smokePuff(1).r).toBeGreaterThanOrEqual(3 * smokePuff(0).r)
    // see-through, never solid
    expect(SMOKE.dense).toBeLessThanOrEqual(0.9)
    // near black at the foot, darker than the glowing bed under it (0.03 is drawn near level 50 of 255), paling along it to a grey that reads on the dark crust
    expect(SMOKE.grey[0]).toBeLessThanOrEqual(0.05)
    expect(SMOKE.grey[1] - SMOKE.grey[0]).toBeGreaterThanOrEqual(0.12)
    expect(SMOKE.grey[1]).toBeLessThanOrEqual(0.36)
  })
  it('is puffs that leave the foot one after another and drift: apart at the far end, unlike one another, and never the same on two frames a second apart', () => {
    expect(SMOKE.puffs).toBeGreaterThanOrEqual(6)
    // a puff gathers way: the puffs stand closer at the foot than at the far end
    expect(SMOKE.bow).toBeGreaterThan(1)
    const gap = (k: number): number => Math.hypot(smokePuff((k + 1) / SMOKE.puffs).x - smokePuff(k / SMOKE.puffs).x, smokePuff((k + 1) / SMOKE.puffs).y - smokePuff(k / SMOKE.puffs).y)
    expect(gap(SMOKE.puffs - 2)).toBeGreaterThan(1.5 * gap(0))
    // each has its own size and its own thickness, so there are gaps between the far ones
    expect(SMOKE.size[1] / SMOKE.size[0]).toBeGreaterThanOrEqual(1.3)
    expect(SMOKE.thin[0]).toBeLessThanOrEqual(0.5)
    expect(SMOKE.torn).toBeGreaterThanOrEqual(0.2)
    // the youngest is at the foot, the oldest near the end, and every one moves on with every frame
    for (const t of [24, 204, 264, 324]) {
      for (let k = 0; k < SMOKE.puffs; k++) { expect(smokeAge(k, t)).toBeGreaterThanOrEqual(k / SMOKE.puffs); expect(smokeAge(k, t)).toBeLessThan((k + 1) / SMOKE.puffs) }
    }
    // (The critic on sheet 71c: its top moves 20 px or more between 10250 and 10370.) In those 120 frames a puff in the far half goes 25 px or more at 960 and grows by 6 px
    // or more in radius. (Was 40 px, on the longer way; the way is short now, see above.)
    const a0 = 0.6, a1 = a0 + 120 / SMOKE.cross
    expect(AT960 * Math.hypot(smokePuff(a1).x - smokePuff(a0).x, smokePuff(a1).y - smokePuff(a0).y)).toBeGreaterThanOrEqual(25)
    expect(AT960 * (smokePuff(a1).r - smokePuff(a0).r)).toBeGreaterThanOrEqual(6)
    // it takes five seconds or more from the foot to the end: slow, not a jet
    expect(SMOKE.cross).toBeGreaterThanOrEqual(300)
    // whole by 10250
    expect(smokeReach(10250 - CUE.GONE)).toBeGreaterThanOrEqual(1.15)
    // one mesh of one foot: no second smoke in this file
    expect(src.match(/vec2 foot = /g)?.length).toBe(1)
    expect(src.match(/new THREE\.Mesh\(/g)?.length).toBe(1)
    expect(src).toContain('transparent: true, depthWrite: false')
  })
  it('rises out of the ground when the blast ends, grows as the ground cools, and stays through the walk, the landing and the press', () => {
    for (let f = CUE.FIRE; f <= CUE.GONE; f++) expect(on(f)).toBe(0)
    expect(on(CUE.GONE + 1)).toBeGreaterThan(0)
    expect(src).toContain('if ( t < 0.0 ) discard;')
    expect(src).toContain('float alpha = cover * uOn.x;')
    // One course with no step in it: never thinner from one frame to the next, to the end of the scene.
    for (let f = CUE.GONE + 1; f < SCENE.last; f++) { expect(on(f + 1)).toBeGreaterThanOrEqual(on(f)); expect(on(f + 1) - on(f)).toBeLessThan(0.005) }
    expect(on(CUE.PRESS)).toBeGreaterThan(on(CUE.GONE + 120))
    expect(on(SCENE.last)).toBeLessThanOrEqual(1)
    // The mesh is not drawn at all while it is nothing.
    expect(readFileSync(new URL('../src/arena/wounds/index.ts', import.meta.url), 'utf8')).toContain('if (smoke) smoke.visible = smokeNow.value.x > 0')
  })
})
