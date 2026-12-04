// Round two under his feet (the Builder, 2:45 and 3:21 PM MT): no plate and no piece of the wounds stands over 10 px under a foot of the arrow while he fights.
// The feet are read from the fight helper's fightPoseAt at every frame of round two; nothing of its path is written down here.
import { describe, expect, it, vi } from 'vitest'
await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { CUE } from '../src/boss/film/cues'
import { PAGE } from '../src/arena/layout'
import { HOLES, SLAM_AT, rubbleOf, slamFront, slamNear, slamPlates, slamRubble, trench, trenchRubble, wedgesOf, type Lump, type Wedge } from '../src/arena/wounds/plan'
import { pillarCuts, stumpRubble } from '../src/arena/wounds/cuts'
import { TROD, footfalls, pieceHigh, pieceKeeps, pieceTrod, plateTop, plateTrod, playedFrom, standsAt } from '../src/arena/wounds/feet'

describe('round two under the arrow\'s feet', () => {
  const plates: { w: Wedge; born: number }[] = [], pieces: Lump[] = []
  HOLES.forEach((o, n) => { for (const w of wedgesOf(o, n)) plates.push({ w, born: w.from ?? o.born }); pieces.push(...rubbleOf(o, n)) })
  const foot = HOLES.findIndex((o) => o.kind === 'slam')
  if (foot >= 0) {
    for (const w of [...slamPlates(foot), ...slamFront(foot)]) plates.push({ w, born: w.from ?? SLAM_AT.frame })
    pieces.push(...slamRubble(foot), ...slamNear(foot))
  }
  pieces.push(...trenchRubble(trench()))
  for (const c of pillarCuts()) pieces.push(...stumpRubble(c))

  it('reads the fight helper\'s feet for the whole of round two', () => {
    const feet = footfalls()
    expect(feet.length).toBeGreaterThan(1000)
    // A foot is dated by the fight's own count, one for each played frame; the file's frame on the screen then is beside it.
    expect(feet[0]!.frame).toBe(CUE.ROUND2)
    expect(feet[0]!.file).toBe(CUE.ROUND2)
    expect(feet[feet.length - 1]!.file).toBe(CUE.ARMS - 1)
    expect(TROD.flat).toBeLessThanOrEqual(10)
    expect(TROD.near).toBeGreaterThanOrEqual(20)
  })

  it('has no plate and no piece over 10 px high within 20 px of a foot that is lower than its top, at any frame', () => {
    expect(plates.length).toBeGreaterThan(100)
    expect(pieces.length).toBeGreaterThan(100)
    const P = plates.map(({ w, born }) => ({ w, born, trod: plateTrod(w, born) }))
    const L = pieces.filter((l) => l.gone === undefined).map((l) => ({ l, trod: pieceTrod(l), rest: Math.ceil(l.born + l.air * 60) }))
    let under = 0, trodden = 0
    for (const p of P) if (p.trod < Infinity) trodden++
    for (const l of L) if (l.trod < Infinity) trodden++
    for (const ft of footfalls()) {
      for (const { w, born, trod } of P) {
        if (playedFrom(born) > ft.frame) continue
        const top = plateTop(w, standsAt(trod, ft.frame))
        if (top <= TROD.flat + 1e-6 || ft.high >= top) continue
        const run = w.long * Math.cos(w.tip)
        for (const k of [0, 0.5, 1]) if (Math.hypot(ft.x - (w.x - Math.cos(w.out) * run * k + PAGE.w / 2), ft.y - (PAGE.h / 2 - (w.y - Math.sin(w.out) * run * k))) - w.wide / 2 < TROD.near) { under++; break }
      }
      for (const { l, trod, rest } of L) {
        if (playedFrom(rest) > ft.frame) continue
        const top = pieceHigh(l) * pieceKeeps(l, standsAt(trod, ft.frame))
        if (top <= TROD.flat + 1e-6 || ft.high >= top) continue
        if (Math.hypot(ft.x - (l.x + PAGE.w / 2), ft.y - (PAGE.h / 2 - l.y)) - l.size / 2 < TROD.near) under++
      }
    }
    expect(under).toBe(0)
    // And the rule bites: he does tread on some of them.
    expect(trodden).toBeGreaterThan(0)
  })
})
