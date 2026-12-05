// The wreck on the count of 53 bars: the table, the function a thin cell calls, and the body it makes. The clock here is a stand-in with even beats; the real one is
// handed in by the cell.
import { createHash } from 'node:crypto'
import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { CUT, halfAt, landed, pillarCuts } from '../src/arena/wounds/cuts'
import { HOLES } from '../src/arena/wounds/plan'
import { CUE, cueEnd, setFilmFrame } from '../src/boss/film/cues'
import { GRID, exact } from '../src/scenes/fight/clock'
import { PART, parts, wreckRoomIs, wreckShape, wreckStateOn } from '../src/scenes/fight/kit/wreck'
import { BORDER, LEDGER } from '../src/scenes/fight/kit/wreck-ledger'
import { BURST_HITS, FLOOR_CLOCK, FLOOR_ERAS, GROUPS_END, HEAP_HITS, unpackState } from '../src/scenes/fight/kit/wreck-layer'
import type { WreckBody } from '../src/scenes/fight/kit/wreck-body'
import { makeCracks } from '../src/scenes/fight/kit/wreck-cracks'
import { eraOf, groupOf, type GroupOf } from '../src/scenes/fight/kit/wreck-groups'
import { BORDER53, BURST_HITS53, CHANGE_OVER53, CHASE53, CHASE_LATE53, CRACKS53, FLOOR53, GRIND_HITS53, GROUPS53, HEAP_HITS53, LEDGER53, MOMENTS53, PIN_AT_SLAM53, REST53, SETTLED53, THIRD_AT_BURST53, TOPS53, TOP_KNOCKED53 } from '../src/scenes/fight/kit/wreck-plan53'
import { DUST_GONE53, DUST_NEXT53, PART53, clockOf, placeOf, wreck53, type Clock53 } from '../src/scenes/fight/kit/wreck53'

await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())

// A stand-in clock: even beats of 28.575 frames at 60 frames a second, frame 0 on 5.1.
const BEAT = 28.575
const CLOCK: Clock53 = {
  fps: 60,
  exact(at: string): number {
    const m = /^(\d+)\.([1-4])(\+?)$/.exec(at)
    if (!m) throw new Error(`no such place: ${at}`)
    return ((Number(m[1]) - 5) * 4 + (Number(m[2]) - 1) + (m[3] ? 0.5 : 0)) * BEAT
  }
}
const kit = (): never => { const fake = new THREE.MeshPhysicalMaterial(); return { standing: fake, fallen: fake, broken: fake } as never }
const first = (f: number): number => Math.ceil(f)
const filled = (a: ArrayLike<number>, i: number): boolean => { for (const k of [0, 1, 2, 4, 5, 6, 8, 9, 10]) if (a[i * 16 + k] !== 0) return true; return false }
const manyOf = (root: THREE.Object3D, slab: number, child: number): THREE.InstancedMesh => root.getObjectByName(`wounds-slab-${slab}`)!.children[child] as THREE.InstancedMesh
// What the picture is made of: every thing that is drawn, with its place, its turn and the places of its pieces.
const all = (o: THREE.Object3D): string[] => {
  const out: string[] = []
  const walk = (g: THREE.Object3D, path: string): void => {
    if (!g.visible) return
    const m = g as THREE.InstancedMesh
    const life = ((g as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms?.uLife?.value as THREE.Vector3 | undefined
    out.push(`${path} ${g.type} ${g.position.toArray().map((v) => v.toFixed(4))} ${g.quaternion.toArray().map((v) => v.toFixed(5))} ${g.matrixAutoUpdate ? '' : Array.from(g.matrix.elements).map((v) => v.toFixed(3))} ${life ? life.x.toFixed(3) : ''} ${m.isInstancedMesh ? Array.from(m.instanceMatrix.array as Float32Array).reduce((t, v, k) => t + v * ((k % 7) + 1), 0).toFixed(1) : ''}`)
    g.children.forEach((c, k) => walk(c, `${path}/${k}`))
  }
  walk(o, '')
  return out
}

describe('the wreck on the count of 53 bars: the table', () => {
  const w = wreck53(CLOCK)
  it('reads a place with its frames after it and a moment by its name, and refuses anything else', () => {
    expect(placeOf('10.2+~1')).toEqual({ base: '10.2+', after: 1 })
    expect(placeOf('13.1~-3')).toEqual({ base: '13.1', after: -3 })
    expect(placeOf('@glass')).toEqual({ base: '@glass', after: 0 })
    expect(w.frameOf('13.1~-3')).toBe(CLOCK.exact('13.1') - 3)
    expect(w.frameOf('@glass')).toBe(CLOCK.exact('21.1') - 4)
    expect(wreck53(CLOCK, { glass: 1821 }).frameOf('@glass')).toBe(1821)
    expect(wreck53(CLOCK, { glass: null }).frameOf('@glass~2')).toBe(CLOCK.exact('21.1') - 2)
    for (const bad of ['13.5', '13', '@Glass', '13.1~', '13.1~x', '@nobody']) expect(() => w.frameOf(bad)).toThrow()
    expect(() => wreck53({ fps: 0, exact: CLOCK.exact })).toThrow()
  })
  it('names every pillar, pane and gun of the 55 bars once, each at its own place, and breaks them in the order written', () => {
    expect(LEDGER53.map((b) => b.id).sort()).toEqual(LEDGER.map((b) => b.id).sort())
    for (const b of LEDGER53) {
      const old = LEDGER.find((o) => o.id === b.id)!
      expect([b.thing, b.index, b.x, b.y, b.end]).toEqual([old.thing, old.index, old.x, old.y, old.end])
      // Only the left glass breaks a second time, on 41.4+.
      expect([b.id, b.again]).toEqual([b.id, b.id === 'pane.0' ? '41.4+' : undefined])
    }
    const frames = LEDGER53.map((b) => w.frameOf(b.at))
    frames.forEach((f, i) => { if (i) expect(f).toBeGreaterThanOrEqual(frames[i - 1]!) })
    expect(Object.keys(MOMENTS53)).toEqual(['glass'])
  })
  it('runs the floor on one clock that never goes back and ends on the old film\'s frame of the first fixed frame, on the border', () => {
    FLOOR53.forEach((r, i) => { if (i) { expect(w.frameOf(r[0])).toBeGreaterThan(w.frameOf(FLOOR53[i - 1]![0])); expect(r[1]).toBeGreaterThanOrEqual(FLOOR53[i - 1]![1]) } })
    expect(FLOOR53[0]![1]).toBe(FLOOR_CLOCK[0]![1])
    expect(FLOOR53[FLOOR53.length - 1]).toEqual([BORDER53, FLOOR_CLOCK[FLOOR_CLOCK.length - 1]![1]])
    expect(w.frameOf(CHANGE_OVER53)).toBeLessThan(w.frameOf(SETTLED53))
    expect(w.frameOf(SETTLED53)).toBeLessThan(w.frameOf(BORDER53))
    // The last beam's hits lie as the 55 bars have them, two bars earlier.
    const two = (at: string): string => `${Number(at.split('.')[0]) + 2}.${at.split('.')[1]}`
    expect(BURST_HITS53.map(two)).toEqual([...BURST_HITS])
    expect(HEAP_HITS53.map(two)).toEqual([...HEAP_HITS])
    expect(w.plan.bursts).toBe(BURST_HITS53)
    expect(w.plan.bursts.length).toBe(5)
    expect(HEAP_HITS53.length).toBe(3)
  })
  it('gives each group a clock that runs forward in the track and in the old film and shows nothing of the last beam', () => {
    expect(w.groups.map((g) => g.name)).toEqual(GROUPS53.map((g) => g.name))
    expect(new Set(w.groups.map((g) => g.name)).size).toBe(w.groups.length)
    for (const g of w.groups) {
      expect(g.clock.length).toBeGreaterThan(0)
      // Until its place it is shown on the frame before its first, and the old film has begun by then.
      expect(g.clock[0]![1] - 1).toBeGreaterThanOrEqual(CUE.STRAFE)
      g.clock.forEach((r, i) => {
        expect(r[1]).toBeLessThanOrEqual(GROUPS_END)
        if (i) { expect(w.frameOf(r[0])).toBeGreaterThan(w.frameOf(g.clock[i - 1]![0])); expect(r[1]).toBeGreaterThan(g.clock[i - 1]![1]) }
      })
      // Every group's clock is done before the floor's clock comes to the last beam.
      expect(w.frameOf(g.clock[g.clock.length - 1]![0])).toBeLessThanOrEqual(w.frameOf(BURST_HITS53[4]))
    }
    expect(clockOf({ name: 'x', eras: [], holes: [1], at: '11.3~2', from: 100, to: 130, over: 3, rest: 190 }, 0.5)).toEqual([['11.3~2', 100], ['11.3~5', 130], ['11.3~125', 190]])
    expect(clockOf({ name: 'x', eras: [], holes: [1], at: '@glass', from: 100, to: 100, over: 0, rest: null }, 1)).toEqual([['@glass~0', 100]])
    expect(() => clockOf({ name: 'x', eras: [], holes: [1], at: '11.3', from: 100, to: 130, over: 0, rest: 190 }, 1)).toThrow()
    expect(() => clockOf({ name: 'x', eras: [], holes: [1], at: '11.3', from: 100, to: 90, over: 1, rest: null }, 1)).toThrow()
  })
  it('leaves no wound of the old floor without a group: each old hole of an era is in one group, and a hole a group names is in that group', () => {
    const apart: GroupOf[] = w.groups.map((g, at) => ({ name: g.name, eras: g.eras, holes: g.holes, at }))
    const named = GROUPS53.flatMap((g) => g.holes)
    expect(new Set(named).size).toBe(named.length)
    expect(new Set(GROUPS53.flatMap((g) => g.eras)).size).toBe(GROUPS53.flatMap((g) => g.eras).length)
    for (const e of FLOOR_ERAS) expect(GROUPS53.filter((g) => g.eras.includes(e.name)).length).toBe(1)
    HOLES.forEach((o, n) => {
      if (eraOf(o.born) < 0) { expect(named.includes(n)).toBe(false); return }
      // No wound of an era comes in under a white: each old hole of an era is named by a group, on a place before the last beam.
      expect([n, named.includes(n)]).toEqual([n, true])
      const g = groupOf(apart, o.born, o.x, o.y)
      expect(g).toBeGreaterThanOrEqual(0)
      if (named.includes(n)) expect(GROUPS53[g]!.holes.includes(n)).toBe(true)
    })
  })
})

describe('the wreck on the count of 53 bars: the state', () => {
  const w = wreck53(CLOCK)
  it('shows nothing of a group before its place, opens its holes on the first frame from its place, and hands every group to the floor before the walk', () => {
    const ring = GROUPS53.findIndex((g) => g.name === 'ring')
    const born = (g: number): number => Math.min(...HOLES.filter((o, n) => (GROUPS53[g]!.holes.length ? GROUPS53[g]!.holes.includes(n) : GROUPS53[g]!.eras.some((e) => FLOOR_ERAS[eraOf(o.born)]?.name === e))).map((o) => o.born))
    // The ring of the second slam: both holes shut on the last frame before 17.1, open on the first frame from it.
    const on = first(CLOCK.exact('17.1'))
    for (let n = 0; n < on; n += 3) expect(w.stateOn(n).floors![ring]!).toBeLessThan(born(ring))
    expect(w.stateOn(on - 1).floors![ring]!).toBeLessThan(born(ring))
    expect(w.stateOn(on).floors![ring]!).toBeGreaterThanOrEqual(born(ring))
    // And it never goes back.
    let was = -Infinity
    for (let n = 0; n <= first(w.frameOf(BORDER53)) + 60; n++) { const f = w.stateOn(n).floors![ring]!; expect(f).toBeGreaterThanOrEqual(was); was = f }
    // Every group opens on a blow in the picture, before the change-over of the great blast; none waits for a white.
    for (const q of GROUPS53) expect([q.name, w.frameOf(q.at) < w.frameOf(CHANGE_OVER53)]).toEqual([q.name, true])
    // The swept beam's channel names no hole: nothing of it before 37.4+, its 96 frames at the old film's own rate from there, and the floor's from 42.1.
    { const g = GROUPS53.findIndex((q) => q.name === 'beam'), at = first(w.frameOf('37.4+')), end = first(w.frameOf('42.1'))
      for (let n = 0; n < at; n += 3) expect(w.stateOn(n).floors![g]!).toBeLessThan(CUE.SWEEP)
      expect(w.stateOn(at).floors![g]!).toBeGreaterThanOrEqual(CUE.SWEEP)
      expect(w.stateOn(at + 96).floors![g]! - w.stateOn(at).floors![g]!).toBeCloseTo(96, 6)
      expect(w.stateOn(at + 96).floors![g]!).toBeGreaterThanOrEqual(cueEnd('SWEEP'))
      expect(w.stateOn(end - 1).floors![g]!).toBeLessThan(w.stateOn(end - 1).floor)
      expect(w.stateOn(end).floors![g]).toBe(w.stateOn(end).floor) }
    // The attacks keep the old film's rate: the volley's first five a shot every twelve frames from the frame before 36.3 and its sixth thirteen frames after
    // the fifth, the small pits over 66 frames from three frames after 38.4, both in the old film's order. The barrage opens the old film's thirteen places from 31.1 in this fight's own order: eight on their old slots (a rocket every five
    // frames), and five each on a frame of its own.
    { const open = (name: string, n: number): number => { const g = GROUPS53.findIndex((q) => q.name === name); return GROUPS53[g]!.holes.filter((h) => HOLES[h]!.born <= w.stateOn(n).floors![g]!).length }
      const b = first(w.frameOf('31.1')), v = first(w.frameOf('36.3~-1')), s = first(w.frameOf('38.4~3'))
      expect([0, 4, 5, 9, 10, 24, 25, 30, 35, 40, 49, 50].map((k) => open('barrage', b + k))).toEqual([1, 1, 2, 2, 3, 3, 4, 5, 6, 7, 7, 8])
      // The frame each of the thirteen opens on, counted from 31.1, by its own group's clock: shut on the frame before, open from it.
      const opens = (h: number): number => { const g = GROUPS53.findIndex((q) => q.holes.includes(h)); let n = b - 5; while (w.stateOn(n).floors![g]! < HOLES[h]!.born) n++; return n - b }
      const thirteen = [33, 34, 35, 36, 44, 38, 39, 40, 41, 45, 43, 42, 37]
      expect(thirteen.map((h) => [Math.round(HOLES[h]!.x + 960), Math.round(540 - HOLES[h]!.y)])).toEqual([[1465, 563], [558, 477], [1782, 740], [408, 674], [82, 987], [77, 203], [1838, 237], [1318, 197], [1269, 716], [1121, 474], [1831, 82], [593, 228], [521, 211]])
      expect(thirteen.map(opens)).toEqual([0, 5, 10, 14, 20, 25, 30, 35, 40, 45, 50, 55, first(w.frameOf('31.3')) - b])
      // On this clock the first three stand on frames 2972, 2977 and 2982 of the scene, and the one beside him on 2986.
      expect([33, 34, 35, 36].map((h) => b + opens(h))).toEqual([2972, 2977, 2982, 2986])
      // In that order, no two on one frame, the last on 31.3; and the gun at the far corner is dead on the frame its hole opens.
      { const at = thirteen.map(opens); for (let k = 1; k < at.length; k++) expect(at[k]!).toBeGreaterThan(at[k - 1]!) }
      expect(first(w.frameOf(LEDGER53.find((q) => q.id === 'gun.2')!.at)) - b).toBe(opens(44))
      // Each of the thirteen is in one group, and all of them rest on the frame before the old machine's fall.
      for (const h of thirteen) { const of = GROUPS53.filter((q) => q.holes.includes(h)); expect(of.length).toBe(1); expect(of[0]!.rest).toBe(REST53); expect(of[0]!.from).toBe(of[0]!.holes.length > 1 ? 9018 : HOLES[h]!.born) }
      expect([0, 11, 12, 24, 36, 48, 59, 60, 61].map((k) => open('volley', v + k) + open('volley-last', v + k))).toEqual([1, 1, 2, 3, 4, 5, 5, 5, 6])
      // Each of the six craters by its own group's clock: shut on the frame before, open from it. On this clock those are frames 3600, 3612, 3624, 3636, 3648
      // and 3661 of the scene.
      { const six = [47, 48, 49, 50, 51, 52]
        expect(six.map((h) => [Math.round(HOLES[h]!.x + 960), Math.round(540 - HOLES[h]!.y)])).toEqual([[1316, 369], [1283, 771], [457, 701], [1115, 895], [1004, 258], [676, 269]])
        expect(six.map((h) => b + opens(h))).toEqual([3600, 3612, 3624, 3636, 3648, 3661])
        for (const h of six) { const of = GROUPS53.filter((q) => q.holes.includes(h)); expect(of.length).toBe(1); expect(of[0]!.rest).toBe(REST53); expect(of[0]!.from).toBe(of[0]!.holes.length > 1 ? 9458 : HOLES[h]!.born) } }
      expect([open('strafe', s - 1), open('strafe', s) > 0, open('strafe', s + 65) < 23, open('strafe', s + 66)]).toEqual([0, true, true, 23])
      // A clock that rests stands still from its rest until the floor's clock has come as far: the volley's on the frame before the old machine's fall.
      const vg = GROUPS53.findIndex((q) => q.name === 'volley')
      expect(w.stateOn(v + 98).floors![vg]!).toBeLessThan(REST53)
      expect(w.stateOn(v + 100).floors![vg]).toBe(REST53)
      for (const at of ['38.1', '40.1', '44.2']) expect([at, w.stateOn(first(w.frameOf(at))).floors![vg]]).toEqual([at, REST53])
      expect(REST53).toBe(CUE.FALL - 1)
      // No clock, the floor's or a group's, comes to the old fall's frame before this fight's fall on 46.1: what the old film takes off his way to the button on
      // that frame lies until then.
      const fall = first(w.frameOf('46.1'))
      for (let n = 0; n < fall; n++) { const s = w.stateOn(n); expect(s.floor).toBeLessThan(CUE.FALL); for (const f of s.floors!) expect(f).toBeLessThan(CUE.FALL) }
      expect(w.stateOn(fall).floor).toBeGreaterThanOrEqual(CUE.FALL)
      // The fall's two holes are the floor's own, of no group: (1196,427) open from the 53rd frame after 46.1 and (829,544) from the 57th, each shut on the frame
      // before. On this clock those are frames 4740 and 4744 of the scene.
      expect([53, 54].map((h) => [Math.round(HOLES[h]!.x + 960), Math.round(540 - HOLES[h]!.y)])).toEqual([[1196, 427], [829, 544]])
      for (const h of [53, 54]) expect([h, GROUPS53.some((q) => q.holes.includes(h))]).toEqual([h, false])
      const falls = (h: number): number => { let n = fall - 5; while (w.stateOn(n).floor < HOLES[h]!.born) n++; return n }
      expect([53, 54].map((h) => falls(h) - fall)).toEqual([53, 57])
      expect([53, 54].map(falls)).toEqual([4740, 4744]) }
    // From 46.1 the floor's clock has passed every group's rest: no group stands apart from there on.
    for (let n = first(w.frameOf('46.1')); n <= first(w.frameOf(BORDER53)) + 60; n += 3) { const s = w.stateOn(n); for (const f of s.floors!) expect(f).toBe(s.floor) }
    // Before 42.1 the floor's clock is where it was while the fall lay on 48.4: on every frame from 28.4 the straight line from 8860 on 28.4 toward 9558 on 48.4.
    { const from = w.frameOf('28.4'), to = w.frameOf('48.4')
      for (let n = first(from); n < first(w.frameOf('42.1')); n++) expect(w.stateOn(n).floor).toBeCloseTo(8860 + ((9558 - 8860) * (n - from)) / (to - from), 6) }
    // Every group that names its holes: shut on the last frame before its place, its first hole open on the first frame from it, and no going back. One that plays
    // until a place is the floor's from that place.
    GROUPS53.forEach((q, g) => {
      if (!q.holes.length) return
      const at = first(w.frameOf(q.at)), open = Math.min(...q.holes.map((h) => HOLES[h]!.born))
      expect([q.name, w.stateOn(at - 1).floors![g]! < open]).toEqual([q.name, true])
      expect([q.name, w.stateOn(at + q.over).floors![g]! >= open]).toEqual([q.name, true])
      let back = -Infinity
      for (let n = at - 30; n <= at + 700; n++) { const f = w.stateOn(n).floors![g]!; expect(f).toBeGreaterThanOrEqual(back); back = f }
      if (q.until !== undefined) {
        const end = first(w.frameOf(q.until)), s = w.stateOn(end)
        expect([q.name, s.floors![g]]).toEqual([q.name, s.floor])
        // On the frame before it, it has played at the old film's own rate from its place (the stand-in clock is at the old film's 60 frames a second).
        expect(w.stateOn(end - 1).floors![g]! - q.to).toBeCloseTo(end - 1 - w.frameOf(q.at) - q.over, 0)
        // It has played long enough for its stones to lie and its dust to be gone (1.6 seconds).
        expect((end - at) / CLOCK.fps).toBeGreaterThanOrEqual(1.6)
      }
    })
    // The row of seven pits opens in three rows on the three frames before 37.4+, from the page's left edge inward: the four outer pits, then one, then two.
    // On this clock those are frames 3755, 3756 and 3757 of the scene. No pit of the row is open before the first of them.
    { const at = first(w.frameOf('37.4+')), row = [32, 31, 30, 29, 28, 26, 25]
      const place = (h: number): number[] => [Math.round(HOLES[h]!.x + 960), Math.round(540 - HOLES[h]!.y)]
      const open = (n: number): number[] => { const s = w.stateOn(n); return row.filter((h) => HOLES[h]!.born <= s.floors![GROUPS53.findIndex((q) => q.holes.includes(h))]!) }
      expect(at - 3).toBe(3755)
      for (let n = 0; n < at - 3; n++) expect(open(n)).toEqual([])
      expect(open(at - 3).map(place).sort((x, y) => x[0]! - y[0]!)).toEqual([[54, 656], [107, 624], [160, 592], [213, 560]])
      expect(open(at - 2).map(place).sort((x, y) => x[0]! - y[0]!)).toEqual([[54, 656], [107, 624], [160, 592], [213, 560], [266, 527]])
      expect(open(at - 1).map(place).sort((x, y) => x[0]! - y[0]!)).toEqual([[54, 656], [107, 624], [160, 592], [213, 560], [266, 527], [319, 495], [392, 451]])
      for (let n = at; n <= first(w.frameOf(BORDER53)); n += 5) expect(open(n).length).toBe(7) }
    // From the place the wreck is settled every group is the floor's, to the last number.
    for (let n = first(w.frameOf(SETTLED53)); n <= first(w.frameOf(BORDER53)) + 400; n += 2) { const s = w.stateOn(n); for (const f of s.floors!) expect(f).toBe(s.floor) }
  })
  it('breaks each thing of the room on its own hit, the left glass on the moment handed in, and the left glass alone a second time, on 41.4+', () => {
    for (const b of LEDGER53) {
      if (b.thing === 'gun') continue
      const on = first(w.frameOf(b.at)), before = w.stateOn(on - 1), after = w.stateOn(on)
      const age = (s: ReturnType<typeof w.stateOn>): unknown => (b.thing === 'pillar' ? s.pillars[b.index] : s.panes[b.index]!.first)
      expect(age(before)).toBe(null)
      expect(age(after)).not.toBe(null)
      if (b.thing === 'pane') expect(after.panes[b.index]!.again).toBe(null)
    }
    const handed = wreck53(CLOCK, { glass: CLOCK.exact('21.1') - 6 }), on = first(CLOCK.exact('21.1') - 6)
    expect(handed.stateOn(on - 1).panes[0]!.first).toBe(null)
    expect(handed.stateOn(on).panes[0]!.first).not.toBe(null)
    expect(w.stateOn(on).panes[0]!.first).toBe(null)
    // The left glass a second time on 41.4+ (frame 4215 of the scene on this clock): not on any frame before it, on every frame from it to the change-over.
    // The right glass never a second time.
    const again = first(w.frameOf('41.4+')), over = first(w.frameOf(CHANGE_OVER53))
    expect(again).toBe(4215)
    for (let n = 0; n < over; n++) {
      const p = w.stateOn(n).panes
      expect([n, p[0]!.again !== null]).toEqual([n, n >= again])
      expect([n, p[1]!.again]).toEqual([n, null])
    }
    expect(w.stateOn(again).panes[0]!.again).toBeCloseTo((again - w.frameOf('41.4+')) / CLOCK.fps, 9)
  })
  it('keeps the 23 small pits shut and the right glass whole on every frame of bars 21 to 28, with the left glass burst there', () => {
    // Bars 21 to 28 are frames 1829 to 2742 of the scene on this clock.
    expect([first(w.frameOf('21.1')), first(w.frameOf('29.1')) > 2742]).toEqual([1829, true])
    const g = GROUPS53.findIndex((q) => q.name === 'strafe'), pits = GROUPS53[g]!.holes
    expect(pits.length).toBe(23)
    expect(pits.map((h) => FLOOR_ERAS[eraOf(HOLES[h]!.born)]?.name)).toEqual(pits.map(() => 'pits'))
    for (let n = 1829; n <= 2742; n++) {
      const s = w.stateOn(n)
      expect([n, pits.filter((h) => HOLES[h]!.born <= s.floors![g]!).length]).toEqual([n, 0])
      expect([n, s.panes[1]!.first, s.panes[1]!.again]).toEqual([n, null, null])
      expect([n, s.panes[0]!.first !== null, s.panes[0]!.again]).toEqual([n, true, null])
    }
    // The first pit opens three frames after 38.4, the right glass breaks on 34.4: both after bar 28.
    expect(first(w.frameOf('38.4~3'))).toBeGreaterThan(2742)
    expect(first(w.frameOf(LEDGER53.find((q) => q.id === 'pane.1')!.at))).toBeGreaterThan(2742)
  })
  it('lights each set of cracks on its first hit and has it dark again from the place it dies', () => {
    CRACKS53.forEach((c, i) => {
      const on = first(w.frameOf(c.hits[0]!)), off = first(w.frameOf(c.dies))
      expect(off).toBeGreaterThan(on + 6)
      expect(w.stateOn(on - 1).cracks[i]).toEqual({ reach: 0, glow: 0 })
      expect(w.stateOn(on + 3).cracks[i]!.glow).toBeGreaterThan(0)
      expect(w.stateOn(on + 3).cracks[i]!.reach).toBeGreaterThan(0)
      expect(w.stateOn(off).cracks[i]).toEqual({ reach: 0, glow: 0 })
      for (let n = off; n <= first(w.frameOf(BORDER53)) + 60; n += 11) expect(w.stateOn(n).cracks[i]).toEqual({ reach: 0, glow: 0 })
    })
    expect(new Set(CRACKS53.map((c) => c.id)).size).toBe(CRACKS53.length)
  })
  it('lays the light that dies clear of every hole that is open while it is lit, and leaves a set with no rounds as it was', () => {
    expect(w.cracks.map((c) => c.id)).toEqual(CRACKS53.map((c) => c.id))
    const rounds = (id: string): number[][] => w.cracks.find((c) => c.id === id)!.keepOff!.map((o) => [Math.round(o[0]), Math.round(o[1])])
    const long = (c: Parameters<typeof makeCracks>[0]): number => { const m = makeCracks(c); try { return m.lines.reduce((t, l) => t + l.points.reduce((d, p, i) => (i ? d + Math.hypot(p[0] - l.points[i - 1]![0], p[1] - l.points[i - 1]![1]) : 0), 0), 0) } finally { m.dispose() } }
    // Round one before 17.1: no hole is open. Bars 29 and 30: the two holes of the second slam's ring, and nothing that opens later.
    for (const id of ['slam-one', 'rocket-one', 'rocket-three', 'beam-run-near', 'beam-run-far']) expect([id, rounds(id)]).toEqual([id, []])
    for (const id of ['power-up', 'skid-29', 'skid-30']) expect([id, rounds(id)]).toEqual([id, [[773, 460], [892, 353]]])
    // The slam of 32.4+: the ring and the barrage's thirteen, the crater (558,477) among them.
    expect(rounds('pin').length).toBe(15)
    expect(rounds('pin').some((o) => o[0] === 558 && o[1] === 477)).toBe(true)
    // The ring of 36.1: every point of its light lies 250 to 420 out from its middle, and some of it is laid.
    {
      const c = w.cracks.find((x) => x.id === 'ring-36')!, m = makeCracks(c)
      try {
        expect(m.lines.length).toBeGreaterThan(5)
        for (const l of m.lines) for (const p of l.points) { const d = Math.hypot(p[0] - c.at[0], p[1] - c.at[1]); expect(d).toBeGreaterThan(249); expect(d).toBeLessThanOrEqual(420) }
      } finally { m.dispose() }
    }
    // The set of 48.1+: every hole of the fight, the fall's two among them.
    expect(rounds('stamp').length).toBe(HOLES.length)
    for (const c of w.cracks) {
      const m = makeCracks(c)
      try {
        const own = c.keepOff!.findIndex((o) => Math.hypot(c.at[0] - o[0], c.at[1] - o[1]) < o[2])
        for (const l of m.lines) for (const p of l.points) c.keepOff!.forEach((o, k) => { if (k !== own) expect(Math.hypot(p[0] - o[0], p[1] - o[1])).toBeGreaterThanOrEqual(o[2]) })
        // Each set still has light: more than half of its length on a floor with no hole.
        expect([c.id, long(c) > 0.5 * long({ ...c, keepOff: [] })]).toEqual([c.id, true])
      } finally { m.dispose() }
    }
    // A set with no rounds, or none named, is laid as it always was.
    for (const c of CRACKS53) {
      const a = makeCracks(c), b = makeCracks({ ...c, keepOff: [] })
      try { expect(b.lines).toEqual(a.lines) } finally { a.dispose(); b.dispose() }
    }
    expect(long(w.cracks.find((c) => c.id === 'skid-29')!)).toBeLessThan(long(CRACKS53.find((c) => c.id === 'skid-29')!))
  })
  it('moves the start of the slam\'s light only where its switch is on: the same frames, the same numbers in the shape, every other set as it was', () => {
    const off = wreck53(CLOCK, {}, { pin: 'old' }), on = wreck53(CLOCK, {}, { pin: 'slam' })
    // Off, or not named: the sets are the table's, to the last number.
    expect(off.cracks).toEqual(w.cracks)
    expect(w.cracks.find((c) => c.id === 'pin')!.at).toEqual([444, 561])
    // On: the one set starts from the other place, and nothing else of it or of any other set is changed.
    expect(PIN_AT_SLAM53).toEqual([470, 527])
    expect(on.cracks.map((c) => c.id)).toEqual(w.cracks.map((c) => c.id))
    on.cracks.forEach((c, i) => {
      const was = w.cracks[i]!
      if (c.id !== 'pin') { expect(c).toEqual(was); return }
      expect(c.at).toEqual(PIN_AT_SLAM53)
      expect({ ...c, at: was.at }).toEqual(was)
      // The same holes are open while it is lit, and its lines lie clear of each; every main line leaves the round of its rim about the new start.
      const m = makeCracks(c), free = makeCracks({ ...c, keepOff: [] })
      try {
        const own = c.keepOff!.findIndex((o) => Math.hypot(c.at[0] - o[0], c.at[1] - o[1]) < o[2])
        expect(own).toBe(-1)
        for (const l of m.lines) for (const p of l.points) for (const o of c.keepOff!) expect(Math.hypot(p[0] - o[0], p[1] - o[1])).toBeGreaterThanOrEqual(o[2])
        const mains = m.lines.filter((l) => l.from === c.rim)
        expect(mains.length).toBeGreaterThan(3)
        for (const l of mains) expect(Math.hypot(l.points[0]![0] - 470, l.points[0]![1] - 527)).toBeCloseTo(c.rim, 6)
        // None of its light is left where the table's start lays it: no line of the two starts on the same point.
        const old = makeCracks(was)
        try { for (const l of m.lines) expect(old.lines.some((q) => q.points[0]![0] === l.points[0]![0] && q.points[0]![1] === l.points[0]![1])).toBe(false) } finally { old.dispose() }
        const sum = (x: typeof m): number => x.lines.reduce((t, l) => t + l.points.reduce((d, p, k) => (k ? d + Math.hypot(p[0] - l.points[k - 1]![0], p[1] - l.points[k - 1]![1]) : 0), 0), 0)
        expect(sum(m)).toBeGreaterThan(0.5 * sum(free))
      } finally { m.dispose(); free.dispose() }
    })
    // The frames it is lit on and how bright it is are the table's: the state and the shape's numbers are the same on every frame looked at.
    const lit = first(w.frameOf('32.4+')), dark = first(w.frameOf('33.2+'))
    for (const n of [0, lit - 1, lit, lit + 1, lit + 7, dark - 1, dark, first(w.frameOf(SETTLED53)), first(w.frameOf(BORDER53)) + 30]) {
      expect(on.stateOn(n)).toEqual(w.stateOn(n))
      expect(on.shape(n).v).toEqual(w.shape(n).v)
    }
    for (let n = lit - 20; n <= dark + 20; n++) expect(on.stateOn(n).cracks).toEqual(w.stateOn(n).cracks)
    // It stands beside the other switches and wants none of them.
    expect(wreck53(CLOCK, {}, { smoke: 'runs', dust: 'falls', glassDust: 'bursts', pin: 'slam' }).cracks).toEqual(on.cracks)
  })

  it('lets the first slam\'s light leap six times only where its switch is on: longer on every frame for 42 frames, its lines where they were, no other number changed', () => {
    const off = wreck53(CLOCK, {}, { grind: 'old' }), on = wreck53(CLOCK, {}, { grind: 'spreads' })
    // Off, or not named: the table itself, and the sets to the last number.
    expect(w.plan.cracks).toBe(CRACKS53)
    expect(off.plan.cracks).toBe(CRACKS53)
    expect(off.cracks).toEqual(w.cracks)
    const i = CRACKS53.findIndex((c) => c.id === 'slam-one'), row = CRACKS53[i]!
    expect(row.hits).toEqual(['10.2+~1'])
    // On: six leaps, the first the table's own, seven frames apart, the last with time left to die in.
    expect(GRIND_HITS53.length).toBe(6)
    expect(GRIND_HITS53[0]).toBe(row.hits[0])
    const hits = GRIND_HITS53.map((h) => on.frameOf(h)), dies = on.frameOf(row.dies), leap = row.race * CLOCK.fps
    hits.forEach((f, k) => { if (k) expect(f - hits[k - 1]!).toBeCloseTo(7, 9) })
    expect(leap).toBeLessThan(7)
    expect(dies - (hits[5]! + leap)).toBeGreaterThan(40)
    // Only the hits of the one set are other than the table's; its lines lie where they lay.
    expect(on.cracks.map((c) => c.id)).toEqual(w.cracks.map((c) => c.id))
    on.cracks.forEach((c, k) => {
      const was = w.cracks[k]!
      if (k !== i) { expect(c).toEqual(was); return }
      expect(c.hits).toEqual(GRIND_HITS53)
      expect({ ...c, hits: was.hits }).toEqual(was)
      const m = makeCracks(c), old = makeCracks(was)
      try { expect(m.lines).toEqual(old.lines); expect(m.longest).toBe(old.longest) } finally { m.dispose(); old.dispose() }
    })
    const lit = first(hits[0]!), whole = first(hits[5]! + leap), dark = first(dies)
    expect(whole - lit).toBe(41)
    const but = (s: ReturnType<typeof w.stateOn>): unknown => ({ ...s, cracks: s.cracks.filter((_, k) => k !== i) })
    for (let n = lit - 30; n <= dark + 30; n++) {
      const a = on.stateOn(n), b = w.stateOn(n), mine = a.cracks[i]!, was = b.cracks[i]!
      // Every other number of the state is the table's on every frame, and so is every number of the shape but this set's two.
      expect(but(a)).toEqual(but(b))
      const va = on.shape(n).v!, vb = w.shape(n).v!
      expect(va.length).toBe(vb.length)
      expect(va.filter((x, k) => x !== vb[k]).length).toBeLessThanOrEqual(2)
      // Dark on the same frames as the table's set.
      if (n < lit || n >= dark) { expect(mine).toEqual(was); expect(va).toEqual(vb); continue }
      expect(mine.glow).toBeGreaterThan(0)
      if (n <= whole) {
        // It is longer on every frame than on the frame before, never longer than the table's set is there, and bright while it runs.
        expect(mine.reach).toBeGreaterThan(on.stateOn(n - 1).cracks[i]!.reach)
        expect(mine.reach).toBeLessThanOrEqual(was.reach)
        expect(mine.glow).toBeGreaterThanOrEqual(0.6 * (n <= first(hits[5]!) - 1 ? 1 : 0.9))
      } else {
        // From its whole length it only dies, and it is never dimmer than the table's set, which has been dying since its one leap.
        expect(mine.reach).toBe(1)
        expect(mine.glow).toBeLessThan(on.stateOn(n - 1).cracks[i]!.glow)
        expect(mine.glow).toBeGreaterThan(was.glow)
      }
    }
    // After each leap it has run that many sixths of its length.
    hits.forEach((f, k) => expect(on.stateOn(first(f + leap)).cracks[i]!.reach).toBeCloseTo((k + 1) / 6, 9))
    expect(on.stateOn(whole - 1).cracks[i]!.reach).toBeLessThan(1)
    expect(on.stateOn(dark - 1).cracks[i]!.glow).toBeLessThan(0.05)
    expect(on.stateOn(dark).cracks[i]).toEqual({ reach: 0, glow: 0 })
  })

  it('moves the start of the third rocket\'s light only where its switch is on: the same frames, the same numbers in the shape, every other set as it was', () => {
    const off = wreck53(CLOCK, {}, { third: 'old' }), on = wreck53(CLOCK, {}, { third: 'burst' })
    expect(off.cracks).toEqual(w.cracks)
    expect(on.plan.cracks).toBe(CRACKS53)
    expect(w.cracks.find((c) => c.id === 'rocket-three')!.at).toEqual([715, 399])
    expect(THIRD_AT_BURST53).toEqual([788, 510])
    expect(on.cracks.map((c) => c.id)).toEqual(w.cracks.map((c) => c.id))
    on.cracks.forEach((c, k) => {
      const was = w.cracks[k]!
      if (c.id !== 'rocket-three') { expect(c).toEqual(was); return }
      expect(c.at).toEqual(THIRD_AT_BURST53)
      expect({ ...c, at: was.at, keepOff: was.keepOff }).toEqual(was)
      // Its lines lie clear of every hole open while it is lit, every main line leaves the round of its rim about the new start, and none starts where one did.
      const m = makeCracks(c), free = makeCracks({ ...c, keepOff: [] }), old = makeCracks(was)
      try {
        expect(c.keepOff!.findIndex((o) => Math.hypot(c.at[0] - o[0], c.at[1] - o[1]) < o[2])).toBe(-1)
        for (const l of m.lines) for (const p of l.points) for (const o of c.keepOff!) expect(Math.hypot(p[0] - o[0], p[1] - o[1])).toBeGreaterThanOrEqual(o[2])
        const mains = m.lines.filter((l) => l.from === c.rim)
        expect(mains.length).toBeGreaterThan(3)
        for (const l of mains) expect(Math.hypot(l.points[0]![0] - 788, l.points[0]![1] - 510)).toBeCloseTo(c.rim, 6)
        for (const l of m.lines) expect(old.lines.some((q) => q.points[0]![0] === l.points[0]![0] && q.points[0]![1] === l.points[0]![1])).toBe(false)
        const sum = (x: typeof m): number => x.lines.reduce((t, l) => t + l.points.reduce((d, p, j) => (j ? d + Math.hypot(p[0] - l.points[j - 1]![0], p[1] - l.points[j - 1]![1]) : 0), 0), 0)
        expect(sum(m)).toBeGreaterThan(0.5 * sum(free))
      } finally { m.dispose(); free.dispose(); old.dispose() }
    })
    // The frames it is lit on and how bright it is are the table's.
    const lit = first(w.frameOf('11.4')), dark = first(w.frameOf('12.4'))
    for (let n = lit - 20; n <= dark + 20; n++) { expect(on.stateOn(n)).toEqual(w.stateOn(n)); expect(on.shape(n).v).toEqual(w.shape(n).v) }
    // The three switches of the light stand side by side: each changes its own set and leaves the others' sets as they were.
    const three = wreck53(CLOCK, {}, { pin: 'slam', grind: 'spreads', third: 'burst' })
    const pin = wreck53(CLOCK, {}, { pin: 'slam' }), grind = wreck53(CLOCK, {}, { grind: 'spreads' })
    three.cracks.forEach((c, k) => expect(c).toEqual(c.id === 'pin' ? pin.cracks[k] : c.id === 'slam-one' ? grind.cracks[k] : c.id === 'rocket-three' ? on.cracks[k] : w.cracks[k]))
    expect(three.stateOn(first(w.frameOf('10.3'))).cracks).toEqual(grind.stateOn(first(w.frameOf('10.3'))).cracks)
  })
  it('puts one shape on the list for a frame, the same for the same frame, and it carries the state whole', () => {
    for (let n = 0; n <= first(w.frameOf(BORDER53)) + 400; n += 5) {
      const s = w.shape(n)
      expect([s.id, s.part, s.kind, s.x, s.y, s.w, s.h]).toEqual([PART53, PART53, 'anchor', 0, 0, 1920, 1080])
      expect(s.v![0]).toBe(n >= w.frameOf(SETTLED53) ? 1 : 0)
      expect(unpackState(s.v!.slice(1), CRACKS53.length)).toEqual(w.stateOn(n))
      expect(w.shape(n)).toEqual(s)
    }
  })
  it('is at the walk what the 55 bars are at the walk, and is no part of the 55 bars', () => {
    const border = first(w.frameOf(BORDER53)), old = Math.ceil(exact(BORDER))
    for (const k of [0, 1, 30, 200, 329]) {
      const mine = w.stateOn(border + k), theirs = wreckStateOn(old + k)
      expect(mine.pillars).toEqual(theirs.pillars)
      expect(mine.panes).toEqual(theirs.panes)
      for (const c of mine.cracks) expect(c).toEqual({ reach: 0, glow: 0 })
      for (const c of theirs.cracks) expect(c).toEqual({ reach: 0, glow: 0 })
      expect(mine.toBorder).toBeLessThanOrEqual(0)
      for (const f of mine.floors!) expect(f).toBe(mine.floor)
    }
    expect(w.stateOn(Math.round(w.frameOf(BORDER53) * 1000) / 1000).floor).toBe(FLOOR_CLOCK[FLOOR_CLOCK.length - 1]![1])
    expect(Object.keys(parts)).toEqual([PART])
    expect(PART53).not.toBe(PART)
    expect(wreckShape(0).part).toBe(PART)
    expect(Object.keys(w.parts)).toEqual([PART53])
    expect(GRID.fps).toBe(CLOCK.fps)
  })
})

describe('the wreck on the count of 53 bars: the body', () => {
  // The 55 bars' own part on its own border and after it, made once and kept by its pictures: what the wreck of the 53 bars is held against from the walk on.
  // (One wreck is made in each test.)
  const WALK = [0, 1, 45, 329], walk55 = new Map<number, string[]>()
  it('has the 55 bars\' own part to hold the walk against: made and posed on its own border', () => {
    const theirs = parts[PART]!, slabs = Array.from({ length: 9 }, () => new THREE.Matrix4())
    wreckRoomIs(() => ({ kit: kit(), slabs }))
    let b: THREE.Object3D | null = null
    try {
      b = theirs.make(wreckShape(0), {} as never)
      const old = Math.ceil(exact(BORDER))
      for (const k of WALK) { theirs.pose!(b, wreckShape(old + k), {} as never); walk55.set(k, all(b)) }
      for (const k of WALK) expect(walk55.get(k)!.length).toBeGreaterThan(0)
    } finally { wreckRoomIs(null); setFilmFrame(null); if (b) theirs.drop?.(b) }
  })
  it('is made and posed through the fight by the part a thin cell draws, and from the walk on is the picture the 55 bars have there', { timeout: 60000 }, () => {
    expect(walk55.size).toBe(WALK.length)
    const w = wreck53(CLOCK), mine = w.parts[PART53]!
    const slabs = Array.from({ length: 9 }, () => new THREE.Matrix4())
    wreckRoomIs(() => ({ kit: kit(), slabs }))
    let a: THREE.Object3D | null = null
    try {
      a = mine.make(w.shape(0), {} as never)
      expect(mine.key(w.shape(0), {} as never)).toBe(PART53)
      // Through the fight, by the pieces each group's own body shows (lifted plates, stones, glass): nothing of the ring before 17.1 and some of it after; from
      // 46.1, where the floor's clock has passed every group's rest, no group stands apart and the one body draws everything.
      const g = (a.userData.wreck as WreckBody).groups!
      const ring = GROUPS53.findIndex((q) => q.name === 'ring')
      expect(g.bodies.map((q) => q.name)).toEqual(GROUPS53.map((q) => q.name))
      const shown = (n: number): number => { let k = 0; g.whose.forEach((x) => { const m = manyOf(g.bodies[n]!.object, x.slab, x.child).instanceMatrix.array; for (let i = 0; i < x.of.length; i++) if (x.of[i] === n && filled(m, i)) k++ }); return k }
      for (const at of ['9.1', '10.2+~1', '11.2', '11.4', '12.2', '13.1', '14.4', '17.1~-1']) {
        mine.pose!(a, w.shape(first(w.frameOf(at))), {} as never)
        expect(g.apart).toBe(true)
        expect([at, shown(ring)]).toEqual([at, 0])
      }
      for (const at of ['17.1~40', '21.1', '27.4', '30.1', '37.3', '42.1', '45.4']) {
        mine.pose!(a, w.shape(first(w.frameOf(at))), {} as never)
        expect([at, g.apart]).toEqual([at, true])
        expect(shown(ring)).toBeGreaterThan(0)
      }
      for (const at of ['46.1', '46.3', '48.4', '49.3', '50.1', '51.2', '52.1', '52.4']) {
        mine.pose!(a, w.shape(first(w.frameOf(at))), {} as never)
        expect([at, g.apart]).toEqual([at, false])
        for (const q of g.bodies) expect(q.object.visible).toBe(false)
      }
      // From the walk on: the same picture, thing for thing, as the 55 bars' own part on its own border.
      const border = first(w.frameOf(BORDER53))
      for (const k of WALK) {
        mine.pose!(a, w.shape(border + k), {} as never)
        expect(all(a)).toEqual(walk55.get(k))
      }
    } finally { wreckRoomIs(null); setFilmFrame(null); if (a) mine.drop?.(a) }
  })
  it('brings the top of pillar 0 down within the table\'s 25 frames, the old fall played faster, and every other top in the old film\'s own time', () => {
    expect(TOPS53).toEqual({ 0: 25 })
    const w = wreck53(CLOCK), mine = w.parts[PART53]!
    const slabs = Array.from({ length: 9 }, () => new THREE.Matrix4())
    wreckRoomIs(() => ({ kit: kit(), slabs }))
    let a: THREE.Object3D | null = null
    try {
      a = mine.make(w.shape(0), {} as never)
      const body = a.userData.wreck as WreckBody
      const cuts = pillarCuts()
      expect(cuts.map((c) => c.index).sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
      for (const c of cuts) {
        // The body's own stump of this pillar and, placed next after it, its top.
        const list = body.object.getObjectByName(`wounds-slab-${c.slab}`)!.children
        const at = list.findIndex((o) => o.children.length === 2 && o.position.x === c.x && o.position.y === c.y)
        expect(at).toBeGreaterThanOrEqual(0)
        const top = list[at + 1]!
        expect(top.children.length).toBe(3)
        const hit = w.frameOf(LEDGER53.find((b) => b.thing === 'pillar' && b.index === c.index)!.at)
        // The old film's frames from the break to the top's first touch, and ours.
        const old = (c.slide + CUT.fall) * CLOCK.fps, touch = TOPS53[c.index] ?? old
        expect(old).toBeCloseTo(c.how === 'cut' ? 55.2 : 38.4, 6)
        const placed = (n: number): [number, number, number] => { mine.pose!(a!, w.shape(n), {} as never); return [top.position.x, top.position.y, top.position.z] }
        const near = (got: readonly number[], want: { x: number; y: number; z: number }): void => { expect(got[0]).toBeCloseTo(want.x, 6); expect(got[1]).toBeCloseTo(want.y, 6); expect(got[2]).toBeCloseTo(want.z, 6) }
        // Frame by frame it is where the old fall has it, that many times further on; and from the frame it lies, where the old film lays it.
        for (const k of [0, 1, 2, 5, 9, 14, 20, 24, 25, 26, 30, 40, 56, 70]) {
          const n = first(hit) + k, age = (n - hit) / CLOCK.fps
          near(placed(n), halfAt(c, Math.min((age * old) / touch, landed(c))))
        }
        if (c.index !== 0) continue
        // Pillar 0: it has left its place on the first frame after the hit, it gathers speed on its way down, and it has touched within 25 frames of the hit.
        const rest = halfAt(c, c.slide + CUT.fall), lies = halfAt(c, landed(c)), from = halfAt(c, 0)
        const way = [0, 1, 2, 3].map((k) => placed(first(hit) + 1 + k * 6))
        const far = (p: readonly number[], q: readonly number[]): number => Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!, p[2]! - q[2]!)
        expect(far(way[0]!, [from.x, from.y, from.z])).toBeGreaterThan(0)
        expect(far(way[1]!, way[0]!)).toBeLessThan(far(way[2]!, way[1]!))
        expect(far(way[2]!, way[1]!)).toBeLessThan(far(way[3]!, way[2]!))
        expect(placed(Math.floor(hit + 25) - 1)[2]).toBeGreaterThan(rest.z)
        near(placed(Math.ceil(hit + 25)), halfAt(c, Math.min(((Math.ceil(hit + 25) - hit) / 25) * (c.slide + CUT.fall), landed(c))))
        expect(placed(Math.ceil(hit + 25))[2]).toBeLessThanOrEqual(rest.z + CUT.bounce.high)
        near(placed(Math.ceil(hit + (25 * landed(c)) / (c.slide + CUT.fall))), lies)
        near(placed(Math.ceil(hit) + 120), lies)
      }
    } finally { wreckRoomIs(null); setFilmFrame(null); if (a) mine.drop?.(a) }
  })
  it('shows none of a group\'s pieces on the frame before its place and some of them half a second after it, group by group', () => {
    const w = wreck53(CLOCK), mine = w.parts[PART53]!
    const slabs = Array.from({ length: 9 }, () => new THREE.Matrix4())
    wreckRoomIs(() => ({ kit: kit(), slabs }))
    let a: THREE.Object3D | null = null
    try {
      a = mine.make(w.shape(0), {} as never)
      const g = (a.userData.wreck as WreckBody).groups!
      expect(g.bodies.map((q) => q.name)).toEqual(GROUPS53.map((q) => q.name))
      const shown = (n: number): number => { let k = 0; g.whose.forEach((x) => { const m = manyOf(g.bodies[n]!.object, x.slab, x.child).instanceMatrix.array; for (let i = 0; i < x.of.length; i++) if (x.of[i] === n && filled(m, i)) k++ }); return k }
      GROUPS53.forEach((q, n) => {
        if (!q.holes.length) return
        mine.pose!(a!, w.shape(first(w.frameOf(q.at)) - 1), {} as never)
        expect([q.name, 'before', shown(n)]).toEqual([q.name, 'before', 0])
        mine.pose!(a!, w.shape(first(w.frameOf(q.at)) + 30), {} as never)
        expect([q.name, 'after', shown(n) > 0]).toEqual([q.name, 'after', true])
      })
    } finally { wreckRoomIs(null); setFilmFrame(null); if (a) mine.drop?.(a) }
  })
  it('knocks the top of pillar 0 off its stump only where its switch is on: falling from the first frame after its hit, down and still on the same frames, every other top as it was', { timeout: 120000 }, () => {
    expect(TOP_KNOCKED53).toEqual({ 0: { slide: 0, push: 0.8 } })
    const plain = wreck53(CLOCK), off = wreck53(CLOCK, {}, { top: 'old' }), on = wreck53(CLOCK, {}, { top: 'knocked' })
    // No number of any shape is changed by it.
    for (let n = 0; n <= first(plain.frameOf(BORDER53)) + 60; n += 53) { expect(off.shape(n)).toEqual(plain.shape(n)); expect(on.shape(n)).toEqual(plain.shape(n)) }
    const slabs = Array.from({ length: 9 }, () => new THREE.Matrix4())
    wreckRoomIs(() => ({ kit: kit(), slabs }))
    let a: THREE.Object3D | null = null, b: THREE.Object3D | null = null
    try {
      a = off.parts[PART53]!.make(off.shape(0), {} as never)
      b = on.parts[PART53]!.make(on.shape(0), {} as never)
      const topOf = (root: THREE.Object3D, c: { slab: number; x: number; y: number }): THREE.Object3D => {
        const list = (root.userData.wreck as WreckBody).object.getObjectByName(`wounds-slab-${c.slab}`)!.children
        const at = list.findIndex((o) => o.children.length === 2 && o.position.x === c.x && o.position.y === c.y)
        expect(at).toBeGreaterThanOrEqual(0)
        return list[at + 1]!
      }
      type Placed = { p: number[]; q: number[]; seen: boolean }
      const placed = (w: ReturnType<typeof wreck53>, root: THREE.Object3D, top: THREE.Object3D, n: number): Placed => { w.parts[PART53]!.pose!(root, w.shape(n), {} as never); return { p: top.position.toArray(), q: top.quaternion.toArray(), seen: top.visible } }
      const same = (x: Placed, y: Placed): void => { expect(y.seen).toBe(x.seen); x.p.forEach((v, k) => expect(y.p[k]).toBeCloseTo(v, 9)); x.q.forEach((v, k) => expect(y.q[k]).toBeCloseTo(v, 9)) }
      const far = (p: readonly number[], q: readonly number[]): number => Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!, p[2]! - q[2]!)
      const turn = (q: readonly number[]): number => 2 * Math.acos(Math.min(1, Math.abs(q[3]!)))
      for (const c of pillarCuts()) {
        const hit = on.frameOf(LEDGER53.find((x) => x.thing === 'pillar' && x.index === c.index)!.at), n0 = first(hit)
        const mine = topOf(b, c), old = topOf(a, c)
        if (c.index !== 0) { for (const k of [-1, 0, 1, 7, 20, 30, 60, 120]) same(placed(off, a, old, n0 + k), placed(on, b, mine, n0 + k)); continue }
        const touch = TOPS53[0]!, down = Math.ceil(hit + touch)
        const from = halfAt(c, 0), slid = halfAt(c, c.slide), rest = halfAt(c, c.slide + CUT.fall)
        // Before its hit it is not shown, in either body.
        same(placed(off, a, old, n0 - 1), placed(on, b, mine, n0 - 1))
        expect(placed(on, b, mine, n0 - 1).seen).toBe(false)
        // On the first frame after the hit: without the switch it has hardly left its place; with it the whole slide is behind it and it has begun to fall.
        expect(far(placed(off, a, old, n0).p, [from.x, from.y, from.z])).toBeLessThan(1)
        const begun = placed(on, b, mine, n0)
        expect(begun.seen).toBe(true)
        expect(far(begun.p, [from.x, from.y, from.z])).toBeGreaterThan(far([slid.x, slid.y, slid.z], [from.x, from.y, from.z]))
        expect(begun.p[2]).toBeLessThan(slid.z)
        // Frame by frame to the touch: where the old fall has it by the table's push, lower and further over on every frame, and never at rest.
        let was = begun
        for (let n = n0 + 1; n < down; n++) {
          const now = placed(on, b, mine, n), want = halfAt(c, c.slide + CUT.fall * ((n - hit) / touch) ** TOP_KNOCKED53[0]!.push)
          expect(now.p[0]).toBeCloseTo(want.x, 6); expect(now.p[1]).toBeCloseTo(want.y, 6); expect(now.p[2]).toBeCloseTo(want.z, 6)
          expect(now.p[2]).toBeLessThan(was.p[2]!)
          expect(turn(now.q)).toBeGreaterThan(turn(was.q))
          expect(far(now.p, was.p)).toBeGreaterThan(1)
          expect(now.p[2]).toBeGreaterThan(rest.z)
          was = now
        }
        // From the frame it touches: the body without the switch, frame for frame, to where it lies and after.
        for (let n = down; n <= down + 12; n++) same(placed(off, a, old, n), placed(on, b, mine, n))
        for (const k of [30, 60, 120, 600]) same(placed(off, a, old, down + k), placed(on, b, mine, down + k))
      }
    } finally { wreckRoomIs(null); setFilmFrame(null); if (a) off.parts[PART53]!.drop?.(a); if (b) on.parts[PART53]!.drop?.(b) }
  })
  it('lays the room\'s shade on the fallen tops only where its switch is on: colour and mirror by the room\'s share, counted from what they are made with, whole again from the walk', { timeout: 120000 }, () => {
    const plain = wreck53(CLOCK), off = wreck53(CLOCK, {}, { shade: 'old' }), on = wreck53(CLOCK, {}, { shade: 'room' })
    // No number of any shape is changed by it.
    for (let n = 0; n <= first(plain.frameOf(BORDER53)) + 60; n += 53) { expect(off.shape(n)).toEqual(plain.shape(n)); expect(on.shape(n)).toEqual(plain.shape(n)) }
    // A room with metals of its own, so that each can be told from the others.
    const standing = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(0.5, 0.6, 0.7) }), lying = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(0.4, 0.3, 0.2) })
    standing.envMapIntensity = 0.9; lying.envMapIntensity = 0.8
    const metal = [standing.color.toArray(), standing.envMapIntensity] as const
    const room: { kit: never; slabs: THREE.Matrix4[]; lit?: number } = { kit: { standing, fallen: lying, broken: new THREE.MeshPhysicalMaterial() } as never, slabs: Array.from({ length: 9 }, () => new THREE.Matrix4()) }
    wreckRoomIs(() => room)
    let a: THREE.Object3D | null = null, b: THREE.Object3D | null = null
    try {
      a = off.parts[PART53]!.make(off.shape(0), {} as never)
      b = on.parts[PART53]!.make(on.shape(0), {} as never)
      const stuffOf = (o: THREE.Object3D): THREE.MeshPhysicalMaterial => (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial
      const of = (root: THREE.Object3D, c: { slab: number; x: number; y: number }): { stump: THREE.MeshPhysicalMaterial; tops: THREE.MeshPhysicalMaterial[] } => {
        const list = (root.userData.wreck as WreckBody).object.getObjectByName(`wounds-slab-${c.slab}`)!.children
        const at = list.findIndex((o) => o.children.length === 2 && o.position.x === c.x && o.position.y === c.y)
        expect(at).toBeGreaterThanOrEqual(0)
        const top = list[at + 1]!
        expect(top.children.length).toBe(3)
        return { stump: stuffOf(list[at]!.children[0]!), tops: [stuffOf(top.children[0]!), stuffOf(top.children[2]!)] }
      }
      const cuts = pillarCuts()
      const made = cuts.map((c) => of(b!, c).tops.map((m) => ({ color: m.color.toArray(), mirror: m.envMapIntensity })))
      // What the tops are made with: the room's fallen metal's colour, in stuff of their own (the room's own stuff is not theirs to change).
      for (const m of made.flat()) expect(m.color).toEqual(lying.color.toArray())
      const read = (w: ReturnType<typeof wreck53>, root: THREE.Object3D, c: (typeof cuts)[number], n: number): { color: number[]; mirror: number }[] => { w.parts[PART53]!.pose!(root, w.shape(n), {} as never); return of(root, c).tops.map((m) => ({ color: m.color.toArray(), mirror: m.envMapIntensity })) }
      cuts.forEach((c, i) => {
        const n = first(on.frameOf(LEDGER53.find((x) => x.thing === 'pillar' && x.index === c.index)!.at)) + 30
        const share = (lit: number | undefined): void => {
          if (lit === undefined) delete room.lit; else room.lit = lit
          // Without the switch: as made, whatever the room hands.
          expect(read(off, a!, c, n)).toEqual(made[i])
          const now = read(on, b!, c, n), k = lit ?? 1
          now.forEach((m, j) => { m.color.forEach((v, ch) => expect(v).toBe(made[i]![j]!.color[ch]! * k)); expect(m.mirror).toBe(made[i]![j]!.mirror * k) })
        }
        // No share handed: as made. Then a deep shade, a lighter one (not the two on top of each other), none, and none handed again.
        share(undefined); share(0.4); share(0.7); share(1); share(undefined)
        expect(read(on, b!, c, n)).toEqual(made[i])
        // A share that is none: refused, and only where the switch is on.
        room.lit = 1.5
        expect(() => read(on, b!, c, n)).toThrow(/share from 0 to 1/)
        expect(read(off, a!, c, n)).toEqual(made[i])
        // From the walk on the tops are as made, under any shade.
        room.lit = 0.4
        for (const k of [0, 1, 60]) expect(read(on, b!, c, first(on.frameOf(BORDER53)) + k)).toEqual(made[i])
        delete room.lit
      })
      // A stump's sides wear the standing metal as the room has it on that pose, colour and mirror, with or without the switch: a room that dims its metal dims them by the same share.
      for (const [w, root] of [[off, a], [on, b]] as const) {
        const c = cuts[0]!, n = first(on.frameOf(LEDGER53.find((x) => x.thing === 'pillar' && x.index === c.index)!.at)) + 30
        w.parts[PART53]!.pose!(root, w.shape(n), {} as never)
        const stump = of(root, c).stump, full = { color: stump.color.toArray(), mirror: stump.envMapIntensity }
        standing.color.multiplyScalar(0.4); standing.envMapIntensity *= 0.4
        w.parts[PART53]!.pose!(root, w.shape(n), {} as never)
        stump.color.toArray().forEach((v, ch) => expect(v).toBeCloseTo(full.color[ch]! * 0.4, 12))
        expect(stump.envMapIntensity).toBeCloseTo(full.mirror * 0.4, 12)
        expect(full.mirror).toBeGreaterThan(0)
        standing.color.fromArray(metal[0]); standing.envMapIntensity = metal[1]
      }
      // The room's own metals are as the room left them.
      expect(lying.color.toArray()).toEqual([0.4, 0.3, 0.2].map((v) => new THREE.Color(v, v, v).r))
      expect(lying.envMapIntensity).toBe(0.8)
      expect(standing.color.toArray()).toEqual(metal[0])
    } finally { wreckRoomIs(null); setFilmFrame(null); if (a) off.parts[PART53]!.drop?.(a); if (b) on.parts[PART53]!.drop?.(b) }
  })
  it('opens five old places of the barrage in another order only where its switch is on: from the right wall toward him, no place moved, none left out, the picture of the walk as it was', { timeout: 120000 }, () => {
    const plain = wreck53(CLOCK), off = wreck53(CLOCK, {}, { chase: 'old' }), on = wreck53(CLOCK, {}, { chase: 'walks' })
    expect(off.groups).toEqual(plain.groups)
    for (let n = 0; n <= first(plain.frameOf(BORDER53)) + 60; n += 53) expect(off.shape(n)).toEqual(plain.shape(n))
    // The groups: the table's, each where it was in the list, and the two of the other order after them; every hole in one group as before.
    expect(on.groups.map((g) => g.name)).toEqual([...GROUPS53.map((g) => g.name), ...CHASE53.map((g) => g.name)])
    expect(CHASE53.map((g) => [g.name, g.holes, g.at, g.rest])).toEqual([['chase-gun-1', [43], '31.1~30', REST53], ['chase-far', [39, 40, 41], '31.1~35', REST53]])
    expect(CHASE_LATE53).toBe('31.1~50')
    expect(on.groups.flatMap((g) => g.holes).sort((x, y) => x - y)).toEqual(plain.groups.flatMap((g) => g.holes).sort((x, y) => x - y))
    on.groups.forEach((g, k) => { if (k < GROUPS53.length && g.name !== 'barrage' && g.name !== 'barrage-late') expect(g).toEqual(plain.groups[k]) })
    expect(on.groups.find((g) => g.name === 'barrage')!.holes).toEqual([33, 34, 35, 38])
    // The first frame each of the thirteen is open, in frames after the first frame of 31.1: the old order, and the other.
    const thirteen = [33, 34, 35, 36, 44, 38, 39, 40, 41, 45, 43, 42, 37]
    const at = first(plain.frameOf('31.1'))
    const opens = (w: ReturnType<typeof wreck53>, h: number): number => {
      const g = w.groups.findIndex((x) => x.holes.includes(h))
      expect(g).toBeGreaterThanOrEqual(0)
      for (let n = at - 60; n <= at + 200; n++) if (w.stateOn(n).floors![g]! >= HOLES[h]!.born) return n - at
      return NaN
    }
    expect(thirteen.map((h) => opens(plain, h))).toEqual([0, 5, 10, 14, 20, 25, 30, 35, 40, 45, 50, 55, 57])
    expect(thirteen.map((h) => opens(on, h))).toEqual([0, 5, 10, 14, 20, 25, 35, 40, 45, 50, 30, 55, 57])
    // From the thirtieth frame they walk across the room from the right wall to the place of the last, the one he is thrown from: the first two stand at the
    // right wall, within ten pixels of each other across the page, and each one after them lies further to the left than the one before.
    const order = [43, 39, 40, 41, 45, 42, 37]
    expect([...order].sort((x, y) => opens(on, x) - opens(on, y))).toEqual(order)
    const across = order.map((h) => HOLES[h]!.x)
    expect(Math.abs(across[0]! - across[1]!)).toBeLessThan(10)
    across.forEach((x, k) => { if (k > 1) expect(x).toBeLessThan(across[k - 1]!) })
    // Each of the thirteen rests where it rested, and the floor's own frame is not touched.
    for (const place of ['36.1', '37.1', '45.1', '45.4', '48.3', SETTLED53]) {
      const n = first(plain.frameOf(place)), x = plain.stateOn(n), y = on.stateOn(n)
      expect(y.floor).toBe(x.floor)
      for (const h of thirteen) expect([place, h, y.floors![on.groups.findIndex((g) => g.holes.includes(h))]]).toEqual([place, h, x.floors![plain.groups.findIndex((g) => g.holes.includes(h))]])
    }
    const slabs = Array.from({ length: 9 }, () => new THREE.Matrix4())
    wreckRoomIs(() => ({ kit: kit(), slabs }))
    const mine = on.parts[PART53]!
    let a: THREE.Object3D | null = null
    try {
      a = mine.make(on.shape(0), {} as never)
      const g = (a.userData.wreck as WreckBody).groups!
      expect(g.bodies.map((q) => q.name)).toEqual(on.groups.map((q) => q.name))
      const shown = (n: number): number => { let k = 0; g.whose.forEach((x) => { const m = manyOf(g.bodies[n]!.object, x.slab, x.child).instanceMatrix.array; for (let i = 0; i < x.of.length; i++) if (x.of[i] === n && filled(m, i)) k++ }); return k }
      // Each group of the barrage shows none of its pieces on the frame before its place and some of them half a second after it.
      for (const [name, place] of [['barrage', '31.1'], ['barrage-late', CHASE_LATE53], ['chase-gun-1', '31.1~30'], ['chase-far', '31.1~35']] as const) {
        const n = on.groups.findIndex((q) => q.name === name)
        mine.pose!(a, on.shape(first(on.frameOf(place)) - 1), {} as never)
        expect([name, 'before', shown(n)]).toEqual([name, 'before', 0])
        mine.pose!(a, on.shape(first(on.frameOf(place)) + 30), {} as never)
        expect([name, 'after', shown(n) > 0]).toEqual([name, 'after', true])
      }
      // From the walk on: the same picture, thing for thing, as the 55 bars' own part on its own border.
      const border = first(on.frameOf(BORDER53))
      for (const k of WALK) {
        mine.pose!(a, on.shape(border + k), {} as never)
        expect(all(a)).toEqual(walk55.get(k))
      }
    } finally { wreckRoomIs(null); setFilmFrame(null); if (a) mine.drop?.(a) }
  })
})

describe('the wreck on the count of 53 bars: the smoke on a running frame, behind its switch', () => {
  // Every stuff of a body that is written as a program of its own, by its two texts and the names of its numbers.
  const stuffs = (o: THREE.Object3D): THREE.ShaderMaterial[] => {
    const out = new Set<THREE.ShaderMaterial>()
    o.traverse((x) => { const of = (x as THREE.Mesh).material; for (const m of Array.isArray(of) ? of : of ? [of] : []) if ((m as THREE.ShaderMaterial).isShaderMaterial) out.add(m as THREE.ShaderMaterial) })
    return [...out]
  }
  const hashOf = (o: THREE.Object3D): string => createHash('sha256').update(stuffs(o).map((m) => `${m.vertexShader}\u0000${m.fragmentShader}\u0000${Object.keys(m.uniforms).sort().join(',')}`).join('\u0001')).digest('hex')
  const OLD_LINE = 'float ph = fract( age / period + aLife.z * 7.31 );'
  const lagsOf = (o: THREE.Object3D): number[] => stuffs(o).filter((m) => m.uniforms.uLag).map((m) => m.uniforms.uLag!.value as number)
  // The dust's two lines as the old film writes them, and the dust's numbers at the end of a shape: for the body and then each group, how far its dust has aged
  // beyond its own frame and the old frame up to which its dust is drawn no more.
  const DUST_OLD_LINES = ['float k = 1.0 - exp( -3.2 * age );', 'pow( max( 0.0, 1.0 - age / 1.6 ), 1.6 );']
  const MANY = GROUPS53.length + 1
  const dustOf = (w: ReturnType<typeof wreck53>, n: number): { aged: number[]; spent: number[] } => { const v = w.shape(n).v!, end = v.length - 1; return { aged: v.slice(end - 2 * MANY, end - MANY), spent: v.slice(end - MANY, end) } }
  const who = (name: string): number => { const k = GROUPS53.findIndex((g) => g.name === name); expect(k).toBeGreaterThanOrEqual(0); return k + 1 }
  const dustIn = (o: THREE.Object3D): { aged: number; spent: number } => { const m = stuffs(o).filter((x) => x.uniforms.uLag); expect(m.length).toBeGreaterThan(0); expect(new Set(m.map((x) => `${x.uniforms.uAged!.value} ${x.uniforms.uSpent!.value}`)).size).toBe(1); return { aged: m[0]!.uniforms.uAged!.value as number, spent: m[0]!.uniforms.uSpent!.value as number } }

  // The plain wreck's body, made once: what its stuff is and what its picture is on each frame the tests below look at. (Each test below makes one wreck: a body
  // for the floor and one for every group; the plain one's is kept here, by its hash and its pictures, for the two that are held against it.)
  const OFF_AT = ['17.1~40', '36.2+~12', '37.4+~9', '52.1', '54.1~45'], RUNS_AT = ['17.1~40', '25.1', '32.1', '36.2+~12', '37.4+~9', '40.2', '45.4', '46.1', '48.4', '51.2'], WALK = [0, 1, 45, 329]
  const seen = { hash: '', at: new Map<number, string[]>() }
  const framesOf = (w: ReturnType<typeof wreck53>): number[] => [...new Set([...OFF_AT, ...RUNS_AT].map((at) => first(w.frameOf(at))).concat(WALK.map((k) => first(w.frameOf(BORDER53)) + k)))]

  it('is off unless asked: the same shapes to the last number as the wreck made without the argument', () => {
    const plain = wreck53(CLOCK), off = wreck53(CLOCK, {}, { smoke: 'old' }), none = wreck53(CLOCK, {}, {})
    const hashShapes = (w: ReturnType<typeof wreck53>): string => { const h = createHash('sha256'); for (let n = 0; n <= first(w.frameOf(BORDER53)) + 330; n += 7) h.update(JSON.stringify(w.shape(n))); return h.digest('hex') }
    expect(hashShapes(off)).toBe(hashShapes(plain))
    expect(hashShapes(none)).toBe(hashShapes(plain))
  })
  it('made without the argument, has the old film\'s smoke: no lag anywhere, the old line in its stuff', () => {
    const plain = wreck53(CLOCK)
    const slabs = Array.from({ length: 9 }, () => new THREE.Matrix4())
    wreckRoomIs(() => ({ kit: kit(), slabs }))
    let a: THREE.Object3D | null = null
    try {
      a = plain.parts[PART53]!.make(plain.shape(0), {} as never)
      expect(lagsOf(a)).toEqual([])
      expect(stuffs(a).filter((m) => m.vertexShader.includes(OLD_LINE)).length).toBeGreaterThan(0)
      expect(stuffs(a).some((m) => m.vertexShader.includes('uLag') || m.vertexShader.includes('uAged') || m.vertexShader.includes('uSpent'))).toBe(false)
      for (const line of DUST_OLD_LINES) expect(stuffs(a).filter((m) => m.vertexShader.includes(line)).length).toBeGreaterThan(0)
      seen.hash = hashOf(a)
      for (const n of framesOf(plain)) { plain.parts[PART53]!.pose!(a, plain.shape(n), {} as never); seen.at.set(n, all(a)) }
    } finally { wreckRoomIs(null); setFilmFrame(null); if (a) plain.parts[PART53]!.drop?.(a) }
  })
  it('is off unless asked: the same stuff, by hash, and the same picture as the wreck made without the argument', () => {
    expect(seen.hash).not.toBe('')
    const off = wreck53(CLOCK, {}, { smoke: 'old' })
    const slabs = Array.from({ length: 9 }, () => new THREE.Matrix4())
    wreckRoomIs(() => ({ kit: kit(), slabs }))
    let b: THREE.Object3D | null = null
    try {
      b = off.parts[PART53]!.make(off.shape(0), {} as never)
      expect(hashOf(b)).toBe(seen.hash)
      expect(lagsOf(b)).toEqual([])
      expect(stuffs(b).filter((m) => m.vertexShader.includes(OLD_LINE)).length).toBeGreaterThan(0)
      expect(stuffs(b).some((m) => m.vertexShader.includes('uLag') || m.vertexShader.includes('uAged') || m.vertexShader.includes('uSpent'))).toBe(false)
      for (const at of OFF_AT) {
        const n = first(off.frameOf(at))
        off.parts[PART53]!.pose!(b, off.shape(n), {} as never)
        expect([at, all(b)]).toEqual([at, seen.at.get(n)])
      }
    } finally { wreckRoomIs(null); setFilmFrame(null); if (b) off.parts[PART53]!.drop?.(b) }
  })
  it('asked for, carries one running frame in its shape: the old film\'s rate through the fight, the old film\'s frame of the border on the border', () => {
    const w = wreck53(CLOCK, {}, { smoke: 'runs' }), plain = wreck53(CLOCK)
    const border = first(w.frameOf(BORDER53)), rate = 60 / CLOCK.fps, end = FLOOR53[FLOOR53.length - 1]![1]
    // The shape carries the running frame as its second number and the dust's numbers before its last, and is otherwise the plain one's.
    for (const n of [0, 911, 3333, border - 1, border, border + 90]) {
      const v = w.shape(n).v!, p = plain.shape(n).v!
      expect(v.length).toBe(p.length + 1 + 2 * MANY)
      expect([v[0], ...v.slice(2, v.length - 1 - 2 * MANY), v[v.length - 1]]).toEqual([...p])
      if (n >= border) expect(v[1]).toBe(-1)
      else expect(v[1]).toBeCloseTo(end - (w.frameOf(BORDER53) - n) * rate, 9)
    }
    // It runs at the old film's own rate, and comes to the border on the old film's frame of the border, which is where the floor's own clock stands from there on.
    expect(w.shape(2000).v![1]! - w.shape(1999).v![1]!).toBeCloseTo(rate, 9)
    expect(Math.abs(end - w.shape(border - 1).v![1]!)).toBeLessThanOrEqual(2 * rate)
    expect([w.stateOn(border).floor, w.stateOn(border + 60).floor]).toEqual([end, end])
  })
  it('asked for, carries the dust\'s numbers: none in a group that waits, dying where a group rests, none come back where the floor takes a group over, the old film\'s from the border', () => {
    const w = wreck53(CLOCK, {}, { smoke: 'runs' })
    const border = first(w.frameOf(BORDER53)), rate = 60 / CLOCK.fps
    const beam = who('beam'), volley = who('volley'), barrage = who('barrage'), gun3 = who('gun-3'), ring = who('ring')
    // A GROUP THAT WAITS has no dust: the beam's, from the first frame to the frame before its place; on its place its dust is its own frame's.
    for (const at of ['5.1', '9.1', '17.1', '29.1', '37.4']) { const d = dustOf(w, first(w.frameOf(at))); expect([at, d.aged[beam], d.spent[beam]]).toEqual([at, DUST_GONE53, -1]) }
    expect(dustOf(w, first(w.frameOf('37.4+')) - 1).aged[beam]).toBe(DUST_GONE53)
    for (const k of [0, 1, 40]) { const d = dustOf(w, first(w.frameOf('37.4+')) + k); expect([k, d.aged[beam], d.spent[beam]]).toEqual([k, 0, -1]) }
    expect(DUST_GONE53).toBeGreaterThan(96)
    // A GROUP THAT PLAYS has the old film's dust: the volley while its craters open.
    for (const k of [0, 30, 98]) { const d = dustOf(w, first(w.frameOf('36.3~-1')) + k); expect([k, d.aged[volley], d.spent[volley]]).toEqual([k, 0, -1]) }
    // A GROUP THAT RESTS: its dust goes on ageing at the old film's own rate, by the frames it has rested. The volley rests from 98 frames after 36.3.
    const rested = w.frameOf('36.3~98')
    for (const k of [100, 130, 195, 400]) {
      const n = first(w.frameOf('36.3~-1')) + k, d = dustOf(w, n)
      expect(d.aged[volley]).toBeCloseTo((n - rested) * rate, 6)
      expect(d.spent[volley]).toBe(-1)
      expect(w.stateOn(n).floors![volley - 1]).toBe(REST53)
    }
    // (A puff of dust lives 96 old frames: 96 frames at this rate after the rest began, nothing of the volley's dust is left, whenever it was born.)
    expect(dustOf(w, Math.ceil(rested + 96 / rate)).aged[volley]).toBeGreaterThanOrEqual(96)
    expect(dustOf(w, first(w.frameOf('40.1'))).aged[volley]).toBeGreaterThan(96)
    // WHERE THE FLOOR TAKES A GROUP OVER, what the group had before is drawn no more: the three that rest on the frame before the old fall, and the body, which
    // draws every group from there. On 45.4 they still stand apart and the body's own dust is the old film's.
    { const d = dustOf(w, first(w.frameOf('45.4'))); expect([d.aged[0], d.spent[0], d.spent[volley], d.spent[barrage], d.spent[gun3]]).toEqual([0, -1, -1, -1, -1]) }
    for (const at of ['46.1', '46.3', '48.4', '49.2', '51.2', '53.1']) {
      const d = dustOf(w, first(w.frameOf(at)))
      expect([at, d.aged]).toEqual([at, Array.from({ length: MANY }, () => 0)])
      // (Dust born ON the resting frame is spent with the rest; the least step after it is not.)
      expect([at, d.spent[volley], d.spent[barrage], d.spent[gun3]]).toEqual([at, REST53 + DUST_NEXT53, REST53 + DUST_NEXT53, REST53 + DUST_NEXT53])
      // The body's figure is the last hand-over's, the resting groups': no dust born up to the frame before the old fall, and the dust born on the fall's own
      // frame is drawn.
      expect([at, d.spent[0], Math.max(...d.spent)]).toEqual([at, REST53 + DUST_NEXT53, REST53 + DUST_NEXT53])
      expect(REST53 + DUST_NEXT53).toBeLessThan(CUE.FALL)
      expect(Math.fround(REST53 + DUST_NEXT53)).toBe(REST53 + DUST_NEXT53)
    }
    // A group that plays until a place and is the floor's from there (the beam's, from 42.1): its dust of before is drawn no more, up to the floor's frame of that place.
    { const n = first(w.frameOf('42.1')), d = dustOf(w, n), floor = w.stateOn(n).floor; expect(d.aged[beam]).toBe(0); expect(d.spent[beam]).toBeLessThanOrEqual(floor); expect(d.spent[beam]).toBeGreaterThan(floor - 1); expect(d.spent[0]).toBe(-1) }
    // The ring rests until the floor comes up to its resting frame, long after its dust has died: resting, not waiting, and then the floor's.
    for (const at of ['23.1', '25.1']) { const n = first(w.frameOf(at)), d = dustOf(w, n), s = w.stateOn(n); expect([at, s.floors![ring - 1], s.floor < s.floors![ring - 1]!]).toEqual([at, w.groups[ring - 1]!.clock.at(-1)![1], true]); expect(d.aged[ring]).toBeGreaterThan(96); expect(d.aged[ring]).toBeLessThan(DUST_GONE53); expect(d.spent[ring]).toBe(-1) }
    { const n = first(w.frameOf('29.1')), d = dustOf(w, n), s = w.stateOn(n); expect([s.floors![ring - 1], d.aged[ring], d.spent[ring]]).toEqual([s.floor, 0, w.groups[ring - 1]!.clock.at(-1)![1] + DUST_NEXT53]) }
    // ON EVERY FRAME: dust is drawn no more only in a group the floor has, and aged only in a group that waits or rests; the body's own is never aged.
    for (let n = 0; n < border; n += 3) {
      const d = dustOf(w, n), s = w.stateOn(n)
      expect(d.aged[0]).toBe(0)
      GROUPS53.forEach((g, k) => {
        const rows = w.groups[k]!.clock, f = s.floors![k]!
        if (d.spent[k + 1]! >= 0) { expect([n, g.name, f]).toEqual([n, g.name, s.floor]); expect(d.spent[k + 1]!).toBeLessThanOrEqual(s.floor + DUST_NEXT53); expect(d.aged[k + 1]).toBe(0) }
        if (d.aged[k + 1]! > 0) expect([n, g.name, f === rows[rows.length - 1]![1] || f <= rows[0]![1] - 1]).toEqual([n, g.name, true])
      })
      if (d.spent[0]! >= 0) expect([n, s.floors!.every((f) => f === s.floor)]).toEqual([n, true])
    }
    // FROM THE BORDER ON there is none of it: the dust is the old film's.
    for (const k of [0, 1, 45, 329]) { const d = dustOf(w, border + k); expect(d.aged).toEqual(Array.from({ length: MANY }, () => 0)); expect(d.spent).toEqual(Array.from({ length: MANY }, () => -1)) }
  })
  it('asked for, hands every body its lag behind that running frame: the same moment of the smoke in the body and in every group, and none from the walk on', () => {
    expect(seen.at.size).toBeGreaterThan(0)
    const w = wreck53(CLOCK, {}, { smoke: 'runs' }), part = w.parts[PART53]!
    const border = first(w.frameOf(BORDER53))
    const slabs = Array.from({ length: 9 }, () => new THREE.Matrix4())
    wreckRoomIs(() => ({ kit: kit(), slabs }))
    let a: THREE.Object3D | null = null
    try {
      a = part.make(w.shape(0), {} as never)
      const body = a.userData.wreck as WreckBody, g = body.groups!
      // Without the dust's own switch no puff is marked as its thing's own and no stuff reads such a mark.
      expect(body.standDust).toEqual([])
      for (const o of [body.object, ...g.bodies.map((q) => q.object)]) {
        expect(stuffs(o).some((m) => m.vertexShader.includes('uOwn') || m.vertexShader.includes('aOwn') || !!m.uniforms.uOwn)).toBe(false)
        o.traverse((x) => expect(!!((x as THREE.Mesh).geometry as THREE.BufferGeometry | undefined)?.getAttribute?.('aOwn')).toBe(false))
      }
      // The body's own smoke and each group's are written anew, each with a lag of its own; nothing else of the stuff is changed.
      const lagOf = (o: THREE.Object3D): number => { const l = lagsOf(o); expect(l.length).toBeGreaterThan(0); expect(new Set(l).size).toBe(1); return l[0]! }
      for (const o of [body.object, ...g.bodies.map((q) => q.object)]) {
        for (const m of stuffs(o)) { expect(m.vertexShader.includes(OLD_LINE)).toBe(false); expect(!!m.uniforms.uLag).toBe(m.vertexShader.includes('uLag')) }
        // The dust of the same stuff is written anew with it, both its lines, and reads its two numbers.
        for (const m of stuffs(o).filter((x) => x.uniforms.uLag)) {
          for (const line of DUST_OLD_LINES) expect(m.vertexShader.includes(line)).toBe(false)
          expect([m.vertexShader.split('uAged').length, m.vertexShader.split('uSpent').length, !!m.uniforms.uAged, !!m.uniforms.uSpent]).toEqual([4, 3, true, true])
        }
        expect(stuffs(o).filter((m) => m.uniforms.uLag).length).toBeGreaterThan(0)
      }
      for (const at of RUNS_AT) {
        const n = first(w.frameOf(at)), s = w.stateOn(n), run = w.shape(n).v![1]!
        part.pose!(a, w.shape(n), {} as never)
        // (From 46.1 the floor's clock has passed every group's rest: no group stands apart, and the one body draws everything.)
        expect([at, g.apart]).toEqual([at, at !== '46.1' && at !== '48.4' && at !== '51.2'])
        expect(lagOf(body.object) + s.floor).toBeCloseTo(run, 6)
        if (g.apart) g.bodies.forEach((q, k) => expect(lagOf(q.object) + s.floors![k]!).toBeCloseTo(run, 6))
        // The dust's numbers of the shape are in the body's stuff and in each group's.
        const d = dustOf(w, n)
        expect([at, dustIn(body.object)]).toEqual([at, { aged: d.aged[0], spent: d.spent[0] }])
        if (g.apart) g.bodies.forEach((q, k) => expect([at, k, dustIn(q.object)]).toEqual([at, k, { aged: d.aged[k + 1], spent: d.spent[k + 1] }]))
        // Everything but the smoke's lag is the plain wreck's picture on that frame.
        expect([at, all(a)]).toEqual([at, seen.at.get(n)])
      }
      // From the walk on no body lags: the smoke is the old film's.
      for (const k of WALK) {
        part.pose!(a, w.shape(border + k), {} as never)
        expect(lagOf(body.object)).toBe(0)
        for (const q of g.bodies) expect(lagOf(q.object)).toBe(0)
        for (const o of [body.object, ...g.bodies.map((q) => q.object)]) expect(dustIn(o)).toEqual({ aged: 0, spent: -1 })
        expect(all(a)).toEqual(seen.at.get(border + k))
      }
    } finally { wreckRoomIs(null); setFilmFrame(null); if (a) part.drop?.(a) }
  })

  // THE DUST OF THE STANDS ON ITS OWN FALLS (Switches53.dust 'falls'): where a pillar breaks, where its top lands, where a pane breaks and where its rest bursts.
  // And the dust of a pane's rest on the change-over, by a switch of its own (Switches53.glassDust 'bursts').
  const FALLS = { smoke: 'runs', dust: 'falls', glassDust: 'bursts' } as const, FALLS_ONLY = { smoke: 'runs', dust: 'falls' } as const
  it('with the dust of the stands on its own falls: wants the smoke on the running frame, and changes no number of any shape', () => {
    expect(() => wreck53(CLOCK, {}, { dust: 'falls' })).toThrow()
    expect(() => wreck53(CLOCK, {}, { smoke: 'old', dust: 'falls' })).toThrow()
    expect(() => wreck53(CLOCK, {}, { smoke: 'runs', glassDust: 'bursts' })).toThrow()
    expect(() => wreck53(CLOCK, {}, { smoke: 'runs', dust: 'old', glassDust: 'bursts' })).toThrow()
    const runs = wreck53(CLOCK, {}, { smoke: 'runs' }), old = wreck53(CLOCK, {}, { smoke: 'runs', dust: 'old', glassDust: 'old' }), falls = wreck53(CLOCK, {}, FALLS)
    const hashShapes = (w: ReturnType<typeof wreck53>): string => { const h = createHash('sha256'); for (let n = 0; n <= first(w.frameOf(BORDER53)) + 330; n += 7) h.update(JSON.stringify(w.shape(n))); return h.digest('hex') }
    expect(hashShapes(old)).toBe(hashShapes(runs))
    expect(hashShapes(falls)).toBe(hashShapes(runs))
    expect(hashShapes(wreck53(CLOCK, {}, FALLS_ONLY))).toBe(hashShapes(runs))
  })
  it('with the dust of the stands on its own falls: each such puff is the one body\'s alone, born on its own thing\'s break of the table, and all of it is gone before the border', () => {
    expect(seen.at.size).toBeGreaterThan(0)
    const w = wreck53(CLOCK, {}, FALLS), part = w.parts[PART53]!
    const border = w.frameOf(BORDER53), last = FLOOR53[FLOOR53.length - 1]![1]
    // The running frame of a frame of the scene (the stand-in clock runs at the old film's rate).
    const run = (f: number): number => last - (border - f)
    const slabs = Array.from({ length: 9 }, () => new THREE.Matrix4())
    wreckRoomIs(() => ({ kit: kit(), slabs }))
    let a: THREE.Object3D | null = null
    try {
      a = part.make(w.shape(0), {} as never)
      const body = a.userData.wreck as WreckBody, g = body.groups!
      const cuts = pillarCuts()
      // THE BIRTHS. A pillar's dust at its break (at the waist) on the frame of its hit; the dust where its top lands (on the floor) as long after it as the old
      // film has it, and for a top that is down sooner as much sooner; a pane's on its hit, and its rest's on the change-over.
      const wanted = new Map<string, number[]>()
      for (const b of LEDGER53) {
        const on = run(w.frameOf(b.at))
        if (b.thing === 'pillar') {
          const c = cuts.find((x) => x.index === b.index)!
          const quick = TOPS53[b.index] === undefined ? 1 : (c.slide + CUT.fall) / (TOPS53[b.index]! / CLOCK.fps)
          wanted.set(`pillar.${b.index}`, [on, on + Math.round((c.slide + CUT.fall) * 60) / quick])
        }
        if (b.thing === 'pane') wanted.set(`pane.${b.index}`, [on, run(w.frameOf(CHANGE_OVER53))])
      }
      expect(wanted.size).toBe(10)
      // (Pillar 0's top is down 25 frames after its hit. The old film's dust comes on a whole frame, a fifth of a frame before its top touches; played 2.2 times
      // as fast that is 24.9 frames after the hit, within a tenth of a frame of the touch.)
      expect(Math.abs(wanted.get('pillar.0')![1]! - wanted.get('pillar.0')![0]! - 25)).toBeLessThan(0.1)
      // (The old film makes 88 such puffs and leaves 13 of them out where its own arrow is near: 75 are in its wounds.)
      expect(body.standDust.length).toBe(75)
      const got = new Map<string, Set<number>>()
      for (const q of body.standDust) {
        const k = `${q.thing}.${q.index}`, want = wanted.get(k)
        expect([k, !!want, q.born !== null]).toEqual([k, true, true])
        const p = { ...q, born: q.born! }
        const which = p.thing === 'pillar' ? (p.z > 0 ? 0 : 1) : want!.findIndex((x) => Math.abs(x - p.born) < 1e-6)
        expect([k, which >= 0]).toEqual([k, true])
        expect(p.born).toBeCloseTo(want![which]!, 6)
        got.set(k, (got.get(k) ?? new Set()).add(which))
        // None is born before its thing breaks, and each has died (it lives 96 old frames) before the border.
        expect(p.born).toBeGreaterThanOrEqual(want![0]!)
        expect(p.born + 96).toBeLessThan(run(border))
      }
      // Every thing of the ledger that breaks has dust of its own; all but the two tops the old arrow lies by have both kinds.
      expect([...got.keys()].sort()).toEqual([...wanted.keys()].sort())
      expect([...got].filter(([, v]) => v.size < 2).map(([k]) => k).sort()).toEqual(['pillar.0', 'pillar.7'])
      // ONE BODY EACH. In the one body each such puff is marked with its birth; in every group's body the same puff is never born.
      const puffsOf = (o: THREE.Object3D): THREE.InstancedBufferGeometry[] => {
        const out = new Set<THREE.InstancedBufferGeometry>()
        o.traverse((x) => { const q = (x as THREE.Mesh).geometry as THREE.InstancedBufferGeometry | undefined; if (q?.isInstancedBufferGeometry && q.getAttribute('aLife') && q.getAttribute('aAt') && q.getAttribute('aWay')) out.add(q) })
        return [...out]
      }
      const keyOf = (q: THREE.InstancedBufferGeometry, i: number): string => { const at = q.getAttribute('aAt') as THREE.BufferAttribute, life = q.getAttribute('aLife') as THREE.BufferAttribute; return [at.getX(i), at.getY(i), at.getZ(i), at.getW(i), life.getY(i), life.getZ(i), life.getW(i)].join(',') }
      const marked = new Map<string, number>()
      for (const q of puffsOf(body.object)) {
        const own = q.getAttribute('aOwn') as THREE.BufferAttribute | undefined, life = q.getAttribute('aLife') as THREE.BufferAttribute
        expect(!!own).toBe(true)
        for (let i = 0; i < life.count; i++) {
          if (own!.getX(i) !== 1) { expect([own!.getX(i), own!.getY(i)]).toEqual([0, 0]); continue }
          expect(life.getY(i)).toBeLessThan(0.5)
          expect(marked.has(keyOf(q, i))).toBe(false)
          marked.set(keyOf(q, i), own!.getY(i))
          // (Where the old film has it: dead long before the old film's frame of the border, so the walk shows none of it either way.)
          expect(life.getX(i) + 96).toBeLessThan(last)
        }
      }
      expect(marked.size).toBe(body.standDust.length)
      expect([...marked.values()].sort((x, y) => x - y).map((x) => x.toFixed(2))).toEqual(body.standDust.map((p) => p.born!).sort((x, y) => x - y).map((x) => Math.fround(x).toFixed(2)))
      g.bodies.forEach((q, k) => {
        let found = 0
        for (const geo of puffsOf(q.object)) {
          expect(!!geo.getAttribute('aOwn')).toBe(false)
          const life = geo.getAttribute('aLife') as THREE.BufferAttribute
          for (let i = 0; i < life.count; i++) if (marked.has(keyOf(geo, i))) { found++; expect([k, life.getX(i) >= 1e9]).toEqual([k, true]) }
        }
        expect([k, found]).toEqual([k, marked.size])
        expect(stuffs(q.object).some((m) => m.vertexShader.includes('uOwn') || !!m.uniforms.uOwn)).toBe(false)
      })
      // THE ONE BODY'S DUST READS THE MARK through the fight, and not from the border on: there every puff is the old film's again.
      const ownsOf = (): number[] => stuffs(body.object).filter((m) => m.uniforms.uOwn).map((m) => m.uniforms.uOwn!.value as number)
      expect(ownsOf().length).toBeGreaterThan(0)
      for (const m of stuffs(body.object)) expect(!!m.uniforms.uOwn).toBe(m.vertexShader.includes('uOwn'))
      for (const at of RUNS_AT) {
        const n = first(w.frameOf(at))
        part.pose!(a, w.shape(n), {} as never)
        expect([at, new Set(ownsOf())]).toEqual([at, new Set([1])])
        // Everything but the dust's and the smoke's own numbers is the plain wreck's picture on that frame.
        expect([at, all(a)]).toEqual([at, seen.at.get(n)])
      }
      for (const k of WALK) {
        part.pose!(a, w.shape(first(border) + k), {} as never)
        expect(new Set(ownsOf())).toEqual(new Set([0]))
        expect(all(a)).toEqual(seen.at.get(first(border) + k))
      }
    } finally { wreckRoomIs(null); setFilmFrame(null); if (a) part.drop?.(a) }
  })
  it('with the dust of the stands on its own falls and the dust of a pane\'s rest not asked for: that dust alone never comes before the border, the rest is as with both', () => {
    const w = wreck53(CLOCK, {}, FALLS_ONLY), part = w.parts[PART53]!
    const border = w.frameOf(BORDER53), last = FLOOR53[FLOOR53.length - 1]![1]
    const over = last - (border - w.frameOf(CHANGE_OVER53))
    const slabs = Array.from({ length: 9 }, () => new THREE.Matrix4())
    wreckRoomIs(() => ({ kit: kit(), slabs }))
    let a: THREE.Object3D | null = null
    try {
      a = part.make(w.shape(0), {} as never)
      const body = a.userData.wreck as WreckBody
      expect(body.standDust.length).toBe(75)
      // Six puffs have no birth: four of the right pane's rest and two of the left's. No other puff is born on the change-over.
      const none = body.standDust.filter((p) => p.born === null)
      expect(none.map((p) => `${p.thing}.${p.index}`).sort()).toEqual(['pane.0', 'pane.0', 'pane.1', 'pane.1', 'pane.1', 'pane.1'])
      expect(body.standDust.filter((p) => p.born !== null && Math.abs(p.born - over) < 1e-6)).toEqual([])
      // In the one body's shapes those six are marked with a birth that no running frame reaches; every other mark is a frame before the border.
      const births: number[] = []
      body.object.traverse((x) => {
        const own = ((x as THREE.Mesh).geometry as THREE.BufferGeometry | undefined)?.getAttribute?.('aOwn') as THREE.BufferAttribute | undefined
        if (own) for (let i = 0; i < own.count; i++) if (own.getX(i) === 1) births.push(own.getY(i))
      })
      expect(births.length).toBeGreaterThanOrEqual(75)
      expect(new Set(births.filter((b) => b >= last)).size).toBe(1)
      expect(Math.min(...births.filter((b) => b >= last))).toBeGreaterThanOrEqual(1e9)
    } finally { wreckRoomIs(null); setFilmFrame(null); if (a) part.drop?.(a) }
  })
})

describe('the wreck on the count of 53 bars: a frame drawn in a run and the same frame on a page made new', () => {
  // A frame as the stage poses it: once on its whole number, with no picture, then once for each moment the open shutter draws (two here, an eighth and three
  // eighths of a frame on).
  const MOMENTS = [0.125, 0.375]
  const isDrawn = (o: THREE.Object3D): boolean => { const k = o as unknown as { isMesh?: boolean; isLine?: boolean; isPoints?: boolean }; return !!(k.isMesh || k.isLine || k.isPoints) }
  const shownOf = (root: THREE.Object3D): { path: string; o: THREE.Mesh }[] => {
    const out: { path: string; o: THREE.Mesh }[] = []
    const walk = (g: THREE.Object3D, path: string): void => { if (!g.visible) return; if (isDrawn(g)) out.push({ path, o: g as THREE.Mesh }); g.children.forEach((c, k) => walk(c, `${path}/${k}`)) }
    walk(root, '')
    return out
  }
  // What a draw does to the balls: round every shown thing that has none yet, one is reckoned from where its pieces are now, and kept.
  const draw = (root: THREE.Object3D): void => {
    for (const { o } of shownOf(root)) {
      const m = o as unknown as THREE.InstancedMesh
      if (m.isInstancedMesh) { if (m.boundingSphere === null) m.computeBoundingSphere() } else if (o.geometry.boundingSphere === null) o.geometry.computeBoundingSphere()
    }
  }
  const ballOf = (o: THREE.Mesh): THREE.Sphere => ((o as unknown as THREE.InstancedMesh).isInstancedMesh ? (o as unknown as THREE.InstancedMesh).boundingSphere : o.geometry.boundingSphere)!
  const balls = (root: THREE.Object3D): string[] => shownOf(root).map(({ path, o }) => { const b = ballOf(o); return `${path} ${b.center.toArray().map((v) => v.toFixed(4))} ${b.radius.toFixed(4)}` })
  // Every number a draw is handed for the shown things, as one sum: places, pieces, shapes, the numbers of the stuff.
  const handed = (root: THREE.Object3D): string => {
    const h = createHash('sha256')
    const bytes = (a: ArrayLike<number>): void => { const t = a as unknown as Float32Array; if (ArrayBuffer.isView(t)) h.update(Buffer.from(t.buffer, t.byteOffset, t.byteLength)); else h.update(JSON.stringify(Array.from(a))) }
    const plain = (v: unknown): unknown => (typeof v === 'number' || typeof v === 'boolean' || v === null ? v : Array.isArray(v) ? v.map(plain) : v && typeof (v as { toArray?: unknown }).toArray === 'function' ? (v as THREE.Vector3).toArray() : '')
    root.updateMatrixWorld(true)
    for (const { path, o } of shownOf(root)) {
      h.update(`${path} ${o.renderOrder} ${o.geometry.drawRange.start} ${o.geometry.drawRange.count} `)
      bytes(o.matrixWorld.elements)
      for (const [name, a] of Object.entries(o.geometry.attributes)) { h.update(name); bytes((a as THREE.BufferAttribute).array) }
      const m = o as unknown as THREE.InstancedMesh
      if (m.isInstancedMesh) { h.update(`pieces ${m.count} `); bytes((m.instanceMatrix.array as Float32Array).subarray(0, m.count * 16)); if (m.instanceColor) bytes(m.instanceColor.array) }
      for (const x of Array.isArray(o.material) ? o.material : [o.material]) {
        const s = x as THREE.MeshPhysicalMaterial & THREE.ShaderMaterial
        h.update(JSON.stringify([s.type, s.opacity, s.transparent, s.visible, s.depthTest, s.depthWrite, s.side, s.blending, plain(s.color), plain(s.emissive), s.emissiveIntensity ?? '', s.envMapIntensity ?? '', s.roughness ?? '', s.metalness ?? '']))
        if (s.uniforms) for (const [name, u] of Object.entries(s.uniforms)) h.update(`${name} ${JSON.stringify(plain((u as { value: unknown }).value))} `)
      }
    }
    return h.digest('hex')
  }
  it('hands the same numbers and keeps the same balls on 3186 after 1828, moment by moment, as on 3186 alone', { timeout: 300000 }, () => {
    // (Smoke on the running frame and the glass's moment handed in, a few frames before 21.1: on 1828 the left pane's glass is in the air.)
    const w = wreck53(CLOCK, { glass: 1824 }, { smoke: 'runs' }), part = w.parts[PART53]!
    const slabs = Array.from({ length: 9 }, () => new THREE.Matrix4())
    wreckRoomIs(() => ({ kit: kit(), slabs }))
    let a: THREE.Object3D | null = null, b: THREE.Object3D | null = null, c: THREE.Object3D | null = null
    try {
      // (`acted`: the frame the wreck is of on the setting pose and on each moment, where it is not the picture's own.)
      const frame = (root: THREE.Object3D, n: number, acted: readonly number[] = [n, ...MOMENTS.map((m) => n + m)]): { handed: string; balls: string[] }[] => {
        part.pose!(root, w.shape(acted[0]!, n), {} as never)
        return MOMENTS.map((m, k) => { part.pose!(root, w.shape(acted[k + 1]!, n + m), {} as never); const sum = handed(root); draw(root); return { handed: sum, balls: balls(root) } })
      }
      const name = (line: string): string => line.slice(0, line.indexOf(' '))
      // (How many things two moments both show, and how many of those keep another ball on the later one.)
      const moved = (was: readonly string[], now: readonly string[]): { both: number; others: number } => {
        const kept = new Map(was.map((line) => [name(line), line]))
        let both = 0, others = 0
        for (const line of now) { const old = kept.get(name(line)); if (old !== undefined) { both++; if (old !== line) others++ } }
        return { both, others }
      }
      // (How many shown meshes of pieces keep a ball that is not the one their pieces would be given now. The kept ball is put back.)
      const flown = (root: THREE.Object3D): number => {
        let n = 0
        for (const { o } of shownOf(root)) {
          const m = o as unknown as THREE.InstancedMesh
          if (!m.isInstancedMesh) continue
          const was = m.boundingSphere!.clone()
          m.boundingSphere = null
          m.computeBoundingSphere()
          if (m.boundingSphere!.center.distanceTo(was.center) > 1e-3) n++
          m.boundingSphere = was
        }
        return n
      }
      a = part.make(w.shape(0), {} as never)
      b = part.make(w.shape(0), {} as never)
      c = part.make(w.shape(0), {} as never)
      // A body just made keeps no ball round any mesh of pieces: a page made new starts from none.
      let many = 0
      for (const root of [a, b, c]) root.traverse((o) => { const m = o as THREE.InstancedMesh; if (m.isInstancedMesh) { many++; expect(m.boundingSphere).toBe(null) } })
      expect(many).toBeGreaterThan(100)
      // 1828 in the run. Its second moment keeps the first moment's balls, though the glass has flown on: reckoned again there, some would be others.
      const early = frame(a, 1828)
      expect(moved(early[0]!.balls, early[1]!.balls).both).toBeGreaterThan(100)
      expect(moved(early[0]!.balls, early[1]!.balls).others).toBe(0)
      expect(flown(a)).toBeGreaterThan(0)
      // 3186 after it in the run, against 3186 alone.
      const late = frame(a, 3186), alone = frame(b, 3186)
      expect(late.length).toBe(MOMENTS.length)
      late.forEach((x, k) => {
        expect([k, x.handed]).toEqual([k, alone[k]!.handed])
        expect(x.balls).toEqual(alone[k]!.balls)
      })
      // And the test can fail: the balls 1828 leaves are not all 3186's own, so a body that threw none away would keep some of them.
      expect(moved(early[1]!.balls, late[0]!.balls).others).toBeGreaterThan(0)
      // A FRAME WHERE THE WRECK'S OWN FRAME IS NOT THE PICTURE'S: the wreck's stands still and then catches up in parts of a frame, so its first pose is not on
      // a whole number and a whole number is passed between two drawn moments. The picture's own frame, handed beside it, is what tells the frame apart: next in
      // the run against alone, moment by moment; and the later moment keeps the earlier one's balls, in the run and alone.
      const held = [4060.9, 4060.95, 4061.2]
      const stopped = frame(a, 4080, held), fresh = frame(c, 4080, held)
      stopped.forEach((x, k) => {
        expect([k, x.handed]).toEqual([k, fresh[k]!.handed])
        expect(x.balls).toEqual(fresh[k]!.balls)
      })
      for (const x of [stopped, fresh]) { expect(moved(x[0]!.balls, x[1]!.balls).both).toBeGreaterThan(100); expect(moved(x[0]!.balls, x[1]!.balls).others).toBe(0) }
      // And that can fail too: the same with the wreck's frame passing 1828 between the two drawn moments, the glass in the air. The later moment keeps the
      // earlier one's balls though some would be others if reckoned again there: a body that told frames apart by the wreck's frame would have reckoned them again.
      const flying = frame(c, 4081, [1827.9, 1827.95, 1828.2])
      expect(moved(flying[0]!.balls, flying[1]!.balls).both).toBeGreaterThan(100)
      expect(moved(flying[0]!.balls, flying[1]!.balls).others).toBe(0)
      expect(flown(c)).toBeGreaterThan(0)
    } finally { wreckRoomIs(null); setFilmFrame(null); for (const root of [a, b, c]) if (root) part.drop?.(root) }
  })
  it('writes the frame it is of as the shape\'s last number, and the picture\'s own frame there where one is handed', () => {
    const w = wreck53(CLOCK), on = wreck53(CLOCK, { glass: 1824 }, { smoke: 'runs' })
    for (const n of [0, 517.125, 1828, 3186.375]) {
      for (const x of [w, on]) { const v = x.shape(n).v!; expect(v[v.length - 1]).toBe(n); expect(x.shape(n, 77).v!.slice(0, -1)).toEqual(v.slice(0, -1)); expect(x.shape(n, 77).v![v.length - 1]).toBe(77) }
    }
  })
})
