// The machine struck in bars 29 and 30 of the 53-bar cut (src/scenes/fight/kit/machine-even.ts). Proved by numbers, on the posed figure and on the
// file's own laws; nothing here is drawn. The clock handed in is a stand-in for the 53-bar cut's: its bars 29 to 32 play what bars 25 to 28 of the
// 55-bar cut play, a whole number of frames later (the four bars the new cut has more before them), so every place is asked by bar and beat.
// With ZZ_OUT set the rows about each blow are written to that file (for a report; never kept in the tree).
import './setup'
import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { PILLARS } from '../src/arena/layout'
import { makeBoss } from '../src/boss/look1/index'
import * as cut55 from '../src/scenes/fight/clock'
import { act, pointOf } from '../src/scenes/fight/kit/machine-acts'
import { EVEN, EVEN_POINTS, EVEN_STRUCK, FOOTHOLD, evenBody, evenHull, evenSkids, evenStance, machineEven, type Beats, type V3 } from '../src/scenes/fight/kit/machine-even'
import type { Machine } from '../src/scenes/fight/kit/machine-stand'
import { machineStates } from '../src/scenes/fight/kit/machine-states'
import * as before from '../src/scenes/fight/s3-bars-017-024/machine'

const MORE = cut55.at('13.1') - cut55.at('9.1')
const old = (name: string): string => { const [bar, beat] = name.split('.'); return `${Number(bar) - 4}.${beat}` }
const clock: Beats = { at: (name) => cut55.at(old(name)) + MORE, today: (frame) => ({ frame: frame - MORE }) }
const FROM = clock.at('29.1'), UNTIL = clock.at('31.1')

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

describe('the machine of bars 29 and 30, its switch off', () => {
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
    vi.doMock('../src/scenes/fight/kit/machine-even', () => ({ parts: undefined }))
    const without = await digest()
    vi.doUnmock('../src/scenes/fight/kit/machine-even')
    vi.resetModules()
    expect(withIt).toBe(without)
    expect(withIt).toMatch(/^[0-9a-f]{64}$/)
  }, 240000)
})

describe('the machine of bars 29 and 30, its moves by numbers', () => {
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
    for (let n = FROM; n < UNTIL; n++) {
      const b = evenBody(clock, n)
      expect(evenBody(clock, n)).toEqual(b)
      expect(evenStance(clock, n)).toEqual(evenStance(clock, n))
      expect(b.lean > 0, `frame ${n} leans`).toBe(n < clock.at('30.2'))
      expect(b.lean).toBeLessThanOrEqual(1)
      // no point of the hull goes further in a frame than the fastest thing in these bars, the first frame of the last skid and its jolt
      for (const name of ['chin', 'eye', 'face'] as const) expect(far(point(n, name), point(n - 1, name)), `frame ${n} ${name}`).toBeLessThan(45)
    }
    expect(evenBody(clock, FROM - 30)).toEqual(evenBody(clock, FROM))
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
    for (let n = FROM; n < UNTIL; n++) {
      for (const [i, p] of posed(n).feet.entries()) {
        for (const q of PILLARS) expect(Math.abs(p[0] - q.x) <= 38 && Math.abs(p[1] - q.y) <= 38, `frame ${n} foot ${i} in the plate of ${q.id}`).toBe(false)
        expect(Math.abs(p[0] - 960) <= 135 && Math.abs(p[1] - 960) <= 33, `frame ${n} foot ${i} in the pit`).toBe(false)
        expect(p[0] > 0 && p[0] < 1920 && p[1] > 0 && p[1] < 1152, `frame ${n} foot ${i} on the floor`).toBe(true)
        // no foot is ever higher than a step lifts it
        expect(p[2], `frame ${n} foot ${i} height`).toBeLessThan(30)
      }
    }
  }, 240000)

  it('stands at the end of bar 30 four footholds back and a step to its left, level and risen, all four feet on the floor', () => {
    const b = evenBody(clock, UNTIL)
    expect(b).toMatchObject({ x: 700 + 4 * FOOTHOLD, y: 567, heading: Math.PI, lean: 0, tip: [0, 0], shove: { x: 0, y: 0 } })
    expect(b.sag).toBeCloseTo(0, 6)
    for (const p of posed(UNTIL).feet) expect(Math.abs(p[2])).toBeLessThan(0.5)
    // and so it stands, level, when the kick comes: the eye where it is at rest, a step to its left
    for (const p of posed(clock.at('30.2+')).feet) expect(Math.abs(p[2])).toBeLessThan(0.5)
    const eye = point(clock.at('30.2+'), 'eye')
    expect(eye[0]).toBeCloseTo(740 - 154, 6)
    expect(eye[1]).toBeCloseTo(567, 6)
    expect(eye[2]).toBeCloseTo(230, 6)
  })
})
