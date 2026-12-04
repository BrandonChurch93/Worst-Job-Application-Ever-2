// The machine struck and striking back in bars 29 to 32 of the 53-bar cut (src/scenes/fight/kit/machine-even.ts). Proved by numbers, on the posed figure and on the
// file's own laws; nothing here is drawn. The clock handed in is a stand-in for the 53-bar cut's: its bars 29 to 32 play what bars 25 to 28 of the
// 55-bar cut play, a whole number of frames later (the four bars the new cut has more before them), so every place is asked by bar and beat.
// With ZZ_OUT set the rows about each blow are written to that file (for a report; never kept in the tree).
import './setup'
import { createHash } from 'node:crypto'
import { appendFileSync, writeFileSync } from 'node:fs'
import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { PILLARS } from '../src/arena/layout'
import { makeBoss } from '../src/boss/look1/index'
import * as cut55 from '../src/scenes/fight/clock'
import { atOf } from '../src/scenes/fight/contract'
import { act, pointOf } from '../src/scenes/fight/kit/machine-acts'
import { EVEN, EVEN_POINTS, EVEN_STRIKES, EVEN_STRUCK, FOOTHOLD, evenBody, evenFire, evenHull, evenRockets, evenSkids, evenSole, evenStance, evenStrikes, machineEven, type Beats, type V3 } from '../src/scenes/fight/kit/machine-even'
import type { Machine } from '../src/scenes/fight/kit/machine-stand'
import { machineStates } from '../src/scenes/fight/kit/machine-states'
import * as before from '../src/scenes/fight/s3-bars-017-024/machine'

const MORE = cut55.at('13.1') - cut55.at('9.1')
const old = (name: string): string => { const [bar, beat] = name.split('.'); return `${Number(bar) - 4}.${beat}` }
const clock: Beats = { at: (name) => cut55.at(old(name)) + MORE, today: (frame) => ({ frame: frame - MORE }) }
// The bars keyed; the frames the laws of the struck hull are held on (to the beat its walk starts); the frame its own blow is up from.
const FROM = clock.at('29.1'), END = clock.at('33.1'), UNTIL = clock.at('31.2'), UP = clock.at('32.2')

// The figure, posed as a cell poses it, and read: a point fixed to the hull (by its place at rest) and the four feet, page pixels and height.
let kept: Machine | null = null
const machine = (): Machine => {
  if (!kept) { const look = makeBoss(), group = new THREE.Group(); group.add(look.object); kept = { look, states: machineStates(look.object), group } }
  return kept
}
const fresh = (): Machine => { const m = machine(); m.group.position.set(0, 0, 0); m.group.rotation.set(0, 0, 0); return m }
const hull = (): THREE.Object3D => machine().look.object.getObjectByName('boss-button')!.parent!
const page = (v: THREE.Vector3): V3 => [v.x + 960, 540 - v.y, v.z]
const REST = { x: 700, y: 535, heading: Math.PI }
const fixed = new Map<string, THREE.Vector3>()
const fix = (p: readonly number[]): THREE.Vector3 => {
  const key = p.join()
  if (!fixed.has(key)) {
    act(cut55.at('25.1'), fresh(), REST)
    machine().group.updateMatrixWorld(true)
    const at = pointOf(REST, p[0]!, p[1]!, p[2]!)
    fixed.set(key, new THREE.Vector3(at.x - 960, 540 - at.y, p[2]!).applyMatrix4(hull().matrixWorld.clone().invert()))
  }
  return fixed.get(key)!
}
const POINTS: readonly (readonly number[])[] = [EVEN_POINTS.chin, EVEN_POINTS.eye, EVEN_POINTS.face, [0, 0, 57], [-150, 90, 100], [60, -110, 30]]
for (const p of POINTS) fix(p)
const read = (): { points: V3[]; feet: V3[] } => {
  machine().group.updateMatrixWorld(true)
  return {
    points: POINTS.map((p) => page(fix(p).clone().applyMatrix4(hull().matrixWorld))),
    feet: [0, 1, 2, 3].map((i) => page(machine().look.object.getObjectByName(`foot.${i}`)!.getWorldPosition(new THREE.Vector3())))
  }
}
const posed = (n: number): { points: V3[]; feet: V3[] } => {
  EVEN.on = true
  try { machineEven(clock)!.pose(n, fresh()) } finally { EVEN.on = false }
  return read()
}
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)
const point = (n: number, name: keyof typeof EVEN_POINTS): V3 => { const p = EVEN_POINTS[name]; return evenHull(clock, n, p[0], p[1], p[2]) }

describe('the machine of bars 29 to 32, its switch off', () => {
  it('is off as committed, and off it gives a cell nothing', () => {
    expect(EVEN.on).toBe(false)
    expect(machineEven(clock)).toBeNull()
  })

  it('leaves every frame of the scene as it is without the file: the same hash with the file and with an empty file in its place', async () => {
    const digest = async (): Promise<string> => {
      const { scene } = await import('../src/scenes/fight')
      const h = createHash('sha256')
      for (let n = 0; n < scene.frames; n++) h.update(JSON.stringify(scene.frameAt(n)))
      h.update(JSON.stringify(scene.frameAt(FROM + 0.5)))
      return h.digest('hex')
    }
    const withIt = await digest()
    vi.resetModules()
    // the empty file: every name the file gives, and the one name every kit file is asked for, is there and holds nothing, so whoever reads a
    // name off it finds none and does without
    vi.doMock('../src/scenes/fight/kit/machine-even', async () => Object.fromEntries(Object.keys(await vi.importActual<Record<string, unknown>>('../src/scenes/fight/kit/machine-even')).concat('parts').map((name) => [name, undefined])))
    const without = await digest()
    vi.doUnmock('../src/scenes/fight/kit/machine-even')
    vi.resetModules()
    expect(withIt).toBe(without)
    expect(withIt).toMatch(/^[0-9a-f]{64}$/)
  }, 240000)
})

describe('the machine of bars 29 and 30, struck: its moves by numbers', () => {
  it('comes in as the bars before leave it: on the bar line every point of the hull and every foot is where the cell before has them', () => {
    const last = cut55.at('25.1') - 1
    before.pose(last, fresh())
    const was = read(), now = posed(FROM)
    now.points.forEach((p, i) => expect(far(p, was.points[i]!), `point ${i}`).toBeLessThan(0.5))
    now.feet.forEach((p, i) => expect(far(p, was.feet[i]!), `foot ${i}`).toBeLessThan(0.5))
    expect(before.stand(last).x).toBeCloseTo(evenBody(clock, FROM).x, 6)
    expect(before.stand(last).y).toBeCloseTo(evenBody(clock, FROM).y, 6)
  })

  it('is where its laws say on every frame and half frame: the points his blows land on within a pixel and a half of the posed figure, any point of the hull within two', () => {
    const worst = POINTS.map(() => 0)
    for (let n = FROM; n < UNTIL; n += 0.5) {
      const got = posed(n).points
      POINTS.forEach((p, i) => { const d = far(got[i]!, evenHull(clock, n, p[0]!, p[1]!, p[2]!)); worst[i] = Math.max(worst[i]!, d); expect(d, `frame ${n} point ${i}`).toBeLessThan(i < 3 ? 1.5 : 2) })
    }
    if (process.env.ZZ_OUT) console.log('LAWS worst pixels by point', worst.map((d) => d.toFixed(3)).join(' '))
    expect(Math.max(...worst)).toBeGreaterThan(0)
  }, 240000)

  it('is a plain function of the frame and moves as one track; it leans from the bar line to the beat it comes level on, and never after', () => {
    for (let n = FROM; n < END; n++) {
      const b = evenBody(clock, n)
      expect(evenBody(clock, n)).toEqual(b)
      expect(evenStance(clock, n)).toEqual(evenStance(clock, n))
      expect(b.lean > 0, `frame ${n} leans`).toBe(n < clock.at('30.2'))
      expect(b.lean).toBeLessThanOrEqual(1)
      // no point of the hull goes further in a frame than the fastest thing in these bars, the first frame of the last skid and its jolt
      for (const name of ['chin', 'eye', 'face'] as const) expect(far(point(n, name), point(n - 1, name)), `frame ${n} ${name}`).toBeLessThan(45)
    }
    expect(evenBody(clock, FROM - 30)).toEqual(evenBody(clock, FROM))
    expect(evenBody(clock, END + 30)).toEqual(evenBody(clock, END))
  })

  it('answers each of his blows: still or reeling slowly before it, gone on the frame after it at least three times as fast, away from him, and no two answers alike', () => {
    const rows: string[] = []
    const tracks: string[] = []
    for (const s of EVEN_STRUCK) {
      const c = clock.at(s.at), at = (k: number): V3 => point(c + k, s.point), speed = (k: number): number => far(at(k), at(k - 1))
      rows.push(`${s.at} (frame ${c}), the ${s.point}: ${s.answer}`)
      for (let k = -3; k <= 3; k++) rows.push(`  ${k < 0 ? k : `+${k}`}  (${at(k)[0].toFixed(1)}, ${at(k)[1].toFixed(1)}) ${at(k)[2].toFixed(1)} up   ${speed(k).toFixed(1)} a frame`)
      // on the contact frame it has not moved yet: his blow lands on the place the frame before shows
      expect(speed(0), s.at).toBeLessThan(2.5)
      expect(speed(-1), s.at).toBeLessThan(2.5)
      expect(speed(1), s.at).toBeGreaterThan(8)
      expect(speed(1), s.at).toBeGreaterThanOrEqual(3 * Math.max(speed(-1), speed(0)))
      // he comes from the side it faces: away is back along its own line (page x grows, it faces page-left)
      expect(at(1)[0] - at(0)[0], s.at).toBeGreaterThan(4)
      expect(at(2)[0] - at(0)[0], s.at).toBeGreaterThan(at(1)[0] - at(0)[0])
      tracks.push([1, 2, 3, 6, 10].map((k) => at(k).map((v, i) => Math.round(v - at(0)[i]!)).join(',')).join(' | '))
    }
    expect(new Set(tracks).size).toBe(EVEN_STRUCK.length)
    expect(new Set(EVEN_STRUCK.map((s) => s.answer)).size).toBe(EVEN_STRUCK.length)
    // the three fists knock it less far each time
    const gone = ['29.3+', '29.4', '29.4+'].map((beat) => point(clock.at(beat) + 2, 'face')[0] - point(clock.at(beat), 'face')[0])
    expect(gone[0]!).toBeGreaterThan(gone[1]!)
    expect(gone[1]!).toBeGreaterThan(gone[2]!)
    // and no foot moves from the end of the first skid to the beat it starts to come level on
    const planted = posed(clock.at('29.1') + 10).feet
    for (let n = clock.at('29.1') + 10; n <= clock.at('30.1'); n++) posed(n).feet.forEach((p, i) => expect(far(p, planted[i]!), `frame ${n} foot ${i}`).toBeLessThan(2.5))
    if (process.env.ZZ_OUT) writeFileSync(process.env.ZZ_OUT, rows.join('\n') + '\n')
  })

  it('skids whole footholds on scraping feet: fastest on the frame after the blow, dead when it ends, and then it stands where the skid left it', () => {
    const skids = evenSkids(clock)
    expect(skids.map((s) => s.at)).toEqual(['29.1', '30.2+'])
    expect(skids[1]!.until).toBe(clock.at('30.3'))
    for (const s of skids) {
      expect(s.until - s.from).toBeLessThanOrEqual(15)
      expect(Math.abs(s.by.x) % FOOTHOLD).toBe(0)
      expect(Math.abs(s.by.y) % FOOTHOLD).toBe(0)
      const gone = (k: number): number => { const b = evenBody(clock, s.from + k); return Math.hypot(b.shove.x, b.shove.y) }
      let fastest = 0
      for (let k = 1; k < s.until - s.from; k++) { const v = gone(k) - gone(k - 1); if (k === 1) fastest = v; else expect(v).toBeLessThan(fastest) }
      expect(fastest).toBeGreaterThan(3 * (Math.hypot(s.by.x, s.by.y) - gone(s.until - s.from - 1)))
      // the feet scrape with the body: on each frame of the skid every foot is its place at the start and the shove
      const start = posed(s.from).feet
      start.forEach((p, i) => { expect(Math.hypot(p[0] - s.feet[i]!.from.x, p[1] - s.feet[i]!.from.y), `foot ${i} at the start`).toBeLessThan(2) })
      for (let k = 1; k < s.until - s.from; k++) {
        const b = evenBody(clock, s.from + k), now = posed(s.from + k).feet
        now.forEach((p, i) => expect(Math.hypot(p[0] - start[i]![0] - b.shove.x, p[1] - start[i]![1] - b.shove.y), `foot ${i} frame ${k}`).toBeLessThan(2))
      }
      // the frame it ends on, the stance has moved and the shove is gone: no foot jumps
      const last = posed(s.until - 0.01).feet, stood = posed(s.until).feet
      stood.forEach((p, i) => { expect(far(p, last[i]!), `foot ${i} at the end`).toBeLessThan(2); expect(Math.hypot(p[0] - s.feet[i]!.to.x, p[1] - s.feet[i]!.to.y)).toBeLessThan(2) })
      expect(evenBody(clock, s.until).shove).toEqual({ x: 0, y: 0 })
    }
  })

  it('keeps every foot on the floor, out of every pillar\'s plate and out of the pit, on every frame', () => {
    const holes = evenRockets(clock).filter((r) => r.hole)
    for (let n = FROM; n <= END; n++) {
      for (const [i, p] of posed(n).feet.entries()) {
        for (const q of PILLARS) expect(Math.abs(p[0] - q.x) <= 38 && Math.abs(p[1] - q.y) <= 38, `frame ${n} foot ${i} in the plate of ${q.id}`).toBe(false)
        expect(Math.abs(p[0] - 960) <= 135 && Math.abs(p[1] - 960) <= 33, `frame ${n} foot ${i} in the pit`).toBe(false)
        expect(p[0] > 0 && p[0] < 1920 && p[1] > 0 && p[1] < 1152, `frame ${n} foot ${i} on the floor`).toBe(true)
        // no foot is ever higher than a step lifts it, but the one that is raised to strike
        if (i !== 1 || n < UP) expect(p[2], `frame ${n} foot ${i} height`).toBeLessThan(30)
        // no foot comes within 70 pixels of the middle of the hole the floor already has under the hull, struck, skidding, walking or striking
        expect(Math.hypot(p[0] - 773, p[1] - 460), `frame ${n} foot ${i} by the old hole`).toBeGreaterThanOrEqual(70)
        // and no foot is set down within 60 pixels of the middle of a hole a rocket has opened
        if (p[2] < 6) for (const r of holes) if (n >= r.lands) expect(Math.hypot(p[0] - r.to.x, p[1] - r.to.y), `frame ${n} foot ${i} by the hole at ${r.to.x},${r.to.y}`).toBeGreaterThanOrEqual(60)
      }
    }
  }, 240000)

  it('stands after the long skid four footholds back and a step to its left, level and risen, all four feet on the floor', () => {
    const STOOD = clock.at('30.4')
    const b = evenBody(clock, STOOD)
    expect(b).toMatchObject({ x: 700 + 4 * FOOTHOLD, y: 567, heading: Math.PI, lean: 0, tip: [0, 0], shove: { x: 0, y: 0 } })
    expect(b.sag).toBeCloseTo(0, 6)
    for (const p of posed(STOOD).feet) expect(Math.abs(p[2])).toBeLessThan(0.5)
    // and so it stands, level, when the kick comes: the eye where it is at rest, a step to its left
    for (const p of posed(clock.at('30.2+')).feet) expect(Math.abs(p[2])).toBeLessThan(0.5)
    const eye = point(clock.at('30.2+'), 'eye')
    expect(eye[0]).toBeCloseTo(740 - 154, 6)
    expect(eye[1]).toBeCloseTo(567, 6)
    expect(eye[2]).toBeCloseTo(230, 6)
  })
})

describe('the machine of bars 30 to 32, striking back: its moves by numbers', () => {
  const rockets = evenRockets(clock)
  it('opens the bay on its back before the first rocket, never far enough to show what lies under the lid, and shuts it behind the last', () => {
    const first = Math.min(...rockets.map((r) => r.leaves)), last = Math.max(...rockets.map((r) => r.leaves))
    for (let n = FROM; n <= END; n++) {
      const t = evenBody(clock, n).turret
      expect(t, `frame ${n}`).toBeLessThanOrEqual(0.14)
      if (n < clock.at('30.4') || n >= last + 1 + 4) expect(t, `frame ${n} shut`).toBe(0)
      if (n >= first && n <= last) expect(t, `frame ${n} open`).toBeCloseTo(0.14, 6)
      expect(evenStance(clock, n).turret ?? 0).toBe(t)
    }
    // the hull is braced low and the eye is up while it fires, and both are back when the lid is shut and the walk starts
    expect(evenBody(clock, first).sag).toBeGreaterThan(6)
    expect(evenBody(clock, first).eye).toBeGreaterThan(evenBody(clock, clock.at('30.4')).eye)
    expect(evenBody(clock, clock.at('31.2')).sag).toBeCloseTo(0, 6)
  })

  it('fires thirteen rockets one after another from the open bay: twelve come down on the room on their frames and places, the last on him', () => {
    expect(rockets.length).toBe(13)
    const mouth = pointOf({ x: 860, y: 567, heading: Math.PI }, -147, 0, 66)
    rockets.forEach((r, i) => {
      expect(r.leaves).toBe(clock.at('30.4+') + i)
      expect(r.from).toEqual(mouth)
      expect(r.lands - r.leaves).toBeGreaterThanOrEqual(15)
      // it is in the air between the two frames and nowhere before; it leaves the mouth going up, and comes down on its place
      const nose = (n: number): { x: number; y: number; z: number } | null => { const f = evenFire(clock, n).filter((x) => x.kind === 'puff' && x.r === 8); const own = rockets.filter((q) => q.leaves < n && q.lands > n).indexOf(r); return own < 0 ? null : (f[own] as { at: { x: number; y: number; z: number } }).at }
      const a = nose(r.leaves + 1)!, z = nose(r.lands - 1)!
      expect(Math.hypot(a.x - r.from.x, a.y - r.from.y)).toBeLessThan(150)
      expect(a.z).toBeGreaterThan(r.from.z + 40)
      expect(Math.hypot(z.x - r.to.x, z.y - r.to.y, z.z - r.to.z)).toBeLessThan(260)
    })
    const first = clock.at('31.1')
    expect(rockets.slice(0, 12).map((r) => [(r.lands - first) / 5, r.to.x, r.to.y, r.to.z, r.hole])).toEqual([
      [0, 1465, 563, 0, true], [2, 1782, 740, 0, true], [3, 408, 674, 0, true], [4, 521, 211, 0, true], [5, 77, 203, 0, true], [6, 1838, 237, 0, true],
      [7, 1318, 197, 0, true], [8, 1269, 716, 0, true], [9, 593, 228, 0, true], [10, 1831, 82, 0, true], [11, 82, 987, 0, true], [12, 1121, 474, 0, true]
    ])
    expect(rockets[11]!.lands).toBe(clock.at('31.3') + 3)
    // the hull has set off before that one comes down: on its landing frame the hull's rear edge is 90 pixels or more from it
    const then = evenBody(clock, rockets[11]!.lands)
    expect(rockets[11]!.to.x - (then.x + 228)).toBeGreaterThanOrEqual(90)
    expect(Math.abs(rockets[11]!.to.y - then.y)).toBeLessThan(222)
    expect(rockets[12]).toMatchObject({ lands: clock.at('31.4+'), to: { x: 483, y: 308, z: 60 }, hole: false })
    // nothing burns before the first leaves, the fire never asks for more than six lights, and the last leaves no mark in the air
    expect(evenFire(clock, clock.at('30.4+') - 1)).toEqual([])
    for (let n = FROM; n <= END; n++) expect(evenFire(clock, n).filter((f) => f.kind === 'glow').length, `frame ${n}`).toBeLessThanOrEqual(6)
    expect(evenFire(clock, rockets[12]!.lands + 30).filter((f) => f.kind === 'puff' && f.flat !== undefined && f.at.z < 70 && f.colour[0] < 0.1)).toEqual([])
    expect(evenFire(clock, rockets[12]!.lands + 1).length).toBeGreaterThan(0)
  })

  it('walks out under its own rockets to the stand of its own blow, under the built pace, facing the same way, and stands there on four flat feet before the foot goes up', () => {
    const off = clock.at('31.2'), there = clock.at('32.1')
    expect(evenBody(clock, off)).toMatchObject({ x: 860, y: 567, walked: 0 })
    for (let n = off + 1; n <= UP; n++) {
      const a = evenBody(clock, n - 1), b = evenBody(clock, n)
      expect(Math.hypot(b.x - a.x, b.y - a.y), `frame ${n}`).toBeLessThanOrEqual(3.9)
      expect(b.heading).toBe(Math.PI)
      expect(b.walked).toBeGreaterThanOrEqual(a.walked)
    }
    for (const n of [there, UP]) {
      const b = evenBody(clock, n)
      expect(b).toMatchObject({ x: 660, y: 704, heading: Math.PI })
      expect(b.walked).toBeCloseTo(Math.hypot(200, 137), 3)
    }
    for (let n = there; n < UP; n++) for (const p of posed(n).feet) expect(Math.abs(p[2]), `frame ${n}`).toBeLessThan(1)
    // the legs go from the walk's to the blow's own without a jump
    const was = posed(UP - 1).feet, now = posed(UP).feet
    now.forEach((p, i) => expect(far(p, was[i]!), `foot ${i}`).toBeLessThan(2))
  })

  it('slams: the foot is up and still through the wait, falls in two frames, the first of them on him in the air, and then rests on him over the floor', () => {
    const c = clock.at('32.4+'), foot = (n: number): V3 => posed(n).feet[1]!, rows: string[] = []
    // the law of the foot is the posed figure's foot on every whole frame: closely from the wait on, roughly while it rises on legs still coming from the walk
    for (let n = UP; n <= END; n++) expect(far(evenSole(clock, n)!, foot(n)), `frame ${n}`).toBeLessThan(n >= UP + 10 ? 1.5 : 7)
    expect(evenSole(clock, UP - 1)).toBeNull()
    const top = foot(clock.at('32.3'))
    expect(top[2]).toBeGreaterThan(115)
    for (let n = clock.at('32.3'); n < c; n++) expect(far(foot(n), top), `frame ${n} waits`).toBeLessThan(0.01)
    // the contact frame: the sole over him in the air, already falling; the frame after it is down on him, its middle 36 over the floor (he lies
    // under it), going faster than it came; and it does not move again
    const on = foot(c), down = foot(c + 1)
    expect(Math.hypot(on[0] - 470, on[1] - 527)).toBeLessThan(1.5)
    expect(Math.abs(on[2] - 89)).toBeLessThan(1.5)
    expect(far(on, top)).toBeGreaterThan(25)
    expect(Math.hypot(down[0] - 454, down[1] - 548)).toBeLessThan(1.5)
    expect(Math.abs(down[2] - 36)).toBeLessThan(0.25)
    expect(Math.abs(evenSole(clock, c + 1)![2] - 36)).toBeLessThan(0.25)
    expect(far(down, on)).toBeGreaterThan(1.5 * far(on, top))
    for (let n = c + 1; n <= END; n++) expect(far(foot(n), down), `frame ${n} pins`).toBeLessThan(0.01)
    rows.push(`the pin, frame ${c + 1} to ${END}: the sole (${down[0].toFixed(1)}, ${down[1].toFixed(1)}) ${down[2].toFixed(1)} up; ${far(on, top).toFixed(1)} a frame into the contact, ${far(down, on).toFixed(1)} on the frame after`)
    // the lamps of the legs and the eye rise through the wait and are at rest on the frame after the contact
    const lit = (n: number): number => evenBody(clock, n).lamps[0]!
    expect(lit(clock.at('32.3'))).toBe(1)
    expect(lit(c)).toBeGreaterThan(1.7)
    expect(evenBody(clock, c).eye).toBeGreaterThan(evenBody(clock, clock.at('32.3')).eye + 0.9)
    expect(lit(c + 1)).toBe(1)
    for (let n = clock.at('32.3') + 1; n <= c; n++) expect(lit(n)).toBeGreaterThanOrEqual(lit(n - 1))
    // what the file says of its own blows is what is so
    expect(EVEN_STRIKES.map((s) => s.at)).toEqual(['31.4+', '32.4+'])
    const said = evenStrikes(clock)
    expect(said[0]).toMatchObject({ frame: clock.at('31.4+'), on: [483, 308, 60] })
    expect(far(said[1]!.on, on)).toBeLessThan(1.5)
    rows.push(`32.4+ (frame ${c}), its slam: the foot waits, falls on him in the air, and is down on the frame after`)
    for (let k = -3; k <= 3; k++) { const p = foot(c + k); rows.push(`  ${k < 0 ? k : `+${k}`}  (${p[0].toFixed(1)}, ${p[1].toFixed(1)}) ${p[2].toFixed(1)} up   ${far(p, foot(c + k - 1)).toFixed(1)} a frame`) }
    if (process.env.ZZ_OUT) appendFileSync(process.env.ZZ_OUT, rows.join('\n') + '\n')
  }, 240000)

  it('is drawn on the one body of the new count: its draw pushes the two shapes of that body with the frame, and the parts it gives are the same two', () => {
    EVEN.on = true
    try {
      const m = machineEven(clock)!, out: { part?: string; v?: number[] }[] = []
      m.draw(atOf(UP), out as never)
      expect(out.map((s) => [s.part, s.v])).toEqual([['fight-machine-53', [UP]], ['fight-machine-fire-53', [UP]]])
      expect(Object.keys(m.parts).sort()).toEqual(['fight-machine-53', 'fight-machine-fire-53'])
      expect(m.fire(clock.at('31.1'))).toEqual(evenFire(clock, clock.at('31.1')))
      expect(m.rockets.length).toBe(13)
      expect(m.sole(clock.at('32.3'))).toEqual(evenSole(clock, clock.at('32.3')))
    } finally { EVEN.on = false }
  })
})
