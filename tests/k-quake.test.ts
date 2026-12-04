import { describe, expect, it } from 'vitest'
import { QUAKE, clearAt, cracks, outline, pieceClear, pieces, piecesFilm, quakeNow, rifts, flung, flungAt, passAt, rockAt, rocks, sightOf, type QuakeNow } from '../src/boss/finish/quake'
import { finishState, type FinishInput } from '../src/boss/finish/acting'

const now = (o: Partial<QuakeNow>): QuakeNow => ({ k: 1, t: 2, beat: 9, fired: -1, aim: 0, x: 440, y: 650, echo: false, dim: 0, over: -1, ...o })
const input = (time: number, o: Partial<FinishInput> = {}): FinishInput => ({ time, arrow: { x: 440, y: 650 }, marks: { arms: 10, charge: 10.15, thrust: 12.25, fire: 12.85, end: 16.3 }, charge: 0.6, shot: 1, target: { x: 900, y: 650 }, ...o })

describe('the ground under the charge', () => {
  it('is the same every time it is made', () => {
    expect(cracks()).toEqual(cracks())
    expect(rocks()).toEqual(rocks())
  })

  it('cracks run out from under the feet and branch', () => {
    const all = cracks()
    expect(all.filter((s) => s.kind === 0 && Math.hypot(s.x0, s.y0) < 41).length).toBeGreaterThanOrEqual(QUAKE.rays)
    expect(all.length).toBeGreaterThan(QUAKE.rays * 8)
    for (const s of all) expect(Math.hypot(s.x1, s.y1)).toBeLessThan(QUAKE.reach[1] * 1.6)
  })

  it('lifts nothing at an empty charge and every fist and slab at a full one', () => {
    for (const r of rocks()) {
      expect(rockAt(r, now({ k: 0 })).lift).toBe(0)
      if (r.kind > 0) expect(rockAt(r, now({ k: 1 })).lift).toBe(1)
    }
  })

  it('lifts each rock further as the charge builds', () => {
    for (const r of rocks()) {
      let last = 0
      for (let k = 0; k <= 1.0001; k += 0.05) {
        const lift = rockAt(r, now({ k })).lift
        expect(lift).toBeGreaterThanOrEqual(last)
        last = lift
      }
    }
  })

  it('in the power-up nothing is up at its start; at its full height six pieces of the floor and fourteen stones are, all clear of the feet', () => {
    const list = [...pieces(), ...rocks().slice(QUAKE.slabs + QUAKE.fists, QUAKE.slabs + QUAKE.fists + QUAKE.echoRocks)]
    expect(list.length).toBe(QUAKE.echoAt.length + QUAKE.echoRocks)
    for (const r of list) {
      const start = rockAt(r, now({ echo: true, k: 0.12, beat: -1 }))
      expect(start.lift).toBe(0)
      expect(start.scale).toBe(0)
      const full = rockAt(r, now({ echo: true, k: 1, beat: -1 }))
      expect(full.lift).toBeGreaterThan(0.9)
      expect(full.scale).toBeGreaterThan(0.9)
      expect(Math.hypot(full.x, full.y) - (r.kind === 2 ? Math.max(r.size[0], r.size[1]) * 1.16 : 0)).toBeGreaterThanOrEqual(QUAKE.echoOut[0])
      expect(full.z).toBeGreaterThan(QUAKE.echoHigh[0] * 0.8)
      let last = 0
      for (let k = 0; k <= 1.0001; k += 0.05) {
        const lift = rockAt(r, now({ echo: true, k, beat: -1 })).lift
        expect(lift).toBeGreaterThanOrEqual(last)
        last = lift
      }
    }
  })

  it('the lumps of the floor are unlike each other: 4 to 7 corners, uneven sides, 35 to 95 film px across with two big ones, unlike heights with two over 100 px, a slow turn, the same every time, and no two of them touch', () => {
    const list = pieces()
    expect(pieces()).toEqual(list)
    const span = (r: (typeof list)[number], i: number): number => {
      const at = outline(i, r.corners!).map(([x, y]) => [x * r.size[0], y * r.size[1]] as const)
      let most = 0
      for (const a of at) for (const b of at) most = Math.max(most, Math.hypot(a[0] - b[0], a[1] - b[1]))
      return most * 1.6
    }
    const across = list.map(span)
    console.log('the pieces of the power-up, film px across', across.map((v) => v.toFixed(0)).join(' '), 'corners', list.map((r) => r.corners).join(' '))
    for (const [i, r] of list.entries()) {
      expect(outline(i, r.corners!)).toEqual(outline(i, r.corners!))
      expect(r.corners).toBeGreaterThanOrEqual(4)
      expect(r.corners).toBeLessThanOrEqual(7)
      expect(across[i]!).toBeGreaterThanOrEqual(35)
      expect(across[i]!).toBeLessThanOrEqual(95)
      const sides = outline(i, r.corners!).map(([x, y], k, all) => Math.hypot((all[(k + 1) % all.length]![0] - x) * r.size[0], (all[(k + 1) % all.length]![1] - y) * r.size[1]))
      expect(Math.max(...sides) / Math.min(...sides), `piece ${i}`).toBeGreaterThan(1.25)
    }
    expect(across.filter((v) => v >= 72).length).toBe(2)
    const high = list.map((r) => rockAt(r, now({ echo: true, k: 1, beat: -1 })).z)
    expect(Math.max(...high) / Math.min(...high)).toBeGreaterThan(2)
    expect(high.filter((z) => z >= 100).length).toBeGreaterThanOrEqual(2)
    for (const r of list) expect(Math.abs(rockAt(r, now({ echo: true, k: 1, beat: -1, t: 2 })).turn - rockAt(r, now({ echo: true, k: 1, beat: -1, t: 1 })).turn)).toBeCloseTo(QUAKE.echoTurn, 6)
    expect(new Set(list.map((r) => r.corners)).size).toBeGreaterThanOrEqual(4)
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const [p, q] = [list[i]!, list[j]!]
      expect(new Set([across[i]!.toFixed(0), across[j]!.toFixed(0)]).size, `pieces ${i} and ${j} alike`).toBe(2)
      expect(Math.hypot(Math.cos(p.a) * p.r - Math.cos(q.a) * q.r, Math.sin(p.a) * p.r - Math.sin(q.a) * q.r), `pieces ${i} and ${j}`).toBeGreaterThan((Math.max(p.size[0], p.size[1]) + Math.max(q.size[0], q.size[1])) * 1.16)
    }
  })

  it('a lump leaves and comes back with no jump: it and its hole grow from nothing as it starts up and close to nothing as it comes down', () => {
    for (const r of pieces()) {
      let last = 0
      for (let k = 0; k <= 1.0001; k += 0.005) {
        const at = rockAt(r, now({ echo: true, k, beat: -1 }))
        expect(at.scale - last, `k ${k.toFixed(3)}`).toBeLessThan(0.12)
        expect(at.scale).toBeGreaterThanOrEqual(last)
        if (at.lift === 0) expect(at.scale).toBe(0)
        last = at.scale
      }
      expect(rockAt(r, now({ echo: true, k: 1, beat: -1, drop: 1 })).scale).toBe(0)
    }
  })

  it('each hole has one or two short cracks that run from inside it toward the figure and end 9 to 18 px past its edge, the same every time', () => {
    for (const [i, r] of pieces().entries()) {
      const lines = rifts(i, r)
      expect(rifts(i, r)).toEqual(lines)
      expect(lines.length).toBeGreaterThanOrEqual(1)
      expect(lines.length).toBeLessThanOrEqual(2)
      for (const line of lines) {
        const [first, last] = [line.at[0]!, line.at[line.at.length - 1]!]
        const far = (p: readonly [number, number]): number => Math.hypot(Math.cos(r.a) * r.r + p[0], Math.sin(r.a) * r.r + p[1])
        expect(far(last)).toBeLessThan(far(first))
        expect(far(last)).toBeLessThan(r.r - 6)
        expect(Math.hypot(first[0], first[1])).toBeLessThan(Math.max(r.size[0], r.size[1]) * 1.16)
        expect(Math.hypot(last[0], last[1]) - Math.hypot(first[0], first[1]) / 0.6).toBeGreaterThan(7)
        expect(Math.hypot(last[0], last[1]) - Math.hypot(first[0], first[1]) / 0.6).toBeLessThan(19)
        expect(line.wide[line.wide.length - 1]).toBe(0)
      }
    }
  })

  it('all six pieces come up where the film powers up: the arrow at 697, 592 of the page and the boss at 960, 548, as drawn on frame 8800', () => {
    const film = now({ echo: true, k: 1, beat: -1, x: 697.3, y: 591.8, boss: { x: 960, y: 548 } })
    expect(pieces().filter((r) => pieceClear(r, film)).length).toBe(6)
  })

  it('where the film stands the figure up, its feet at 310, 481 by the left pillar and pane, the film has its own six places and all six are clear; none lies between the lens in the south and him, and none on the bowl round his feet', () => {
    const stand = now({ echo: true, k: 1, beat: -1, x: 309.7, y: 480.8, boss: { x: 960, y: 548 } })
    expect(QUAKE.echoFilm.length).toBe(QUAKE.echoAt.length)
    expect(piecesFilm().filter((r) => pieceClear(r, stand)).length).toBe(6)
    for (const [deg, far] of QUAKE.echoFilm) {
      expect(deg > 160 && deg < 300).toBe(false)
      expect(far).toBeGreaterThanOrEqual(110)
    }
    piecesFilm().forEach((r, i) => expect(r.size).toEqual(pieces()[i]!.size))
  })

  it('a piece comes up only where its hole may lie: whole on a slab, and not under the bar or its word, a pillar, a pane, the socket or the boss as far as his feet reach', () => {
    expect(clearAt(960, 620, 24)).toBe(true)
    expect(clearAt(960, 100, 24)).toBe(false)
    expect(clearAt(10, 620, 24)).toBe(false)
    expect(clearAt(577, 352, 24)).toBe(false)
    expect(clearAt(372, 540, 24)).toBe(false)
    expect(clearAt(960, 40, 24)).toBe(false)
    expect(clearAt(960, 940, 24)).toBe(false)
    expect(clearAt(960, 620, 24, { x: 1000, y: 560 })).toBe(false)
    expect(clearAt(790, 560, 24, { x: 1000, y: 560 })).toBe(false)
    expect(clearAt(700, 620, 24, { x: 1000, y: 560 })).toBe(true)
    const film = now({ echo: true, k: 1, beat: -1, x: 960, y: 640, boss: { x: 1500, y: 547 } })
    expect(pieces().some((r) => pieceClear(r, film))).toBe(true)
    const edge = now({ echo: true, k: 1, beat: -1, x: 60, y: 60, boss: { x: 982, y: 547 } })
    expect(pieces().some((r) => !pieceClear(r, edge))).toBe(true)
    for (const r of pieces()) expect(rockAt(r, edge).x).toBe(rockAt(r, film).x)
  })

  it('at the fire the rocks in the beam are gone, the rest land clear of the way to the button and stay', () => {
    let gone = 0
    for (const r of rocks()) {
      const a = rockAt(r, now({ fired: 4, t: 6 }))
      const b = rockAt(r, now({ fired: 9, t: 11 }))
      if (a.scale === 0) {
        gone++
        continue
      }
      expect(a.z).toBeCloseTo(r.size[2] * 0.8, 6)
      expect([b.x, b.y, b.z]).toEqual([a.x, a.y, a.z])
      expect(a.x > 24 && Math.abs(a.y) < QUAKE.way).toBe(false)
    }
    expect(gone).toBeGreaterThan(0)
  })

  it('a thrown stone is not drawn while it stands between the lens and the burning beam, and is drawn whole beside it, past its head or before the fire; the rule comes in after the first three frames of the fire and is whole by the seventh', () => {
    const eye = [0, 0, 300] as const
    const from = [0, 200, 50] as const
    expect(sightOf([100, 100, 175], eye, from, 0, 400, 8)).toBe(0)
    expect(sightOf([100, 92, 175], eye, from, 0, 400, 8)).toBe(0)
    expect(sightOf([100, 20, 175], eye, from, 0, 400, 8)).toBe(1)
    expect(sightOf([300, 100, 175], eye, from, 0, 400, 8)).toBe(1)
    expect(sightOf([-80, 100, 175], eye, from, 0, 400, 8)).toBe(1)
    expect(sightOf([100, 100, 175], eye, from, 0, 0, 8)).toBe(1)
    const mid = sightOf([100, 75, 175], eye, from, 0, 400, 8)
    expect(mid).toBeGreaterThan(0)
    expect(mid).toBeLessThan(1)
    expect(QUAKE.sight[0]).toBeGreaterThanOrEqual(24)
    expect(QUAKE.sightIn[0] * 60).toBeGreaterThanOrEqual(3)
    expect((QUAKE.sightIn[0] + QUAKE.sightIn[1]) * 60).toBeLessThanOrEqual(7)
  })

  it('the ground under the beam is blasted away: each stone lies in the floor until the head is over it, then is thrown up and out to its own side, lands and lies there; none past the boss', () => {
    const list = flung()
    expect(list).toEqual(flung())
    expect(list.length).toBe(QUAKE.blast.count)
    const hit = 300
    const hands = 113
    let flew = 0
    list.forEach((f, i) => {
      expect(Math.sign(f.side)).toBe(i % 2 === 0 ? 1 : -1)
      expect(Math.sign(f.out)).toBe(Math.sign(f.side))
      expect(flungAt(f, -1, hands, hit).scale).toBe(0)
      if (f.along - hands > hit - QUAKE.blast.short) {
        expect(flungAt(f, 1, hands, hit).scale).toBe(0)
        return
      }
      flew++
      const pass = passAt(f.along - hands - QUAKE.blast.lead, hit)
      expect(flungAt(f, pass - 0.001, hands, hit).scale).toBe(0)
      const up = flungAt(f, pass + 0.2, hands, hit)
      expect(up.scale).toBe(1)
      expect(up.z).toBeGreaterThan(30)
      expect(Math.abs(up.side)).toBeGreaterThan(Math.abs(f.side))
      const a = flungAt(f, pass + 3, hands, hit)
      const b = flungAt(f, pass + 6, hands, hit)
      expect(a).toEqual(b)
      expect(a.z).toBeCloseTo(f.size[2] * 0.6, 6)
      expect(Math.abs(a.side)).toBeGreaterThan(QUAKE.way)
    })
    expect(flew).toBeGreaterThanOrEqual(12)
    const first = list[0]!
    const last = list.filter((f) => f.along - hands <= hit - QUAKE.blast.short).pop()!
    expect(passAt(last.along - hands - QUAKE.blast.lead, hit)).toBeGreaterThan(passAt(first.along - hands - QUAKE.blast.lead, hit))
  })

  it('is quiet before the charge, on while it builds, and dims after the beam', () => {
    const at = (time: number, o: Partial<FinishInput> = {}): QuakeNow | null => { const i = input(time, o); return quakeNow(i, finishState(i)) }
    expect(at(10.05)).toBeNull()
    const building = at(11.5)!
    expect(building.k).toBe(0.6)
    expect(building.fired).toBe(-1)
    expect(building.beat).toBeCloseTo(1.35, 6)
    const after = at(18)!
    expect(after.k).toBe(1)
    expect(after.fired).toBeGreaterThan(5)
    expect(after.dim).toBeGreaterThan(0.4)
  })
})
