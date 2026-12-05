// The machine struck and striking back in bars 29 to 37 of the 53-bar cut (src/scenes/fight/kit/machine-even.ts). Proved by numbers, on the posed figure and on the
// file's own laws; nothing here is drawn. The clock handed in is a stand-in for the 53-bar cut's: its bars 29 to 32 play what bars 25 to 28 of the
// 55-bar cut play, a whole number of frames later (the four bars the new cut has more before them), and its bars 33 and 34 what bars 31 and 32
// play (two bars more), and its bars 35 to 37 what bars 34 to 36 play (one bar more), so every place is asked by bar and beat.
// With ZZ_OUT set the rows about each blow are written to that file (for a report; never kept in the tree).
import './setup'
import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { PILLARS } from '../src/arena/layout'
import { makeBoss } from '../src/boss/look1/index'
import * as cut55 from '../src/scenes/fight/clock'
import { atOf } from '../src/scenes/fight/contract'
import { act, pointOf } from '../src/scenes/fight/kit/machine-acts'
import { EVEN, EVEN_POINTS, EVEN_RIDES, EVEN_STRIKES, EVEN_STRUCK, FOOTHOLD, evenBarrel, evenBody, evenBucks, evenDeck, evenFire, evenFootfalls, evenGutters, evenHelm, evenHull, evenLid, evenPlate, evenRockets, evenShots, evenSkids, evenSole, evenStamps, evenStance, evenStrikes, evenThrown, evenTorn, machineEven, type Beats, type EvenBody, type V3 } from '../src/scenes/fight/kit/machine-even'
import type { Machine } from '../src/scenes/fight/kit/machine-stand'
import { machineStates } from '../src/scenes/fight/kit/machine-states'
import * as before from '../src/scenes/fight/s3-bars-017-024/machine'

// [whole frames later, and the part of a frame the new cut's own map of the track lies off the old one's]
const MORE = [cut55.at('13.1') - cut55.at('9.1'), 0.1972] as const, LESS = [229, -0.4026] as const, LEAST = [114, 0.2972] as const, LATER = 33, LAST = 35
const old = (name: string): readonly [string, readonly [number, number]] => { const [bar, beat] = name.split('.'); return Number(bar) < LATER ? [`${Number(bar) - 4}.${beat}`, MORE] : Number(bar) < LAST ? [`${Number(bar) - 2}.${beat}`, LESS] : [`${Number(bar) - 1}.${beat}`, LEAST] }
const clock: Beats = { at: (name) => { const [was, more] = old(name); return Math.round(cut55.exact(was) + more[0] + more[1]) }, today: (frame) => ({ frame: frame - (frame < clock.at('33.1') ? MORE[0] : frame < clock.at('35.1') ? LESS[0] : LEAST[0]) }) }
// The bars keyed; the frames the laws of the struck hull are held on (to the beat its walk starts); the frame its own blow is up from.
const FROM = clock.at('29.1'), END = clock.at('35.1'), UNTIL = clock.at('31.1'), UP = clock.at('32.3')
// Bars 33 and 34: the foot is thrown off, the leg is blasted, the foot stamps; the cannon strikes, stops, and is torn off.
const HEAVED = clock.at('33.2+'), BLAST = clock.at('33.4'), STAMP = clock.at('33.4+'), STRIKES = clock.at('34.2+'), STOPS = STRIKES + 3, TEARS = clock.at('34.3')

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
// THE WHOLE BODY AS IT IS SEEN: the eight corners of every solid part of the posed figure that is shown, on the page (x, y, one after another).
// Lamps, glow and the floor's disc are not body. Between two frames: `stirs` is how far its fastest corner goes, `heft` how far the middle of
// all its corners goes (the whole bulk shifted, not a part of it).
const corner = new THREE.Vector3()
const seen = (n: number): Float32Array => {
  posed(n)
  const out: number[] = []
  machine().look.object.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh || mesh.geometry instanceof THREE.CircleGeometry) return
    const stuff = mesh.material as THREE.Material
    if (Array.isArray(stuff) || stuff.transparent || !(stuff instanceof THREE.MeshStandardMaterial)) return
    let shown = true
    for (let q: THREE.Object3D | null = mesh; q; q = q.parent) if (!q.visible) shown = false
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
    const b = mesh.geometry.boundingBox!
    for (let i = 0; i < 8; i++) { corner.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(mesh.matrixWorld); out.push(shown ? corner.x + 960 : NaN, shown ? 540 - corner.y : NaN) }
  })
  return Float32Array.from(out)
}
const stirs = (a: Float32Array, b: Float32Array): number => { let most = 0; for (let i = 0; i < a.length; i += 2) { const d = Math.hypot(b[i]! - a[i]!, b[i + 1]! - a[i + 1]!); if (d > most) most = d } return most }
const heft = (a: Float32Array, b: Float32Array): number => { let x = 0, y = 0, k = 0; for (let i = 0; i < a.length; i += 2) { if (Number.isNaN(a[i]!) || Number.isNaN(b[i]!)) continue; x += b[i]! - a[i]!; y += b[i + 1]! - a[i + 1]!; k++ } return Math.hypot(x, y) / k }
const point = (n: number, name: keyof typeof EVEN_POINTS): V3 => { const p = EVEN_POINTS[name]; return name === 'plate' ? evenPlate(clock, n) : evenHull(clock, n, p[0], p[1], p[2]) }

describe('the machine of bars 29 to 34, its switch off', () => {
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

  it('is a plain function of the frame and moves as one track; it leans from the bar line until it has fallen level, and never after', () => {
    for (let n = FROM; n < END; n++) {
      const b = evenBody(clock, n)
      expect(evenBody(clock, n)).toEqual(b)
      expect(evenStance(clock, n)).toEqual(evenStance(clock, n))
      expect(b.lean > 0, `frame ${n} leans`).toBe(n < clock.at('30.1') + 15)
      expect(b.lean).toBeLessThanOrEqual(1)
      // no point of the hull goes further in a frame than the fastest things in these bars: the head thrown by the last of the three fists, on
      // the frame after it; the head snapped over by the fists before; and later the hull coming down with its own stamping foot
      for (const name of ['chin', 'eye', 'face'] as const) expect(far(point(n, name), point(n - 1, name)), `frame ${n} ${name}`).toBeLessThan(n === clock.at('29.4+') + 1 ? 120 : n < UP ? 60 : 100)
    }
    // it is never asked to stand taller than it stands: the hull sinks on its legs and comes up to its standing height, no higher
    for (let n = FROM; n <= clock.at('37.3'); n++) expect(evenBody(clock, n).sag, `frame ${n} sinks`).toBeGreaterThanOrEqual(0)
    expect(evenBody(clock, FROM - 30)).toEqual(evenBody(clock, FROM))
    expect(evenBody(clock, clock.at('37.3') + 30)).toEqual(evenBody(clock, clock.at('37.3')))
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
      // he comes from the side it faces: away is back along its own line (page x grows, it faces page-left); the seat of the cannon is wrenched
      // the way the cannon goes, up and toward the nose
      const way = s.point === 'seat' ? 2 : 0, sign = s.point === 'seat' ? -1 : 1
      expect(at(1)[way] - at(0)[way], s.at).toBeGreaterThan(4)
      expect(at(2)[way] - at(0)[way], s.at).toBeGreaterThan(at(1)[way] - at(0)[way])
      expect(sign * (at(1)[0] - at(0)[0]), s.at).toBeGreaterThan(4)
      tracks.push([1, 2, 3, 6, 10].map((k) => at(k).map((v, i) => Math.round(v - at(0)[i]!)).join(',')).join(' | '))
    }
    expect(new Set(tracks).size).toBe(EVEN_STRUCK.length)
    expect(new Set(EVEN_STRUCK.map((s) => s.answer)).size).toBe(EVEN_STRUCK.length)
    // the three fists grow. The first snaps the helm over to one side on planted feet; the second snaps it over to the other side, further, and
    // drives the body a whole step; the third throws the whole body a step out past its footing, and it catches itself back on its stand
    const [one, two, three] = ['29.3+', '29.4', '29.4+'].map((beat) => clock.at(beat)) as [number, number, number]
    const snap = (c: number): number => point(c + 1, 'face')[1] - point(c, 'face')[1], goes = (c: number, k: number): number => evenBody(clock, c + k).y - evenBody(clock, c).y
    expect(-snap(one)).toBeGreaterThanOrEqual(20)
    expect(snap(two)).toBeGreaterThan(-snap(one))
    expect(goes(one, 12)).toBe(0)
    expect(goes(two, 12)).toBeGreaterThanOrEqual(30)
    expect(goes(three, 7)).toBeGreaterThan(goes(two, 12))
    expect(goes(three, 15)).toBeCloseTo(0, 6)
    // and the whole bulk of it answers on the frame after each fist, more each time: the third half again as much as the second, and more
    const bulk = [one, two, three].map((c) => heft(seen(c), seen(c + 1))) as [number, number, number]
    expect(bulk[0]).toBeGreaterThan(8)
    expect(bulk[1]).toBeGreaterThan(1.5 * bulk[0])
    expect(bulk[2]).toBeGreaterThanOrEqual(1.5 * bulk[1])
    for (const c of [one, two, three]) expect(heft(seen(c - 1), seen(c)), `frame ${c}`).toBeLessThan(1)
    // and the helm is thrown fastest by the third: 50 pixels and more on the frame after it, and slower on every frame after that one
    const sped = (c: number, k: number): number => far(point(c + k, 'face'), point(c + k - 1, 'face'))
    expect(sped(three, 1)).toBeGreaterThanOrEqual(50)
    expect(sped(three, 1)).toBeGreaterThan(Math.max(sped(one, 1), sped(two, 1)))
    expect(sped(three, 2)).toBeLessThan(sped(three, 1) / 2)
    expect(sped(three, 3)).toBeLessThan(sped(three, 2))
    rows.push(`the three fists: the helm's top goes ${snap(one).toFixed(1)}, ${snap(two).toFixed(1)} and ${snap(three).toFixed(1)} down the page on the frame after each; the body's place ${goes(one, 12).toFixed(1)}, ${goes(two, 12).toFixed(1)} and ${goes(three, 7).toFixed(1)} (and ${(goes(three, 15) - goes(three, 7)).toFixed(1)} back); its whole bulk ${bulk.map((v) => v.toFixed(1)).join(', ')} on the frame after each`)
    // its feet: each is on the floor at the height it rests at while the body is leaned, or lifted
    const skidded = clock.at('29.1') + 10, rest = posed(one).feet, level = clock.at('30.1'), kick = clock.at('30.2+')
    const lifted = (n: number): boolean[] => posed(n).feet.map((p, i) => p[2] - rest[i]![2] > 6)
    // while it reels: the hind foot and the forefoot it stands on leave their places once only, in its second buck; the other forefoot
    // leaves the floor three times (swaying, in its first buck, pawing), reaches, and comes down where it stood; and under the first fist no
    // foot moves at all
    const second = evenBucks(clock)[1]!
    let paws = 0, up = false, others = 0, off = false
    for (let n = skidded; n <= two; n++) {
      const f = posed(n).feet, l = lifted(n)
      // (a planted foot gives a third of a pixel for every pixel the body sways over it)
      if (n < second.from || n > second.down) for (const i of [1, 2]) expect(far(f[i]!, rest[i]!), `frame ${n} foot ${i}`).toBeLessThan(4)
      else expect(l[0] || l[3], `frame ${n}`).toBe(false)
      expect(l[1], `frame ${n}`).toBe(l[2])
      if (n >= one) expect(l, `frame ${n}`).toEqual([false, false, false, false])
      if (l[0] && !up) paws++
      if (l[1] && !off) others++
      up = l[0]!
      off = l[1]!
    }
    expect(paws).toBe(3)
    expect(others).toBe(1)
    for (const n of [clock.at('29.2'), one, two]) expect(far(posed(n).feet[0]!, rest[0]!), `frame ${n} foot 0`).toBeLessThan(2.5)
    // every footfall the file names is one: the foot is in the air a frame or two before, down on its frame, on the place named; and no foot
    // comes down that the file does not name (to the frame). Once it has begun to fall level a foot is up when it is well off the floor.
    const aloft = (n: number): boolean[] => (n < level ? lifted(n) : posed(n).feet.map((p) => p[2] > 8))
    const falls = evenFootfalls(clock).filter((f) => f.frame < UNTIL)
    for (const f of falls) {
      const p = posed(f.frame).feet[f.foot]!
      expect(aloft(f.frame - 1)[f.foot] || aloft(f.frame - 2)[f.foot], `frame ${f.frame} foot ${f.foot} was up`).toBe(true)
      if (f.frame > three + 15 && f.frame <= kick) expect(p[2], `frame ${f.frame} foot ${f.foot} is down`).toBeLessThan(3)
      expect(Math.hypot(p[0] - f.on.x, p[1] - f.on.y), `frame ${f.frame} foot ${f.foot}`).toBeLessThan(2.5)
      rows.push(`footfall: frame ${f.frame}, foot ${f.foot}, (${p[0].toFixed(1)}, ${p[1].toFixed(1)})`)
    }
    let was = aloft(skidded)
    for (let n = skidded + 1; n <= kick; n++) {
      const now = aloft(n)
      if (n !== level) now.forEach((l, i) => { if (was[i] && !l) expect(falls.some((f) => Math.abs(f.frame - n) <= 1 && f.foot === i), `frame ${n} foot ${i} comes down`).toBe(true) })
      was = now
    }
    // the second fist drives it a whole step: the near forefoot and the hind foot across from it are off the floor on the frame after the
    // fist, the other two follow, and every foot is set down a foothold to its left
    expect(lifted(two + 1)).toEqual([true, false, false, true])
    const before = posed(two).feet, after = posed(two + 9).feet
    for (const i of [0, 1, 2, 3]) { expect(after[i]![1] - before[i]![1], `foot ${i}`).toBeGreaterThan(FOOTHOLD - 4); expect(after[i]![1] - before[i]![1]).toBeLessThan(FOOTHOLD + 4) }
    expect(new Set(falls.filter((f) => f.frame > two && f.frame <= three).map((f) => f.frame)).size).toBe(2)
    // the third staggers it at once: the same two feet are off the floor on the frame after the fist; out and back it is four footfalls, every
    // foot lifted twice, and the body is back on its stand on the beat after
    expect(lifted(three + 1)).toEqual([true, false, false, true])
    expect(new Set(falls.filter((f) => f.frame > three && f.frame <= three + 15).map((f) => f.frame)).size).toBe(4)
    for (const i of [0, 1, 2, 3]) expect(falls.filter((f) => f.frame > three && f.frame <= three + 15 && f.foot === i).length, `foot ${i}`).toBe(2)
    expect(evenBody(clock, three + 15)).toMatchObject({ x: 740, y: 567 })
    // then it falls level, lunging half a stride forward onto two feet thrown out ahead, and steps back onto its stand before the kick comes
    const lunged = evenBody(clock, level + 20)
    expect(lunged).toMatchObject({ x: 740 - FOOTHOLD / 2, y: 567, lean: 0 })
    expect(new Set(falls.filter((f) => f.frame > three + 15 && f.frame < kick).map((f) => f.frame)).size).toBe(3)
    for (let n = kick - 2; n <= kick; n++) expect(evenBody(clock, n), `frame ${n}`).toMatchObject({ x: 740, y: 567, lean: 0 })
    if (process.env.ZZ_OUT) writeFileSync(process.env.ZZ_OUT, rows.join('\n') + '\n')
  })

  it('bucks twice under what hangs on to its crest: gathered low, then heaved three frames running, the second time harder and the other way over, a pair of feet off the floor each time, and whipped down as the second heave ends', () => {
    const bucks = evenBucks(clock), HOLD = [140, 0, 258] as const, rest = posed(clock.at('29.3+')).feet
    expect(bucks.map((b) => [b.from - clock.at('29.2'), b.until - clock.at('29.2')])).toEqual([[3, 5], [clock.at('29.2+') - clock.at('29.2') + 2, clock.at('29.2+') - clock.at('29.2') + 4]])
    const held = (n: number): V3 => evenHull(clock, n, HOLD[0], HOLD[1], HOLD[2]), goes = (n: number): number => far(held(n), held(n - 1))
    const lifted = (n: number): boolean[] => posed(n).feet.map((p, i) => p[2] - rest[i]![2] > 6)
    const hardest: number[] = [], bulks: number[] = []
    for (const [i, b] of bucks.entries()) {
      // gathered: the hull is lower and its nose further down on the frame before the heave than five frames before that, and all but still
      const low = evenBody(clock, b.from - 1), stood = evenBody(clock, b.from - 6)
      expect(low.sag - stood.sag, `buck ${i}`).toBeGreaterThanOrEqual(10)
      expect(low.tip[0], `buck ${i}`).toBeGreaterThan(stood.tip[0])
      expect(goes(b.from - 1), `buck ${i}`).toBeLessThan(5)
      // heaved: what is held goes up and back on each of the three frames, each of them at least five times as fast as the frame before the
      // first and no frame much harder than another, and the whole bulk goes with it
      const steps = [b.from, b.from + 1, b.until].map(goes)
      for (const [k, v] of steps.entries()) {
        expect(v, `buck ${i} frame ${b.from + k}`).toBeGreaterThanOrEqual(5 * goes(b.from - 1))
        expect(v, `buck ${i} frame ${b.from + k}`).toBeGreaterThan(20)
        expect(held(b.from + k)[2] - held(b.from + k - 1)[2], `buck ${i} frame ${b.from + k}`).toBeGreaterThan(2)
        expect(held(b.from + k)[0] - held(b.from + k - 1)[0], `buck ${i} frame ${b.from + k}`).toBeGreaterThan(15)
      }
      expect(Math.max(...steps) / Math.min(...steps), `buck ${i}`).toBeLessThan(1.3)
      hardest.push(Math.max(...steps))
      bulks.push(Math.max(...[b.from, b.from + 1, b.until].map((n) => heft(seen(n - 1), seen(n)))))
      // a pair of feet is off the floor from the second frame of the heave and stamps down again as it comes back; the other pair stands
      const pair = i === 0 ? [true, false, false, true] : [false, true, true, false]
      for (let n = b.from + 1; n <= b.until + 3; n++) expect(lifted(n), `buck ${i} frame ${n}`).toEqual(pair)
      expect(lifted(b.down), `buck ${i}`).toEqual([false, false, false, false])
      expect(evenFootfalls(clock).filter((f) => f.frame > b.until && f.frame <= b.down).map((f) => f.foot).sort(), `buck ${i}`).toEqual(pair.flatMap((l, foot) => (l ? [foot] : [])))
      // and it stands where it stood
      expect(evenBody(clock, b.down + 2), `buck ${i}`).toMatchObject({ x: 740, y: 531 })
    }
    // the second is the harder, by what is held and by the bulk; its top goes over the other way; and no frame throws what is held further
    // than forty pixels
    expect(hardest[1]).toBeGreaterThan(1.2 * hardest[0]!)
    expect(bulks[1]).toBeGreaterThan(1.2 * bulks[0]!)
    expect(evenBody(clock, bucks[0]!.until).tip[1]).toBeGreaterThan(0.1)
    expect(evenBody(clock, bucks[1]!.until).tip[1]).toBeLessThan(-0.1)
    for (let n = clock.at('29.1') + 12; n <= clock.at('29.3'); n++) expect(goes(n), `frame ${n}`).toBeLessThan(40)
    // whipped down: on the frame after the second heave what is held comes back the way it went, nearly as fast as it was thrown
    const whip = bucks[1]!.until + 1
    expect(goes(whip)).toBeGreaterThan(0.75 * hardest[1]!)
    expect(held(whip)[0] - held(whip - 1)[0]).toBeLessThan(-20)
    // after the first it comes back gently
    expect(goes(bucks[0]!.until + 1)).toBeLessThan(5)
  })

  it('says the frames its eye gutters on after the kick, each a low of the eye\'s light, with the eye\'s place on that frame', () => {
    const kick = clock.at('30.2+'), said = evenGutters(clock)
    expect(said.map((g) => g.frame - kick)).toEqual([6, 10, 16, 22])
    for (const g of said) {
      const lit = (n: number): number => evenBody(clock, n).eye
      expect(lit(g.frame)).toBeLessThan(0.5)
      expect(lit(g.frame)).toBeLessThan(Math.min(lit(g.frame - 1), lit(g.frame + 1)))
      expect(far([g.x, g.y, g.z], point(g.frame, 'eye')), `frame ${g.frame}`).toBeLessThan(1.5)
    }
  })

  it('skids whole footholds on scraping feet: fastest on the frame after the blow, dead when it ends, and then it stands where the skid left it', () => {
    // three of them are driven by his blows; the fourth it says is the drag of its feet in its own burst, held to the figure further down
    const said = evenSkids(clock), skids = said.slice(0, 3)
    expect(said.map((s) => s.at)).toEqual(['29.1', '30.2+', '33.4', '36.1'])
    expect(said.map((s) => s.air)).toEqual([[], [], [1], [0]])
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
    // thirteen holes, the one on the straight way to its stand among them, open from five frames after the first
    expect(holes.length).toBe(13)
    expect(holes.map((r) => [r.lands, r.to.x, r.to.y])).toContainEqual([clock.at('31.1') + 5, 558, 477])
    for (let n = FROM; n <= END; n++) {
      for (const [i, p] of posed(n).feet.entries()) {
        for (const q of PILLARS) expect(Math.abs(p[0] - q.x) <= 38 && Math.abs(p[1] - q.y) <= 38, `frame ${n} foot ${i} in the plate of ${q.id}`).toBe(false)
        expect(Math.abs(p[0] - 960) <= 135 && Math.abs(p[1] - 960) <= 33, `frame ${n} foot ${i} in the pit`).toBe(false)
        expect(p[0] > 0 && p[0] < 1920 && p[1] > 0 && p[1] < 1152, `frame ${n} foot ${i} on the floor`).toBe(true)
        // no foot is ever higher than a step lifts it, but the one that is raised to strike
        if (i !== 1 || n < UP || n >= STAMP) expect(p[2], `frame ${n} foot ${i} height`).toBeLessThan(30)
        // no foot comes within 70 pixels of the middle of the hole the floor already has under the hull, struck, skidding, walking or striking
        expect(Math.hypot(p[0] - 773, p[1] - 460), `frame ${n} foot ${i} by the old hole`).toBeGreaterThanOrEqual(70)
        // and no foot is set down within 60 pixels of the middle of a hole a rocket has opened
        if (p[2] < 6) for (const r of holes) if (n >= r.lands) expect(Math.hypot(p[0] - r.to.x, p[1] - r.to.y), `frame ${n} foot ${i} by the hole at ${r.to.x},${r.to.y}`).toBeGreaterThanOrEqual(60)
      }
    }
  }, 240000)

  it('staggers on out of the long skid, a foothold further back in two lifted steps, its nose down and its knees giving, comes forward again in two more and stands square, braced low, before the lid of its bay bangs open', () => {
    const LANDS = clock.at('30.3'), BACK = LANDS + 12, SQUARE = clock.at('30.4') - 2
    expect(evenBody(clock, LANDS)).toMatchObject({ x: 700 + 4 * FOOTHOLD, y: 567, heading: Math.PI, lean: 0, shove: { x: 0, y: 0 } })
    // back: the far forefoot and the near hind foot first, then the other two, each pair off the floor and down a foothold on
    const b = evenBody(clock, BACK)
    expect(b).toMatchObject({ x: 700 + 5 * FOOTHOLD, y: 567, heading: Math.PI, lean: 0, shove: { x: 0, y: 0 } })
    expect(b.sag).toBeGreaterThan(18)
    expect(b.tip[0]).toBeGreaterThan(0.03)
    for (const p of posed(BACK).feet) expect(Math.abs(p[2])).toBeLessThan(0.5)
    const steps = evenFootfalls(clock).filter((f) => f.frame > LANDS && f.frame < clock.at('30.4'))
    expect(steps.map((f) => [f.frame - LANDS, f.foot])).toEqual([[6, 1], [6, 2], [10, 0], [10, 3], [20, 0], [20, 3], [24, 1], [24, 2]])
    const stood = posed(LANDS).feet
    for (const f of steps) {
      const before = Math.max(posed(f.frame - 1).feet[f.foot]![2], posed(f.frame - 2).feet[f.foot]![2]), on = posed(f.frame).feet[f.foot]!
      expect(before, `frame ${f.frame} foot ${f.foot} was up`).toBeGreaterThan(8)
      expect(on[2], `frame ${f.frame} foot ${f.foot} is down`).toBeLessThan(0.5)
      expect(Math.hypot(on[0] - f.on.x, on[1] - f.on.y), `frame ${f.frame} foot ${f.foot}`).toBeLessThan(2.5)
      // a whole foothold from where it stood, or home again (a planted foot gives a little with the body's reach)
      expect(Math.abs(on[0] - stood[f.foot]![0] - (f.frame - LANDS <= 10 ? FOOTHOLD : 0)), `frame ${f.frame} foot ${f.foot}`).toBeLessThan(10)
    }
    // no foot comes down that is not named
    let was = posed(LANDS).feet.map((p) => p[2] > 1.5)
    for (let n = LANDS + 1; n < clock.at('30.4'); n++) { const now = posed(n).feet.map((p) => p[2] > 1.5); now.forEach((up, i) => { if (was[i] && !up) expect(steps.some((f) => f.frame === n && f.foot === i), `frame ${n} foot ${i} comes down`).toBe(true) }); was = now }
    // forward again, and square: where the skid left it, level, all four feet on the floor, its knees still bent
    const square = evenBody(clock, SQUARE)
    expect(square).toMatchObject({ x: 700 + 4 * FOOTHOLD, y: 567, heading: Math.PI, lean: 0, tip: [0, 0], shove: { x: 0, y: 0 } })
    for (const p of posed(SQUARE).feet) expect(Math.abs(p[2])).toBeLessThan(0.5)
    const low = evenBody(clock, clock.at('30.4'))
    expect(low).toMatchObject({ x: 700 + 4 * FOOTHOLD, y: 567, lean: 0, tip: [0, 0] })
    expect(low.sag).toBeGreaterThan(10)
    // the lid bangs open: the nose jerks up on the frames after, and bows as the first rocket is about to leave
    expect(evenBody(clock, clock.at('30.4') + 2).tip[0]).toBeLessThan(-0.025)
    expect(evenBody(clock, clock.at('30.4') + 9).tip[0]).toBeGreaterThan(0.04)
    expect(evenBody(clock, clock.at('30.4+')).tip).toEqual([0, 0])
    // it shakes the blow off as it stands up: the top goes over to one side, the other, and back, and the eye gutters and is lit again
    const rolls = [2, 6, 10].map((k) => evenBody(clock, clock.at('30.3') + k).tip[1])
    expect(rolls[0]! > 0.05 && rolls[1]! < -0.04 && rolls[2]! > 0.02, rolls.join()).toBe(true)
    const eyes = Array.from({ length: 26 }, (_, k) => evenBody(clock, clock.at('30.2+') + k).eye)
    expect(Math.max(...eyes.slice(1, 5))).toBeGreaterThan(3)
    expect(Math.min(...eyes.slice(5, 24))).toBeLessThan(0.5)
    expect(eyes.slice(5, 24).filter((e, k, all) => k > 0 && k < all.length - 1 && e > all[k - 1]! && e > all[k + 1]!).length).toBeGreaterThanOrEqual(3)
    expect(eyes[25]).toBeCloseTo(2, 6)
    // and so it stands, level, when the kick comes: the eye where it is at rest, a step to its left
    for (const p of posed(clock.at('30.2+')).feet) expect(Math.abs(p[2])).toBeLessThan(0.5)
    const eye = point(clock.at('30.2+'), 'eye')
    expect(eye[0]).toBeCloseTo(740 - 154, 6)
    expect(eye[1]).toBeCloseTo(567, 6)
    expect(eye[2]).toBeCloseTo(230, 6)
  })
})

describe('the machine of bars 29 to 34: it is never at rest for long', () => {
  // At rest on a frame: no point of the hull and no foot has moved a pixel since the frame before, and neither the lid of the bay nor the cannon
  // has moved (the figure's number for them has changed by less than a pixel of the lid's slide, or is under where the lid starts). Lamps and the
  // eye's light alone are rest. ZZ_STRETCH=first-last names another stretch of frames to print the longest rest of.
  it('has something of it moving a pixel a frame or more, hull, foot or lid, in every nine frames running from the first blow to the end of bar 34', () => {
    const [first, last] = process.env.ZZ_STRETCH ? process.env.ZZ_STRETCH.split('-').map(Number) as [number, number] : [FROM, clock.at('35.1')]
    let was = posed(first), run = 0, longest = 0, ends = first
    for (let n = first + 1; n <= last; n++) {
      const now = posed(n)
      const moves = Math.max(...now.points.map((p, i) => far(p, was.points[i]!)), ...now.feet.map((p, i) => far(p, was.feet[i]!))) >= 1 || (Math.abs(evenBody(clock, n).turret - evenBody(clock, n - 1).turret) > 0.002 && Math.max(evenBody(clock, n).turret, evenBody(clock, n - 1).turret) > 0.02)
      run = moves ? 0 : run + 1
      if (run > longest) { longest = run; ends = n }
      if (!process.env.ZZ_STRETCH) expect(run, `frame ${n}`).toBeLessThanOrEqual(8)
      was = now
    }
    if (process.env.ZZ_OUT) console.log(`AT REST, frames ${first} to ${last}: longest run ${longest} frames, ${ends - longest + 1} to ${ends}`)
  }, 240000)

  // The harder reading of rest: the whole body as it is seen, and a frame on which no corner of it goes four pixels on the page is rest.
  it('has some corner of its body going four pixels a frame or more on the page in every nine frames running, from the first blow to the kick', () => {
    const first = FROM, last = clock.at('30.2+')
    let was = seen(first), run = 0, longest = 0, ends = first
    for (let n = first + 1; n <= last; n++) {
      const now = seen(n)
      run = stirs(was, now) >= 4 ? 0 : run + 1
      if (run > longest) { longest = run; ends = n }
      expect(run, `frame ${n}`).toBeLessThanOrEqual(8)
      was = now
    }
    if (process.env.ZZ_OUT) console.log(`AT REST BY FOUR PIXELS, frames ${first} to ${last}: longest run ${longest} frames, ${ends - longest + 1} to ${ends}`)
  }, 240000)

  it('has some corner of its body going four pixels a frame or more on the page in every nine frames running, from the kick to the frame its first rocket comes down', () => {
    const first = clock.at('30.2+'), last = clock.at('31.1')
    let was = seen(first), run = 0, longest = 0, ends = first
    for (let n = first + 1; n <= last; n++) {
      const now = seen(n)
      run = stirs(was, now) >= 4 ? 0 : run + 1
      if (run > longest) { longest = run; ends = n }
      expect(run, `frame ${n}`).toBeLessThanOrEqual(8)
      was = now
    }
    if (process.env.ZZ_OUT) console.log(`AT REST BY FOUR PIXELS, frames ${first} to ${last}: longest run ${longest} frames, ${ends - longest + 1} to ${ends}`)
  }, 240000)

  // The slow rise of its foot is in the count like every other frame: the hull takes its weight off that leg while it goes up.
  it('has some corner of its body going four pixels a frame or more on the page in every nine frames running, from the frame its first rocket comes down, through its walk, the hold between its two stamped legs, the rise and the fall of its foot and the three steps on him, to the frame the foot is thrown off, and goes three pixels or more on every frame of that rise', () => {
    const first = clock.at('31.1'), last = clock.at('33.2+'), up = clock.at('32.3'), full = clock.at('32.4+') - 8
    let was = seen(first), run = 0, longest = 0, ends = first
    for (let n = first + 1; n <= last; n++) {
      const now = seen(n), most = stirs(was, now)
      run = most >= 4 ? 0 : run + 1
      if (n > up && n < full) expect(most, `frame ${n} of the rise`).toBeGreaterThanOrEqual(3)
      if (run > longest) { longest = run; ends = n }
      expect(run, `frame ${n}`).toBeLessThanOrEqual(8)
      was = now
    }
    if (process.env.ZZ_OUT) console.log(`AT REST BY FOUR PIXELS, frames ${first} to ${last}: longest run ${longest} frames, ${ends - longest + 1} to ${ends}`)
  }, 480000)
})

describe('the machine of bars 30 to 32, striking back: its moves by numbers', () => {
  const rockets = evenRockets(clock)
  it('opens the bay on its back before the first rocket, never far enough to show what lies under the lid, and shuts it behind the last', () => {
    const first = Math.min(...rockets.map((r) => r.leaves)), last = Math.max(...rockets.map((r) => r.leaves))
    for (let n = FROM; n <= END; n++) {
      const t = evenBody(clock, n).turret
      if (n <= clock.at('34.1')) expect(t, `frame ${n}`).toBeLessThanOrEqual(0.14)
      if (n < clock.at('30.4') || (n >= last + 1 + 4 && n <= clock.at('34.1')) || n > TEARS) expect(t, `frame ${n} shut`).toBe(0)
      if (n >= first && n <= last) expect(t, `frame ${n} open`).toBeCloseTo(0.14, 6)
      expect(evenStance(clock, n).turret ?? 0).toBe(t)
    }
    // the hull is braced low and the eye is up while it fires, and both are back when the lid is shut and the walk starts
    expect(evenBody(clock, first).sag).toBeGreaterThan(6)
    expect(evenBody(clock, first).eye).toBeGreaterThan(evenBody(clock, clock.at('30.4')).eye)
    expect(evenBody(clock, last + 9).sag).toBeCloseTo(0, 6)
  })

  it('fires fourteen rockets one after another from the open bay, each from the mouth of the bay where the hull has it on the frame the rocket leaves: thirteen come down on the room on their frames and places, the last on him', () => {
    expect(rockets.length).toBe(14)
    const mouth = pointOf({ x: 860, y: 567, heading: Math.PI }, -147, 0, 66)
    rockets.forEach((r, i) => {
      expect(r.leaves).toBe(clock.at('30.4+') + i)
      // the mouth is where the hull has it on that frame, by the hull's place alone and on the posed figure's own deck: the first four leave
      // the hull where it stands, and from the fifth on it has set off and the mouth goes with it
      const there = evenBody(clock, r.leaves)
      expect(r.from).toEqual(pointOf({ x: there.x, y: there.y, heading: Math.PI }, -147, 0, 66))
      if (i < 4) expect(r.from).toEqual(mouth)
      else expect(Math.hypot(r.from.x - rockets[i - 1]!.from.x, r.from.y - rockets[i - 1]!.from.y), `rocket ${i}`).toBeGreaterThan(0.4)
      const deck = evenHull(clock, r.leaves, -147, 0, 66 + there.sag)
      expect(Math.hypot(r.from.x - deck[0], r.from.y - deck[1]), `rocket ${i}`).toBeLessThan(3)
      expect(r.lands - r.leaves).toBeGreaterThanOrEqual(14)
      // it is in the air between the two frames and nowhere before; it leaves the mouth going up, and comes down on its place
      const nose = (n: number): { x: number; y: number; z: number } | null => { const f = evenFire(clock, n).filter((x) => x.kind === 'puff' && x.r === 8); const own = rockets.filter((q) => q.leaves < n && q.lands > n).indexOf(r); return own < 0 ? null : (f[own] as { at: { x: number; y: number; z: number } }).at }
      const a = nose(r.leaves + 1)!, z = nose(r.lands - 1)!
      expect(Math.hypot(a.x - r.from.x, a.y - r.from.y)).toBeLessThan(150)
      expect(a.z).toBeGreaterThan(r.from.z + 40)
      expect(Math.hypot(z.x - r.to.x, z.y - r.to.y, z.z - r.to.z)).toBeLessThan(260)
    })
    const first = clock.at('31.1')
    expect(rockets.slice(0, 13).map((r) => [r.lands - first, r.to.x, r.to.y, r.to.z, r.hole])).toEqual([
      [0, 1465, 563, 0, true], [5, 558, 477, 0, true], [10, 1782, 740, 0, true], [14, 408, 674, 0, true], [20, 82, 987, 0, true], [25, 77, 203, 0, true], [30, 1831, 82, 0, true],
      [35, 1838, 237, 0, true], [40, 1318, 197, 0, true], [45, 1269, 716, 0, true], [50, 1121, 474, 0, true], [55, 593, 228, 0, true], [57, 521, 211, 0, true]
    ])
    // the two that fall by him are on their own beats; the second comes down five frames after the first, on the straight way to its stand
    expect(rockets[3]!.lands).toBe(clock.at('31.1+'))
    expect(rockets[12]!.lands).toBe(clock.at('31.3'))
    expect(rockets.filter((r) => r.lands === first + 5).map((r) => [r.to.x, r.to.y])).toEqual([[558, 477]])
    // the hull has set off before the one aimed at where it stood comes down: on its landing frame the hull's rear edge is 90 pixels or more from it
    const behind = rockets[10]!, then = evenBody(clock, behind.lands)
    expect(behind.to.x - (then.x + 228)).toBeGreaterThanOrEqual(90)
    expect(Math.abs(behind.to.y - then.y)).toBeLessThan(222)
    expect([behind.to.x, behind.to.y]).toEqual([1121, 474])
    expect(rockets[13]).toMatchObject({ lands: clock.at('31.4+'), to: { x: 483, y: 308, z: 115 }, hole: false })
    // nothing burns before the first leaves, the fire never asks for more than six lights, and the last leaves no mark in the air
    expect(evenFire(clock, clock.at('30.4+') - 1)).toEqual([])
    for (let n = FROM; n <= END; n++) expect(evenFire(clock, n).filter((f) => f.kind === 'glow').length, `frame ${n}`).toBeLessThanOrEqual(6)
    expect(evenFire(clock, rockets[13]!.lands + 30).filter((f) => f.kind === 'puff' && f.flat !== undefined && f.at.z < 125 && f.colour[0] < 0.1)).toEqual([])
    expect(evenFire(clock, rockets[13]!.lands + 1).length).toBeGreaterThan(0)
  })

  it('spends the light of every burst in eight frames where the rocket came down: its smoke and its mark go on, nothing is left glowing on the floor, and the burst in the air is lit round its own place', () => {
    // the lights of a burst: what the fire adds to the picture within twenty pixels of the rocket's place (a rocket's own nose in flight is not one)
    type Lit = { kind: string; at: { x: number; y: number; z: number } }
    const lit = (n: number, to: { x: number; y: number }): Lit[] => evenFire(clock, n).filter((f) => (f.kind === 'glow' || (f.kind === 'puff' && f.add === true && f.r !== 8)) && Math.hypot(f.at.x - to.x, f.at.y - to.y) < 20) as Lit[]
    const smoke = (n: number, to: { x: number; y: number }): number => evenFire(clock, n).filter((f) => f.kind === 'puff' && f.add !== true && Math.hypot(f.at.x - to.x, f.at.y - to.y) < 130).length
    rockets.forEach((r, i) => {
      for (let k = 0; k < 8; k++) expect(lit(r.lands + k, r.to).map((f) => f.kind).sort(), `rocket ${i} frame +${k}`).toEqual(['glow', 'puff', 'puff'])
      for (let k = 8; k <= 40; k++) expect(lit(r.lands + k, r.to), `rocket ${i} frame +${k}`).toEqual([])
      for (const k of [8, 20, 40]) expect(smoke(r.lands + k, r.to), `rocket ${i} frame +${k}`).toBeGreaterThanOrEqual(r.hole ? 4 : 3)
    })
    // the floor keeps the mark of each of the twelve (the flat dark patch), and on no frame a flat light
    for (const r of rockets.slice(0, 12)) expect(evenFire(clock, r.lands + 40).filter((f) => f.kind === 'puff' && f.flat !== undefined && f.add !== true && f.at.x === r.to.x && f.at.y === r.to.y).length).toBe(1)
    for (let n = clock.at('31.1'); n <= clock.at('32.4+'); n++) expect(evenFire(clock, n).filter((f) => f.kind === 'puff' && f.add === true && f.flat !== undefined), `frame ${n}`).toEqual([])
    // the last, which bursts in the air: its ball, its core and the light it throws are AT its place on every frame they burn
    const last = rockets[13]!
    for (let k = 0; k < 8; k++) for (const f of lit(last.lands + k, last.to)) expect(f.at, `frame +${k}`).toEqual(last.to)
    // a burst on the floor stands on the floor: its ball is over its place, higher on each frame
    const ball = (k: number): number => Math.max(...lit(rockets[0]!.lands + k, rockets[0]!.to).map((f) => f.at.z))
    for (let k = 1; k < 8; k++) expect(ball(k)).toBeGreaterThan(ball(k - 1))
  })

  it('walks out under its own rockets to the stand of its own blow in legs of lifted footfalls, under the built pace, facing the same way, never standing longer than a halt on its free legs, stamps its last two legs down on the two beats before its blow and takes the first of them on its legs where it stands, and its foot goes up on the frame it arrives', () => {
    // IT SETS OFF WHILE ITS LAST ROCKETS LEAVE: fourteen frames before the lid of its bay is shut, the frame its fourth rocket leaves on. On
    // that frame it is where it stood and has not walked; from the next it walks
    const off = Math.max(...rockets.map((r) => r.leaves)) + 4 - 14
    expect(off).toBe(clock.at('30.4+') + 3)
    expect(evenBody(clock, off)).toMatchObject({ x: 860, y: 567, walked: 0 })
    for (let n = clock.at('30.4+'); n <= off; n++) expect(evenBody(clock, n), `frame ${n}`).toMatchObject({ x: 860, y: 567, walked: 0 })
    expect(evenBody(clock, off + 1).walked).toBeGreaterThan(0)
    // and while they leave it walks braced low, its bay open, shuddering under them: sunk twelve on its legs and three more on every other
    // frame, the lid full open, to the frame the last leaves, on which it is braced and no more
    for (let n = off + 1; n <= off + 10; n++) {
      const b = evenBody(clock, n)
      expect(b.turret, `frame ${n}`).toBeCloseTo(0.14, 6)
      expect(b.sag, `frame ${n}`).toBeCloseTo((n - clock.at('30.4+')) % 2 && n < off + 10 ? 15 : 12, 6)
      expect(b.walked, `frame ${n}`).toBeGreaterThan(evenBody(clock, n - 1).walked)
      expect(posed(n).feet.filter((p) => p[2] < 1).length, `frame ${n}`).toBeGreaterThanOrEqual(2)
    }
    const legs: number[] = [], first = clock.at('32.2'), second = clock.at('32.3'), holds: number[] = [], halts: (readonly [number, number, number])[] = []
    let stood = 0, fastest = 0
    for (let n = off + 1; n <= UP; n++) {
      const a = evenBody(clock, n - 1), b = evenBody(clock, n), pace = Math.hypot(b.x - a.x, b.y - a.y)
      expect(pace, `frame ${n}`).toBeLessThanOrEqual(3.9)
      expect(b.heading).toBe(Math.PI)
      expect(b.walked).toBeGreaterThanOrEqual(a.walked)
      // its count of the way never runs ahead of the floor
      expect(b.walked - a.walked, `frame ${n}`).toBeLessThanOrEqual(pace + 1e-6)
      if (pace < 0.01) {
        if (stood === 0 && n <= first) halts.push([n, b.x, b.y])
        // a halt: every foot is on the floor; on the free legs (to the first of the two beats) it is no longer than six frames
        if (stood === 0 && fastest > 0) legs.push(fastest)
        stood++
        fastest = 0
        if (n <= first) expect(stood, `frame ${n}`).toBeLessThanOrEqual(6)
        else holds.push(n)
        for (const p of posed(n).feet) expect(Math.abs(p[2]), `frame ${n}`).toBeLessThan(1)
      } else { stood = 0; fastest = Math.max(fastest, pace) }
    }
    legs.push(fastest)
    // THE WAY ROUND. Its first leg takes it down the page and round to the row it comes on along, without a halt, at one pace of two and a
    // half pixels a frame and a little more, and it stands at the row's first place on the frame the rocket aimed behind it has come down;
    // then four legs of half a foothold along the row, each at two pixels a frame and more, with a halt of five or six frames after each
    expect(halts.map(([, x, y]) => [x, y])).toEqual([[800, 688], [780, 688], [760, 688], [740, 688], [720, 688]])
    expect(halts[0]![0]).toBeGreaterThanOrEqual(rockets[10]!.lands + 1)
    expect(halts[0]![0]).toBeLessThanOrEqual(rockets[10]!.lands + 3)
    expect(legs[0]!).toBeGreaterThanOrEqual(2.5)
    expect(legs[0]!).toBeLessThan(2.6)
    for (let n = off + 5; n <= halts[0]![0] - 5; n++) {
      const a = evenBody(clock, n - 1), b = evenBody(clock, n), pace = Math.hypot(b.x - a.x, b.y - a.y)
      expect(pace, `frame ${n}`).toBeGreaterThan(2.3)
      expect(b.y, `frame ${n}`).toBeGreaterThan(a.y)
      expect(b.x, `frame ${n}`).toBeLessThan(a.x)
    }
    for (let i = 1; i < 5; i++) {
      const stands = halts[i]![0] - 1
      let k = stands
      while (Math.hypot(evenBody(clock, k).x - evenBody(clock, k - 1).x, evenBody(clock, k).y - evenBody(clock, k - 1).y) >= 0.01) k--
      // k: the last frame of the halt before; the halt before began on halts[i - 1][0]
      expect(k - halts[i - 1]![0] + 1, `halt ${i}`).toBeGreaterThanOrEqual(5)
      expect(k - halts[i - 1]![0] + 1, `halt ${i}`).toBeLessThanOrEqual(6)
      expect(legs[i]!, `leg ${i}`).toBeLessThan(2.6)
      for (let n = k + 1; n <= stands; n++) expect(evenBody(clock, n).y, `frame ${n}`).toBe(688)
    }
    // seven legs, each walked at two pixels a frame and more; the last two faster than any before them
    expect(legs.length).toBe(7)
    for (const pace of legs) expect(pace).toBeGreaterThanOrEqual(2)
    expect(Math.min(legs[5]!, legs[6]!)).toBeGreaterThan(Math.max(...legs.slice(0, 5)) + 1)
    // THE TWO STAMPED LEGS. Each ends on its beat: the hull is going at the leg's full pace into the beat, the pair of feet that ends the leg
    // (left fore and right hind) is in the air two frames before the beat and down ON it, the other pair down on the frame before
    for (const beat of [first, second]) {
      expect(Math.hypot(evenBody(clock, beat).x - evenBody(clock, beat - 1).x, evenBody(clock, beat).y - evenBody(clock, beat - 1).y), `beat ${beat}`).toBeGreaterThan(3.5)
      for (const i of [0, 3]) {
        expect(posed(beat - 2).feet[i]![2], `beat ${beat} foot ${i}`).toBeGreaterThan(8)
        expect(posed(beat - 1).feet[i]![2], `beat ${beat} foot ${i}`).toBeGreaterThan(5)
        expect(posed(beat).feet[i]![2], `beat ${beat} foot ${i}`).toBeLessThan(0.5)
      }
      for (const i of [1, 2]) {
        expect(posed(beat - 3).feet[i]![2], `beat ${beat} foot ${i}`).toBeGreaterThan(5)
        expect(posed(beat - 1).feet[i]![2], `beat ${beat} foot ${i}`).toBeLessThan(0.5)
      }
    }
    // BETWEEN THE TWO BEATS its place holds, from the third frame after the first to nine frames before the second and no longer, where the
    // feet of the first stand; and there the hull takes its own footfall: it sinks on its legs on the frame after the beat and is back up
    // within four frames, its nose is thrown down by four degrees in two frames, rocks back up past level as far the other way, hangs there,
    // and is coming down again when the last leg starts. The second it takes with a shorter nod, and is level when the foot goes up.
    expect(holds.length).toBeLessThanOrEqual(19)
    expect(holds[0]).toBe(first + 3)
    expect(holds[holds.length - 1]).toBeLessThanOrEqual(second - 9)
    const here = evenBody(clock, holds[0]!), nose = (n: number): number => evenBody(clock, n).tip[0]
    for (const n of holds) expect([evenBody(clock, n).x, evenBody(clock, n).y]).toEqual([here.x, here.y])
    expect(here.walked).toBeCloseTo(218, 6)
    // it is back on the straight way from where it stood to its stand, as far along it as its count says
    expect(here.x).toBeCloseTo(860 - (200 * 218) / Math.hypot(200, 137), 4)
    expect(here.y).toBeCloseTo(567 + (137 * 218) / Math.hypot(200, 137), 4)
    expect(evenBody(clock, first).sag).toBeCloseTo(0, 6)
    expect(evenBody(clock, first + 1).sag).toBeCloseTo(9, 1)
    expect(evenBody(clock, first + 5).sag).toBeLessThan(1)
    expect(nose(first)).toBeCloseTo(0, 6)
    expect(nose(first + 2)).toBeCloseTo(0.075, 6)
    for (let n = first + 3; n <= first + 8; n++) expect(nose(n), `frame ${n}`).toBeLessThan(nose(n - 1) - 0.02)
    for (let n = first + 8; n <= first + 15; n++) expect(nose(n), `frame ${n}`).toBeCloseTo(-0.075, 6)
    for (let n = first + 16; n <= first + 18; n++) expect(nose(n), `frame ${n}`).toBeGreaterThan(nose(n - 1) + 0.02)
    expect(nose(second)).toBeCloseTo(0, 6)
    expect(nose(second + 2)).toBeGreaterThan(0.045)
    expect(evenBody(clock, second).sag).toBeCloseTo(0, 6)
    const b = evenBody(clock, UP)
    expect(b).toMatchObject({ x: 660, y: 704, heading: Math.PI })
    expect(b.walked).toBeCloseTo(Math.hypot(200, 137), 3)
    expect(evenBody(clock, UP - 1).walked).toBeLessThan(b.walked)
    expect(b.old).not.toBeNull()
    expect(evenBody(clock, UP - 1).old).toBeNull()
    // the legs go from the walk's to the blow's own without a jump: the two feet that stand stay where they stood, and the two that fall on
    // the beat fall where the walk says they do
    const was = posed(UP - 1).feet, now = posed(UP).feet, falls = evenFootfalls(clock).filter((f) => f.frame === UP)
    for (const i of [1, 2]) expect(far(now[i]!, was[i]!), `foot ${i}`).toBeLessThan(3)
    expect(falls.map((f) => f.foot).sort()).toEqual([0, 3])
    for (const f of falls) expect(Math.hypot(now[f.foot]![0] - f.on.x, now[f.foot]![1] - f.on.y, now[f.foot]![2]), `foot ${f.foot}`).toBeLessThan(3)
  })

  it('says every footfall of that walk: each foot that has been lifted is down on the frame and the place said, and none comes down unsaid', () => {
    const off = Math.max(...rockets.map((r) => r.leaves)) + 4 - 14, said = evenFootfalls(clock).filter((f) => f.frame > off && f.frame <= UP)
    expect(said.length).toBe(30)
    for (const f of said) {
      const p = posed(f.frame).feet[f.foot]!
      expect(p[2], `frame ${f.frame} foot ${f.foot}`).toBeLessThan(1.5)
      expect(Math.hypot(p[0] - f.on.x, p[1] - f.on.y), `frame ${f.frame} foot ${f.foot}`).toBeLessThan(3)
      expect(Math.max(...[1, 2, 3, 4, 5, 6].map((k) => posed(f.frame - k).feet[f.foot]![2])), `frame ${f.frame} foot ${f.foot} was lifted`).toBeGreaterThan(3)
    }
    const high = [false, false, false, false]
    for (let n = off; n <= UP; n++) posed(n).feet.forEach((p, i) => {
      if (p[2] > 3) high[i] = true
      else if (p[2] < 0.5 && high[i]) { high[i] = false; expect(said.some((f) => f.foot === i && Math.abs(f.frame - n) <= 1), `frame ${n} foot ${i}`).toBe(true) }
    })
    if (process.env.ZZ_OUT) appendFileSync(process.env.ZZ_OUT, 'the walk\'s footfalls: ' + said.map((f) => `${f.frame} foot ${f.foot} (${f.on.x}, ${f.on.y})`).join('; ') + '\n')
  })

  it('slams: the foot rises slowly and steadily from the frame it arrives, is still at its full height for no more than eight frames, comes down over him for six frames, faster on each, meets him in the air on the seventh, and on the frame after rests on him over the floor', () => {
    const c = clock.at('32.4+'), foot = (n: number): V3 => posed(n).feet[1]!, rows: string[] = []
    // the law of the foot is the posed figure's foot on every whole frame
    const full = c - 8
    let worst = 0
    for (let n = UP; n <= END; n++) { const d = far(evenSole(clock, n)!, foot(n)); if (n < full) worst = Math.max(worst, d); expect(d, `frame ${n}`).toBeLessThan(1.5) }
    expect(evenSole(clock, UP - 1)).toBeNull()
    // the rise: from the frame after it leaves the floor the sole goes up on every frame, between one and five pixels a frame
    // (a little slower in its first frames, while the legs come over from the walk's)
    for (let n = UP + 1; n <= full; n++) {
      const rose = foot(n)[2] - foot(n - 1)[2]
      expect(rose, `frame ${n} rises`).toBeGreaterThanOrEqual(n < UP + 4 ? 0.5 : 1)
      expect(far(foot(n), foot(n - 1)), `frame ${n} rises`).toBeLessThan(5)
    }
    const top = foot(full)
    expect(top[2]).toBeGreaterThan(115)
    expect(c - full).toBeLessThanOrEqual(8)
    // it is still at the top to the frame before it starts down, and it starts down six frames before the contact: on each of those six
    // frames and on the contact frame it is lower than on the frame before, by more than on the frame before, and nearer his place
    const starts = c - 6
    expect(starts - 1 - full).toBeLessThanOrEqual(8)
    for (let n = full; n < starts; n++) expect(far(foot(n), top), `frame ${n} waits`).toBeLessThan(0.01)
    for (let n = starts; n <= c; n++) {
      const fell = foot(n - 1)[2] - foot(n)[2]
      expect(fell, `frame ${n} falls`).toBeGreaterThan(n === starts ? 0.5 : foot(n - 2)[2] - foot(n - 1)[2] + 1)
      expect(Math.hypot(foot(n)[0] - 470, foot(n)[1] - 527), `frame ${n} nears`).toBeLessThan(Math.hypot(foot(n - 1)[0] - 470, foot(n - 1)[1] - 527))
    }
    expect(foot(c - 1)[2] - foot(c)[2]).toBeGreaterThan(7)
    rows.push(`the rise, frame ${UP} to ${full}: the sole goes up ${(top[2] / (full - UP)).toFixed(2)} a frame to ${top[2].toFixed(1)} up over (${top[0].toFixed(1)}, ${top[1].toFixed(1)}); on frame ${clock.at('32.4')} it is ${foot(clock.at('32.4'))[2].toFixed(1)} up; it is still from ${full} to ${starts - 1}; its law is within ${worst.toFixed(1)} pixels of the foot while it rises`)
    rows.push(`the fall, frame ${starts} to ${c}: the sole is ${[...Array(c - starts + 1).keys()].map((k) => foot(starts + k)[2].toFixed(1)).join(', ')} up`)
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
    // (to the beat it first bears down on him)
    for (let n = c + 1; n <= clock.at('33.1'); n++) expect(far(foot(n), down), `frame ${n} pins`).toBeLessThan(0.01)
    rows.push(`the pin, from frame ${c + 1}: the sole (${down[0].toFixed(1)}, ${down[1].toFixed(1)}) ${down[2].toFixed(1)} up; ${far(on, foot(c - 1)).toFixed(1)} a frame into the contact, ${far(down, on).toFixed(1)} on the frame after`)
    // the lamps of the legs rise a little before the foot falls and are at rest on the frame after the contact; the eye with them
    const lit = (n: number): number => evenBody(clock, n).lamps[0]!
    expect(lit(clock.at('32.3'))).toBe(1)
    expect(lit(c)).toBeCloseTo(1.3, 6)
    // the eye rises with them and is back at its own level on the frame after the contact
    const eye = (n: number): number => evenBody(clock, n).eye
    expect(eye(c)).toBeCloseTo(2.5, 6)
    expect(eye(c + 1)).toBe(eye(clock.at('32.3')))
    for (let n = clock.at('32.3') + 1; n <= c; n++) expect(eye(n)).toBeGreaterThanOrEqual(eye(n - 1))
    expect(lit(c + 1)).toBe(1)
    for (let n = clock.at('32.3') + 1; n <= c; n++) expect(lit(n)).toBeGreaterThanOrEqual(lit(n - 1))
    // what the file says of its own blows is what is so
    expect(EVEN_STRIKES.map((s) => s.at)).toEqual(['31.4+', '32.4+', '34.2+'])
    const said = evenStrikes(clock)
    expect(said[0]).toMatchObject({ frame: clock.at('31.4+'), on: [483, 308, 115] })
    expect(far(said[1]!.on, on)).toBeLessThan(1.5)
    rows.push(`32.4+ (frame ${c}), its slam: the foot rises slowly, comes down over him, meets him in the air, and is down on the frame after`)
    for (let k = -3; k <= 3; k++) { const p = foot(c + k); rows.push(`  ${k < 0 ? k : `+${k}`}  (${p[0].toFixed(1)}, ${p[1].toFixed(1)}) ${p[2].toFixed(1)} up   ${far(p, foot(c + k - 1)).toFixed(1)} a frame`) }
    if (process.env.ZZ_OUT) appendFileSync(process.env.ZZ_OUT, rows.join('\n') + '\n')
  }, 240000)

  it('takes its weight off the leg it raises: while the foot goes up the hull rocks back and over onto the three legs it stands on, once and slowly, comes a little way back and sinks on them, stays so, and goes back over that leg as the sole comes down, plumb and its legs straight on the frame before the contact', () => {
    const c = clock.at('32.4+'), tip = (n: number): readonly [number, number] => evenBody(clock, n).tip, sag = (n: number): number => evenBody(clock, n).sag
    const top = (n: number): V3 => evenHull(clock, n, 0, 0, 300), sole = (n: number): V3 => evenSole(clock, n)!
    // plumb and unsunk nine frames after the foot has left the floor
    expect(Math.hypot(...tip(UP + 9))).toBeCloseTo(0, 6)
    expect(sag(UP + 9)).toBeCloseTo(0, 6)
    // the lean: nose up and top to its left on every frame, slowly, seventeen frames long
    for (let n = UP + 10; n <= UP + 26; n++) {
      expect(tip(n)[0], `frame ${n}`).toBeLessThan(tip(n - 1)[0])
      expect(tip(n)[1], `frame ${n}`).toBeGreaterThan(tip(n - 1)[1])
      expect(Math.hypot(tip(n)[0] - tip(n - 1)[0], tip(n)[1] - tip(n - 1)[1]), `frame ${n}`).toBeLessThan(0.012)
      expect(sag(n), `frame ${n}`).toBeCloseTo(0, 6)
    }
    expect(tip(UP + 26)[0]).toBeCloseTo(-0.08, 6)
    expect(tip(UP + 26)[1]).toBeCloseTo(0.1, 6)
    // its top has gone away from the raised foot: further from the sole across the floor than it was, by a foothold's quarter or more
    const flat = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1])
    const went = flat(top(UP + 26), sole(UP + 26)) - flat(top(UP + 9), sole(UP + 9))
    expect(went).toBeGreaterThan(10)
    // the settle: a little way back and down on every frame, seven frames; then it stays so
    for (let n = UP + 27; n <= UP + 33; n++) {
      expect(tip(n)[0], `frame ${n}`).toBeGreaterThan(tip(n - 1)[0])
      expect(tip(n)[1], `frame ${n}`).toBeLessThan(tip(n - 1)[1])
      expect(sag(n), `frame ${n}`).toBeGreaterThan(sag(n - 1))
    }
    expect(c - 7).toBeGreaterThanOrEqual(UP + 33)
    for (let n = UP + 33; n <= c - 7; n++) {
      expect(tip(n)[0], `frame ${n}`).toBeCloseTo(-0.055, 6)
      expect(tip(n)[1], `frame ${n}`).toBeCloseTo(0.07, 6)
      expect(sag(n), `frame ${n}`).toBeCloseTo(7, 6)
    }
    // the way back over the leg as the sole comes down: on every frame, and plumb and unsunk on the frame before the contact and on it
    for (let n = c - 6; n <= c - 1; n++) {
      expect(Math.hypot(...tip(n)), `frame ${n}`).toBeLessThan(Math.hypot(...tip(n - 1)))
      expect(sag(n), `frame ${n}`).toBeLessThan(sag(n - 1))
    }
    for (const n of [c - 1, c]) { expect(Math.hypot(...tip(n)), `frame ${n}`).toBeCloseTo(0, 6); expect(sag(n), `frame ${n}`).toBeCloseTo(0, 6) }
    // one lean and one way back: its roll turns round once, and never the hull sinks under the floor's own level
    let turns = 0
    for (let n = UP + 11, was = 1; n <= c - 1; n++) { const d = Math.sign(tip(n)[1] - tip(n - 1)[1]); if (d !== 0 && d !== was) { turns++; was = d } }
    expect(turns).toBe(1)
    for (let n = UP; n <= c; n++) expect(sag(n), `frame ${n}`).toBeGreaterThanOrEqual(0)
    // the figure's own hull is there, and its raised foot goes its own way through it
    for (const n of [UP + 18, UP + 26, UP + 33, c - 3]) {
      const p = posed(n)
      POINTS.forEach((q, i) => expect(far(evenHull(clock, n, q[0]!, q[1]!, q[2]!), p.points[i]!), `frame ${n} point ${i}`).toBeLessThan(2))
      expect(far(sole(n), p.feet[1]!), `frame ${n}`).toBeLessThan(1.5)
    }
    if (process.env.ZZ_OUT) console.log(`THE SHIFT: top (0, 0, 300) on ${UP + 9}: ${top(UP + 9).map((v) => v.toFixed(1))}, on ${UP + 26}: ${top(UP + 26).map((v) => v.toFixed(1))}, on ${UP + 33}: ${top(UP + 33).map((v) => v.toFixed(1))}, on ${c - 1}: ${top(c - 1).map((v) => v.toFixed(1))}; further from the sole across the floor by ${went.toFixed(1)}`)
  }, 240000)

  it('is drawn on the one body of the new count: its draw pushes the two shapes of that body with the frame, and the parts it gives are the same two', () => {
    EVEN.on = true
    try {
      const m = machineEven(clock)!, out: { part?: string; v?: number[] }[] = []
      m.draw(atOf(UP), out as never)
      expect(out.map((s) => [s.part, s.v])).toEqual([['fight-machine-53', [UP]], ['fight-machine-fire-53', [UP]]])
      expect(Object.keys(m.parts).sort()).toEqual(['fight-machine-53', 'fight-machine-fire-53'])
      expect(m.fire(clock.at('31.1'))).toEqual(evenFire(clock, clock.at('31.1')))
      expect(m.rockets.length).toBe(14)
      expect(m.sole(clock.at('32.3'))).toEqual(evenSole(clock, clock.at('32.3')))
      expect(m.stamps).toEqual(evenStamps(clock))
      expect(m.footfalls).toEqual(evenFootfalls(clock))
      expect(m.gutters).toEqual(evenGutters(clock))
      expect(m.torn).toEqual(evenTorn(clock))
      expect(m.barrel(STRIKES)!.mouth).toEqual(evenBarrel(clock, STRIKES)!.mouth)
    } finally { EVEN.on = false }
  })
})

describe('the machine of bars 33 and 34, pinned, blasted and clubbing: its moves by numbers', () => {
  const foot = (n: number): V3 => posed(n).feet[1]!
  const out = (rows: string[]): void => { if (process.env.ZZ_OUT) appendFileSync(process.env.ZZ_OUT, rows.join('\n') + '\n') }
  // the plate of the leg it stands on (the biggest box of that thigh) and the cannon's own frame (its pivot, and its line along x), on the figure as posed
  const plate = (): THREE.Mesh => (machine().look.object.getObjectByName('thigh.0')!.children.filter((c) => (c as THREE.Mesh).isMesh && (c as THREE.Mesh).geometry.type === 'BoxGeometry') as THREE.Mesh[]).reduce((a, b) => { const v = (m: THREE.Mesh): number => { const q = (m.geometry as THREE.BoxGeometry).parameters; return q.width * q.height * q.depth }; return v(b) > v(a) ? b : a })
  const middle = (o: THREE.Mesh): V3 => { machine().group.updateMatrixWorld(true); o.geometry.computeBoundingBox(); return page(o.geometry.boundingBox!.getCenter(new THREE.Vector3()).applyMatrix4(o.matrixWorld)) }
  const seat = (): THREE.Object3D => hull().children.find((c) => c.type === 'Group' && c.children.length === 1 && c.children[0]!.type === 'Group' && c.children[0]!.rotation.order === 'ZYX')!.children[0]!
  const shown = (o: THREE.Object3D): boolean => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true }
  const tubes = (): THREE.Mesh[] => { const all: THREE.Mesh[] = []; seat().traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh && m.geometry.type !== 'PlaneGeometry' && shown(m)) all.push(m) }); return all }
  // the cannon as posed: its pivot, its mouth (the furthest point of it along its own line) and, over a place on the floor, the lowest of it
  const cannon = (n: number): { pivot: V3; mouth: V3; seen: boolean; under(x: number, y: number): number | null } => {
    posed(n)
    const root = seat(), o = root.getWorldPosition(new THREE.Vector3()), line = root.localToWorld(new THREE.Vector3(1, 0, 0)).sub(o).normalize(), v = new THREE.Vector3()
    let reach = 0
    for (const m of tubes()) { const at = m.geometry.getAttribute('position'); for (let j = 0; j < at.count; j++) reach = Math.max(reach, v.fromBufferAttribute(at, j).applyMatrix4(m.matrixWorld).sub(o).dot(line)) }
    return {
      pivot: page(o), mouth: page(o.clone().addScaledVector(line, reach)), seen: tubes().length > 0,
      under: (x, y) => { const ray = new THREE.Raycaster(new THREE.Vector3(x - 960, 540 - y, -50), new THREE.Vector3(0, 0, 1)); const hit = ray.intersectObjects(tubes(), false)[0]; return hit ? hit.point.z : null }
    }
  }

  it('is where its laws say on every frame of its walk and from its walk\'s end on, the hull heaved up by its own blow and all, and the kit is told on every frame what it has lost and what time its look has', () => {
    const worst = POINTS.map(() => 0), then = clock.today(FROM)!.frame
    for (let n = UP; n <= END; n++) {
      const got = posed(n).points
      POINTS.forEach((p, i) => { const d = far(got[i]!, evenHull(clock, n, p[0]!, p[1]!, p[2]!)); worst[i] = Math.max(worst[i]!, d); expect(d, `frame ${n} point ${i}`).toBeLessThan(2) })
    }
    if (process.env.ZZ_OUT) console.log('LAWS from the foot going up on, worst pixels by point', worst.map((d) => d.toFixed(3)).join(' '))
    // while it walks the figure rocks the hull over its stepping feet, a roll and a dip to every foothold of the way: the law carries both
    let walking = 0
    for (let n = UNTIL; n < UP; n++) { const got = posed(n).points; POINTS.forEach((p, i) => { const d = far(got[i]!, evenHull(clock, n, p[0]!, p[1]!, p[2]!)); walking = Math.max(walking, d); expect(d, `frame ${n} point ${i}`).toBeLessThan(2) }) }
    if (process.env.ZZ_OUT) console.log('LAWS on the walk, worst pixels', walking.toFixed(3))
    for (let n = FROM; n <= END; n++) {
      const b = evenBody(clock, n), state = evenStance(clock, n).state!
      expect(state.frame, `frame ${n}`).toBe(then + n - FROM)
      // the plate's place is handed less the skid's shove of the frame (the kit moves the body by the shove after it has flown the plate), and whole once the skid is in the body's place
      expect(state.shed, `frame ${n}`).toEqual(n > BLAST ? { since: n - BLAST, to: { x: 680 - b.shove.x, y: 1010 - b.shove.y, z: 0 } } : null)
      if (n > BLAST + 12) expect(state.shed!.to, `frame ${n}`).toEqual({ x: 680, y: 1010, z: 0 })
      expect(state.carriage, `frame ${n}`).toBe(n <= TEARS)
      expect([state.shut, state.bare]).toEqual([false, 0])
      expect([b.shed, b.carriage]).toEqual([n > BLAST ? n - BLAST : null, n <= TEARS])
    }
  }, 240000)

  it('bears down on him three times, the sole lower by six in three frames each time and shoved back up four over the next eight, the hull throwing its weight on the foot with each, and when he throws the foot off it is gone up on the frame after, three times as fast as before and more, the hull rocking on three feet', () => {
    const rest = foot(HEAVED), rows = [`33.2+ (frame ${HEAVED}), the foot thrown off: up on the frame after, at its height the frame after that; the hull tips nose up and to its left, the eye dim`]
    // the two bearings: the hull sinks a little more each time, the leg lamps and the eye come up, and the sole does not move
    const sag = (n: number): number => evenBody(clock, n).sag
    expect(sag(clock.at('33.1'))).toBeCloseTo(0, 6)
    expect(sag(clock.at('33.1+'))).toBeGreaterThan(4.9)
    expect(sag(HEAVED)).toBeGreaterThan(9.9)
    expect(evenBody(clock, HEAVED).lamps[0]).toBeGreaterThan(evenBody(clock, clock.at('33.1+')).lamps[0]!)
    expect(evenBody(clock, clock.at('33.1+')).lamps[0]).toBeGreaterThan(1)
    expect(evenBody(clock, HEAVED).eye).toBeGreaterThan(evenBody(clock, clock.at('33.1')).eye)
    for (let k = -3; k <= 3; k++) { const p = foot(HEAVED + k); rows.push(`  ${k < 0 ? k : `+${k}`}  (${p[0].toFixed(1)}, ${p[1].toFixed(1)}) ${p[2].toFixed(1)} up   ${far(p, foot(HEAVED + k - 1)).toFixed(1)} a frame`) }
    // THE THREE STEPS, on 33.1, 33.1+ and 33.2. The sole's middle stands 36 over the floor to the first; with each it comes six lower in
    // three frames, lower on every one of them, is shoved back up four over the eight frames after, never down again in them, and is still
    // from there to the next: 36, 30, 34, 28, 32, 26, and 30 when he throws it off. It goes straight up and down the line it came down on.
    const steps = [clock.at('33.1'), clock.at('33.1+'), clock.at('33.2')], high = (n: number): number => foot(n)[2] - foot(clock.at('32.4+') + 1)[2] + 36
    expect(Math.abs(high(clock.at('32.4+') + 1) - 36)).toBeLessThan(0.01)
    steps.forEach((at, j) => {
      const from = 36 - 2 * j, next = j < 2 ? steps[j + 1]! : HEAVED
      expect(Math.abs(high(at) - from), `step ${j}`).toBeLessThan(0.01)
      for (let n = at + 1; n <= at + 3; n++) expect(high(n - 1) - high(n), `frame ${n} presses`).toBeGreaterThan(1.9)
      expect(Math.abs(high(at + 3) - (from - 6)), `step ${j} down`).toBeLessThan(0.01)
      for (let n = at + 4; n <= at + 11; n++) expect(high(n) - high(n - 1), `frame ${n} is shoved`).toBeGreaterThan(0.4)
      expect(Math.abs(high(at + 11) - (from - 2)), `step ${j} back`).toBeLessThan(0.01)
      expect(next - at).toBeGreaterThanOrEqual(11)
      for (let n = at + 11; n <= next; n++) expect(far(foot(n), foot(at + 11)), `frame ${n}`).toBeLessThan(0.01)
      rows.push(`  step ${j + 1}, frame ${at}: the sole ${high(at).toFixed(1)} up, ${high(at + 3).toFixed(1)} on ${at + 3}, ${high(at + 11).toFixed(1)} from ${at + 11}`)
    })
    expect(Math.abs(high(HEAVED) - 30)).toBeLessThan(0.01)
    expect(Math.abs(evenSole(clock, HEAVED)![2] - 30)).toBeLessThan(0.25)
    for (let n = clock.at('32.4+') + 1; n <= HEAVED; n++) expect(Math.hypot(foot(n)[0] - rest[0], foot(n)[1] - rest[1]), `frame ${n}`).toBeLessThan(3.5 * Math.abs(foot(n)[2] - rest[2]) / 6 + 0.01)
    // the hull throws its weight on the foot as it comes down on him and with each step: the nose goes down four degrees in two frames, is
    // borne back up, and is heaved up again before the next: [frames after, radians nose down], straight between
    const NODS = [[0, 0], [1, 0.035], [2, 0.07], [9, 0.05], [11, -0.01], [14, 0]] as const
    const one = (k: number): number => { if (k <= 0 || k >= 14) return 0; const j = NODS.findIndex((row) => row[0] >= k); const [a, b] = [NODS[j - 1]!, NODS[j]!]; return a[1] + ((b[1] - a[1]) * (k - a[0])) / (b[0] - a[0]) }
    const nod = (n: number): number => [clock.at('32.4+') + 1, ...steps].reduce((sum, at) => sum + one(n - at), 0)
    for (const at of steps) expect(nod(at + 2) - nod(at)).toBeGreaterThan(0.065)
    // all the while its top goes round over him off plumb, the nose kept low under those nods: once round in eighteen frames, the same way
    const round = (n: number, nose: number): [number, number] => { const [fore, left] = evenBody(clock, n).tip; return [Math.hypot(fore - nose, left), Math.atan2(left, fore - nose)] }
    for (let n = clock.at('32.4+') + 7; n <= HEAVED; n++) {
      expect(round(n, 0.03 + nod(n))[0], `frame ${n}`).toBeCloseTo(0.035, 5)
      expect(Math.sin(round(n, 0.03 + nod(n))[1] - round(n - 1, 0.03 + nod(n - 1))[1]), `frame ${n}`).toBeCloseTo(Math.sin((2 * Math.PI) / 18), 3)
    }
    const first = far(foot(HEAVED + 1), rest)
    expect(first).toBeGreaterThan(40)
    expect(foot(HEAVED + 1)[2] - rest[2]).toBeGreaterThan(40)
    expect(far(foot(HEAVED + 2), foot(HEAVED + 1))).toBeLessThan(first)
    // from the frame after that it is at its full height and still, through the blast, to two frames before it stamps (it rides the skid)
    const top = foot(HEAVED + 2)
    expect(top[2]).toBeGreaterThan(115)
    for (let n = HEAVED + 2; n <= BLAST; n++) expect(far(foot(n), top), `frame ${n}`).toBeLessThan(0.01)
    for (let n = BLAST + 12; n <= STAMP - 2; n++) expect(far(foot(n), [top[0] + FOOTHOLD, top[1], top[2]]), `frame ${n}`).toBeLessThan(0.01)
    // the hull: the sink is gone two frames after and it is tipped then; it totters on three feet, its top going round less and less off plumb,
    // and is level on the two frames before the blast and on its frame
    expect(sag(HEAVED + 2)).toBeCloseTo(0, 6)
    expect(evenBody(clock, HEAVED + 2).tip).toEqual([-0.04, 0.04])
    expect(evenBody(clock, HEAVED + 2).eye).toBeLessThan(1.2)
    for (let n = HEAVED + 16; n <= BLAST; n++) expect(evenBody(clock, n).shove).toEqual({ x: 0, y: 0 })
    for (let n = HEAVED + 16; n <= BLAST - 6; n++) {
      expect(round(n, 0)[0], `frame ${n}`).toBeGreaterThan(0.0199)
      expect(round(n, 0)[0], `frame ${n}`).toBeLessThanOrEqual(round(n - 1, 0)[0])
      if (n >= HEAVED + 18) expect(Math.sin(round(n, 0)[1] - round(n - 1, 0)[1]), `frame ${n}`).toBeCloseTo(Math.sin((2 * Math.PI) / 16), 3)
    }
    for (let n = BLAST - 2; n <= BLAST; n++) expect(evenBody(clock, n).tip, `frame ${n}`).toEqual([0, 0])
    for (let n = HEAVED + 16; n <= BLAST; n++) expect(sag(n)).toBeCloseTo(0, 6)
    out(rows)
  }, 240000)

  it('loses the plate of the leg it stands on: on the leg on the frame of the blast, off it on the next and thrown clear, lying where it fell to the end; the knee lamps gutter and the fire is the burst and the glint alone', () => {
    posed(BLAST)
    const on = middle(plate()), said = point(BLAST, 'plate')
    expect(far(on, said)).toBeLessThan(3)
    // the hull's totter moves it by a few pixels; it is where the blast finds it from two frames before
    posed(BLAST - 20)
    expect(far(middle(plate()), on)).toBeLessThan(6)
    posed(BLAST - 2)
    expect(far(middle(plate()), on)).toBeLessThan(0.01)
    const at = (n: number): V3 => { posed(n); return middle(plate()) }
    const rows = [`33.4 (frame ${BLAST}), the plate: on the leg at (${on[0].toFixed(1)}, ${on[1].toFixed(1)}) ${on[2].toFixed(1)} up on the frame of the blast`]
    for (let k = 1; k <= 3; k++) rows.push(`  +${k}  (${at(BLAST + k)[0].toFixed(1)}, ${at(BLAST + k)[1].toFixed(1)}) ${at(BLAST + k)[2].toFixed(1)} up   ${far(at(BLAST + k), at(BLAST + k - 1)).toFixed(1)} a frame`)
    // off on the next frame, and it does not creep off: its first frame is as fast as any (it flies evenly over the floor)
    expect(far(at(BLAST + 1), on)).toBeGreaterThan(15)
    expect(far(at(BLAST + 2), at(BLAST + 1))).toBeLessThan(1.5 * far(at(BLAST + 1), on))
    // it flies on over the floor from the leg to where it lies, while the hull skids under it and after: every frame takes it further down
    // the page and further back along the hull, none takes it back, and once it is clear of the shoved leg no frame's step over the floor
    // is a pixel off the step before
    const flown = Array.from({ length: 19 }, (_, k) => at(BLAST + k)), went = (k: number): number => Math.hypot(flown[k]![0] - flown[k - 1]![0], flown[k]![1] - flown[k - 1]![1])
    for (let k = 1; k <= 18; k++) {
      rows.push(`  flight +${k}  (${flown[k]![0].toFixed(1)}, ${flown[k]![1].toFixed(1)}) ${flown[k]![2].toFixed(1)} up   ${went(k).toFixed(2)} over the floor`)
      expect(flown[k]![0] - flown[k - 1]![0], `flight frame ${k}`).toBeGreaterThan(3)
      expect(flown[k]![1] - flown[k - 1]![1], `flight frame ${k}`).toBeGreaterThan(3)
      if (k > 4) expect(Math.abs(went(k) - went(k - 1)), `flight frame ${k}`).toBeLessThan(1)
    }
    const lies = at(BLAST + 18)
    expect(Math.hypot(lies[0] - 680, lies[1] - 1010)).toBeLessThan(1)
    expect(lies[2]).toBeLessThan(12)
    for (const n of [BLAST + 19, STRIKES, TEARS + 1, END]) expect(far(at(n), lies), `frame ${n}`).toBeLessThan(0.01)
    rows.push(`  it lies from frame ${BLAST + 18} at (${lies[0].toFixed(1)}, ${lies[1].toFixed(1)}) ${lies[2].toFixed(1)} up`)
    // the knees' lamps drop on the frame after and come back; no other group does then
    const lamps = (n: number): readonly number[] => evenBody(clock, n).lamps
    expect(lamps(BLAST)).toEqual([1, 1, 1, 1, 1])
    expect(lamps(BLAST + 1)).toEqual([1, 0.25, 1, 1, 1])
    expect(lamps(BLAST + 12)).toEqual([1, 1, 1, 1, 1])
    // the fire: after the rockets nothing burns but the glint from the frame of the blast and the burst from the frame after, where the plate sat
    const spent = Math.max(...evenRockets(clock).map((r) => r.lands)) + 40
    for (let n = Math.max(spent, clock.at('33.1')); n <= END; n++) expect(evenFire(clock, n).length > 0, `frame ${n}`).toBe(n > BLAST && n < BLAST + 18)
    const burst = evenFire(clock, BLAST + 1).find((f) => f.kind === 'puff' && f.r > 30) as { at: { x: number; y: number; z: number } }
    expect(far([burst.at.x, burst.at.y, burst.at.z], on)).toBeLessThan(3)
    out(rows)
  }, 240000)

  it('stamps: the raised foot rides the skid in the air, comes down in two frames a foothold back of where it was thrown off, and stays; the hull sinks on it, bounces on its legs and does not tip', () => {
    const [stamp] = evenStamps(clock)
    expect(stamp).toMatchObject({ at: '33.4+', frame: STAMP })
    const down = foot(STAMP), rows = [`33.4+ (frame ${STAMP}), the stamp: the sole down at (${down[0].toFixed(1)}, ${down[1].toFixed(1)}) ${down[2].toFixed(1)} up`]
    expect(far(stamp!.on, down)).toBeLessThan(1.5)
    expect(down[2]).toBeLessThan(4)
    for (let k = -3; k <= 3; k++) { const p = foot(STAMP + k); rows.push(`  ${k < 0 ? k : `+${k}`}  (${p[0].toFixed(1)}, ${p[1].toFixed(1)}) ${p[2].toFixed(1)} up   ${far(p, foot(STAMP + k - 1)).toFixed(1)} a frame`) }
    expect(foot(STAMP - 2)[2]).toBeGreaterThan(115)
    expect(far(down, foot(STAMP - 1))).toBeGreaterThan(1.5 * far(foot(STAMP - 1), foot(STAMP - 2)))
    for (let n = STAMP; n <= END; n++) expect(far(foot(n), down), `frame ${n}`).toBeLessThan(0.01)
    // a foothold back of where it would have come down on him, had he not held it
    expect(Math.hypot(down[0] - 483.5, down[1] - 561.4)).toBeLessThan(1.5)
    for (let n = STAMP - 2; n <= STAMP + 12; n++) expect(evenBody(clock, n).tip, `frame ${n}`).toEqual([0, 0])
    expect(evenBody(clock, STAMP).sag).toBeCloseTo(0, 6)
    // down on the frame after, up at its standing height four frames on and no higher, down again less far, and level for good twenty-six
    // frames after the first
    expect(evenBody(clock, STAMP + 1).sag).toBeCloseTo(10, 6)
    expect(evenBody(clock, STAMP + 5).sag).toBeCloseTo(0, 6)
    expect(evenBody(clock, STAMP + 9).sag).toBeGreaterThan(2)
    expect(evenBody(clock, STAMP + 9).sag).toBeLessThan(evenBody(clock, STAMP + 1).sag / 2)
    for (let n = STAMP + 27; n <= clock.at('34.2+') - 18; n++) expect(evenBody(clock, n).sag, `frame ${n}`).toBeCloseTo(0, 6)
    expect(evenBody(clock, STAMP)).toMatchObject({ x: 700, y: 704, heading: Math.PI, shove: { x: 0, y: 0 } })
    out(rows)
  }, 240000)

  it('raises the cannon upright out of its bay, lets it fall forward like a mast, fastest where it strikes, and stops it dead with its underside where he has braced himself; the hull takes the stop once', () => {
    const rises = clock.at('34.1'), up = clock.at('34.2'), rows: string[] = []
    // the number the figure is posed with, and what the law says of it, against the posed figure on every frame it is out
    expect(evenBody(clock, rises).turret).toBe(0)
    expect(evenBarrel(clock, up - 1)).toBeNull()
    for (let n = rises + 1; n <= up; n++) expect(evenBody(clock, n).turret).toBeGreaterThan(evenBody(clock, n - 1).turret)
    for (let n = up; n <= STRIKES - 3; n++) expect(evenBody(clock, n).turret).toBeCloseTo(0.46, 6)
    // the hull winds under the upright cannon: it rocks back, nose up, and crouches, most of all eight frames before the strike, throws itself
    // forward and is level and up again on the frame the barrel begins to fall, and through the fall
    for (let n = STRIKES - 17; n <= STRIKES - 8; n++) { expect(evenBody(clock, n).tip[0], `frame ${n}`).toBeLessThan(evenBody(clock, n - 1).tip[0]); expect(evenBody(clock, n).sag, `frame ${n}`).toBeGreaterThan(evenBody(clock, n - 1).sag) }
    expect(evenBody(clock, STRIKES - 8)).toMatchObject({ tip: [-0.1, 0], sag: 8 })
    for (let n = STRIKES - 3; n <= STOPS; n++) expect(evenBody(clock, n), `frame ${n}`).toMatchObject({ tip: [0, 0], sag: 0 })
    for (let n = STRIKES - 2; n <= STOPS; n++) expect(evenBody(clock, n).turret).toBeGreaterThan(evenBody(clock, n - 1).turret)
    for (let n = STOPS; n <= TEARS; n++) expect(evenBody(clock, n).turret).toBe(evenBody(clock, STOPS).turret)
    let worst = 0
    for (let n = up; n <= TEARS; n++) {
      const law = evenBarrel(clock, n)!, fig = cannon(n)
      expect(fig.seen, `frame ${n}`).toBe(true)
      worst = Math.max(worst, far(law.pivot, fig.pivot), far(law.mouth, fig.mouth))
      expect(far(law.pivot, fig.pivot), `frame ${n} pivot`).toBeLessThan(2)
      expect(far(law.mouth, fig.mouth), `frame ${n} mouth`).toBeLessThan(2.5)
    }
    // upright it stands a little short of plumb; it stops between 14 and 20 degrees over level
    const deg = (n: number): number => (evenBarrel(clock, n)!.over * 180) / Math.PI
    expect(deg(up)).toBeGreaterThan(80)
    expect(deg(STRIKES)).toBeGreaterThan(50)
    expect(deg(STRIKES)).toBeLessThan(58)
    expect(deg(STOPS)).toBeGreaterThan(14)
    expect(deg(STOPS)).toBeLessThan(20)
    expect(deg(STOPS)).toBeCloseTo((EVEN_RIDES.stops * 180) / Math.PI, 3)
    // the place along it that meets him: its underside there, by the law and on the posed figure, on the frame it strikes and on the frame it stops
    const under = (n: number): V3 => evenBarrel(clock, n)!.under(EVEN_RIDES.along)
    for (const n of [STRIKES, STOPS]) { const p = under(n), seen = cannon(n).under(p[0], p[1])!; expect(Math.abs(seen - p[2]), `frame ${n} underside`).toBeLessThan(3) }
    // at the stop that place is 130 ahead of the hull's middle on its middle line, 284 over the floor (the crest under his shoes is 222 up there)
    const b = evenBody(clock, STOPS), rider = pointOf(b, 130, 0, 0)
    expect(Math.hypot(under(STOPS)[0] - rider.x, under(STOPS)[1] - rider.y)).toBeLessThan(0.5)
    expect(Math.abs(under(STOPS)[2] - 284)).toBeLessThan(0.5)
    expect(Math.abs(cannon(STOPS).under(rider.x, rider.y)! - 284)).toBeLessThan(3)
    // the strike: that place of the barrel falls faster on each frame into the strike, goes on as fast to the stop, and is dead on the frame after
    const speed = (n: number): number => far(under(n), under(n - 1))
    rows.push(`34.2+ (frame ${STRIKES}), the cannon falls on him: the underside ${EVEN_RIDES.along.toFixed(1)} pixels from the pivot; ${deg(STRIKES).toFixed(1)} degrees over level on the strike, stopped dead on frame ${STOPS} at ${deg(STOPS).toFixed(2)} degrees`)
    for (let k = -3; k <= 5; k++) { const p = under(STRIKES + k); rows.push(`  ${k < 0 ? k : `+${k}`}  (${p[0].toFixed(1)}, ${p[1].toFixed(1)}) ${p[2].toFixed(1)} up   ${k > -3 ? speed(STRIKES + k).toFixed(1) : '0.0'} a frame   ${deg(STRIKES + k).toFixed(1)} degrees`) }
    expect(speed(STRIKES - 1)).toBeGreaterThan(speed(STRIKES - 2))
    expect(speed(STRIKES)).toBeGreaterThan(speed(STRIKES - 1))
    expect(speed(STRIKES)).toBeGreaterThan(50)
    for (let n = STRIKES + 1; n <= STOPS; n++) expect(speed(n)).toBeGreaterThan(0.9 * speed(STRIKES))
    // the stop: the barrel does not swing again; the hull is knocked down and forward on its legs on the frame after, once, and is still again before the tear
    expect(speed(STOPS + 1)).toBeLessThan(speed(STOPS) / 3)
    expect(evenBody(clock, STOPS)).toMatchObject({ tip: [0, 0] })
    expect(evenBody(clock, STOPS).sag).toBeCloseTo(0, 6)
    expect(evenBody(clock, STOPS + 1).sag).toBeGreaterThan(8)
    expect(evenBody(clock, STOPS + 1).tip[0]).toBeGreaterThan(0.03)
    for (let n = STOPS + 9; n <= TEARS; n++) { expect(evenBody(clock, n).tip).toEqual([0, 0]); expect(evenBody(clock, n).sag).toBeCloseTo(0, 6) }
    // the eye is up through the rise and the fall
    expect(evenBody(clock, STRIKES).eye).toBeGreaterThan(evenBody(clock, rises).eye + 0.9)
    const said = evenStrikes(clock)[2]!
    expect(said).toMatchObject({ at: '34.2+', frame: STRIKES, with: 'barrel' })
    expect(said.on).toEqual(under(STRIKES))
    if (process.env.ZZ_OUT) console.log('BARREL worst pixels, law against figure', worst.toFixed(3))
    out(rows)
  }, 240000)

  it('says how high the top of the clear lid lies over the same place, and whether the place is over the letters on the plate', () => {
    const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, 0, -1)
    const struck = (thing: THREE.Object3D, x: number, y: number): number | null => { ray.set(new THREE.Vector3(x - 960, 540 - y, 2000), down); const hit = ray.intersectObject(thing, false)[0]; return hit ? hit.point.z : null }
    const button = machine().look.object.getObjectByName('boss-button')!
    let lid: THREE.Mesh | null = null, word: THREE.Mesh | null = null
    machine().look.object.traverse((o) => { const mesh = o as THREE.Mesh, stuff = mesh.material as THREE.Material; if (mesh.isMesh && !Array.isArray(stuff) && stuff.transparent && stuff.opacity < 0.1 && mesh.geometry.type === 'ExtrudeGeometry') lid = mesh })
    for (const kid of button.children) { const mesh = kid as THREE.Mesh; if (mesh.isMesh && (mesh.material as THREE.MeshBasicMaterial).isMeshBasicMaterial) word = mesh }
    expect(lid).not.toBeNull()
    expect(word).not.toBeNull()
    for (const n of [clock.at('29.2') + 5, clock.at('30.2+'), clock.at('30.4+'), clock.at('34.1') + 10, TEARS + 12, END - 1]) {
      posed(n)
      for (const fore of [-64, -30, 0, 40, 74, 82]) for (const left of [-20, 0, 20]) {
        const at = evenHull(clock, n, fore, left, 131.6 - 0.1305 * fore), said = evenDeck(clock, n, at[0], at[1])!, real = struck(lid!, at[0], at[1])
        expect(real, `frame ${n} at ${fore},${left}`).not.toBeNull()
        expect(Math.abs(real! - said.lid), `frame ${n} at ${fore},${left}`).toBeLessThan(n < clock.at('30.1') ? 2 : 1.5)
        expect(said.lid - said.high, `frame ${n} at ${fore},${left}`).toBeGreaterThan(5.7)
        expect(said.lid - said.high, `frame ${n} at ${fore},${left}`).toBeLessThan(n < clock.at('30.1') ? 6.6 : 5.9)
      }
    }
    // over the lid's own reach, which is wider and longer than the plate's flat: the figure's lid is under every place the file answers for,
    // its top where the file says, and there is no lid where the file answers nothing
    for (const n of [clock.at('29.2') + 5, clock.at('30.4+'), clock.at('34.1') + 10, END - 1]) {
      posed(n)
      const mark = (fore: number, left: number): readonly [number, number, number] => evenHull(clock, n, fore, left, 131.6 + 5.8 - 0.1305 * fore)
      for (let fore = -90; fore <= 110; fore += 3) for (let left = -39; left <= 39; left += 3) {
        const at = mark(fore, left), said = evenLid(clock, n, at[0], at[1]), real = struck(lid!, at[0], at[1])
        if (said) {
          expect(real, `frame ${n} at ${fore},${left}`).not.toBeNull()
          expect(Math.abs(real! - said.high), `frame ${n} at ${fore},${left}`).toBeLessThan(n < clock.at('30.1') ? 2.5 : 2)
          expect(Math.hypot(said.fore - fore, said.left - left), `frame ${n} at ${fore},${left}`).toBeLessThan(0.05)
          const deck = evenDeck(clock, n, at[0], at[1])
          if (deck) expect(deck.lid).toBeCloseTo(said.high, 2)
        }
        // where the figure has a lid and the file answers nothing, the lid's edge is within five pixels, going outward
        if (!said && real !== null) { const far = Math.hypot(fore - 10, left), out = mark(fore + (5 * (fore - 10)) / far, left + (5 * left) / far); expect(struck(lid!, out[0], out[1]), `frame ${n} at ${fore},${left} has a lid and no answer`).toBeNull() }
      }
      // as far ahead as a shoe may stand on it, past the plate's flat
      const front = mark(97, 0)
      expect(evenDeck(clock, n, front[0], front[1])).toBeNull()
      expect(evenLid(clock, n, front[0], front[1])).not.toBeNull()
      for (const [fore, left] of [[108, 0], [-88, 0], [0, 38], [0, -38], [98, 30], [-78, -30]] as const) { const off = mark(fore, left); expect(evenLid(clock, n, off[0], off[1]), `frame ${n} at ${fore},${left}`).toBeNull() }
    }
    // the letters: their box on the level figure, in the hull's measures, is the box the file answers by
    const n = clock.at('30.4+'), b = evenBody(clock, n)
    posed(n)
    const box = new THREE.Box3().setFromObject(word!, true), ahead = [b.x - (box.max.x + 960), b.x - (box.min.x + 960)], aside = [540 - box.max.y - b.y, 540 - box.min.y - b.y]
    const over = (fore: number, left: number): boolean => { const at = evenHull(clock, n, fore, left, 131.6 - 0.1305 * fore); return evenDeck(clock, n, at[0], at[1])!.word }
    for (const left of [aside[0]! + 1, 0, aside[1]! - 1]) for (const fore of [ahead[0]! + 1, 0, ahead[1]! - 1]) expect(over(fore, left), `${fore},${left}`).toBe(true)
    for (const [fore, left] of [[ahead[0]! - 1.5, 0], [ahead[1]! + 1.5, 0], [0, aside[0]! - 1.5], [0, aside[1]! + 1.5], [74, 0], [-60, 0], [10, 20]] as const) expect(over(fore, left), `${fore},${left}`).toBe(false)
  })

  it('says how high its deck lies over a page place: the flat plate of the posed figure is there on every frame, level, tipped, staggering or leaned, and once the cannon is gone nothing of it lies over the plate', () => {
    const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, 0, -1)
    const struck = (things: THREE.Object3D[], x: number, y: number): number | null => { ray.set(new THREE.Vector3(x - 960, 540 - y, 2000), down); const hit = ray.intersectObjects(things, true)[0]; return hit ? hit.point.z : null }
    const solid = (): THREE.Object3D[] => {
      const out: THREE.Object3D[] = []
      machine().look.object.traverse((o) => {
        const mesh = o as THREE.Mesh
        if (!mesh.isMesh || mesh.geometry instanceof THREE.CircleGeometry) return
        const stuff = mesh.material as THREE.Material
        if (!Array.isArray(stuff) && stuff.transparent) return
        for (let q: THREE.Object3D | null = mesh; q; q = q.parent) if (!q.visible) return
        out.push(mesh)
      })
      return out
    }
    const plate = machine().look.object.getObjectByName('boss-button')!
    for (const n of [clock.at('29.2') + 5, clock.at('30.2+'), clock.at('34.1') + 10, clock.at('34.1') + 16, STOPS + 1, TEARS + 1, TEARS + 12, clock.at('34.4') + 14, END - 1]) {
      posed(n)
      for (const fore of [-64, -30, 0, 40, 74, 82]) for (const left of [-20, -9, 0, 9, 20]) {
        const at = evenHull(clock, n, fore, left, 131.6 - 0.1305 * fore), said = evenDeck(clock, n, at[0], at[1])!
        expect(said, `frame ${n} at ${fore},${left}`).not.toBeNull()
        expect(Math.hypot(said.fore - fore, said.left - left), `frame ${n} at ${fore},${left}`).toBeLessThan(0.05)
        expect(said.high, `frame ${n} at ${fore},${left}`).toBeCloseTo(at[2], 2)
        expect(said.rest, `frame ${n} at ${fore},${left}`).toBeCloseTo(131.6 - 0.1305 * fore, 2)
        // the figure's plate is there (the leaned figure is held to its law less closely than the level one)
        const real = struck([plate], at[0], at[1])
        expect(real, `frame ${n} at ${fore},${left}`).not.toBeNull()
        expect(Math.abs(real! - said.high), `frame ${n} at ${fore},${left}`).toBeLessThan(n < clock.at('30.1') ? 2 : 1.5)
        // and from the frame after the cannon is torn off nothing of the figure lies over it
        if (n > TEARS) expect(struck(solid(), at[0], at[1])! - real!, `frame ${n} at ${fore},${left}`).toBeLessThan(0.01)
      }
      // it says nothing where the plate is not: over the helm's crest, over the lid, beside the rails, off the hull
      for (const [fore, left] of [[120, 0], [-110, 0], [0, 40], [0, -40], [400, 0]] as const) { const off = evenHull(clock, n, fore, left, 131.6 - 0.1305 * fore); expect(evenDeck(clock, n, off[0], off[1]), `frame ${n} at ${fore},${left}`).toBeNull() }
    }
    // where he comes down on it at the end of bar 34, 74 ahead of the middle of the hull on its middle line: not as high as the helm's wall
    // a stride ahead of that place
    const b = evenBody(clock, END - 12), there = evenDeck(clock, END - 12, b.x - 74, b.y)!
    expect(there.high).toBeGreaterThan(115)
    expect(there.high).toBeLessThan(128)
    posed(END - 12)
    expect(struck(solid(), b.x - 74, b.y)!).toBeCloseTo(there.high, 0)
    expect(struck(solid(), b.x - 108, b.y)!).toBeGreaterThan(there.high + 60)
  })

  it('says whether a place of the room is under the skin of its helm and how deep: the shell of the posed figure is there, to a pixel, level, leaned, bucking, staggering and walking, and the halves stand shut wherever it says so', () => {
    // the two halves of the figure's helm (each carries one square lamp bar down its front edge) and the shell of each, its first part
    const halves: THREE.Object3D[] = []
    machine().look.object.traverse((o) => {
      const bar = (o as THREE.Mesh).geometry as THREE.BoxGeometry | undefined
      if (bar?.type === 'BoxGeometry' && bar.parameters.width === 7 && bar.parameters.height === 7 && bar.parameters.depth === 90 && !halves.includes(o.parent!)) halves.push(o.parent!)
    })
    expect(halves).toHaveLength(2)
    const shells = halves.map((h) => h.children[0] as THREE.Mesh)
    for (const shell of shells) expect(shell.geometry.type).toBe('ExtrudeGeometry')
    posed(FROM)
    const shutAt = halves.map((h) => h.rotation.x)
    const world = (p: readonly number[]): THREE.Vector3 => new THREE.Vector3(p[0]! - 960, 540 - p[1]!, p[2]!)
    const ray = new THREE.Raycaster(), face = new THREE.Triangle(), nearest = new THREE.Vector3()
    // lines through the helm, in the hull's measures at rest: down through the roof, in through each side wall, in through each end
    const lines: [V3, V3][] = []
    for (const fore of [100, 108, 120, 135, 150, 165, 172]) for (const left of [-62, -50, -35, -20, -8, 8, 20, 35, 50, 62]) lines.push([[fore, left, 300], [fore, left, 110]])
    for (const fore of [102, 120, 140, 160, 170]) for (const up of [125, 140, 160, 180, 200, 215]) for (const side of [-1, 1]) lines.push([[fore, 110 * side, up - 0.1305 * (fore - 140)], [fore, 0, up - 0.1305 * (fore - 140)]])
    for (const left of [-55, -45, -30, -10, 10, 30, 45, 55]) for (const up of [130, 150, 185, 195, 205]) { lines.push([[230, left, up - 12], [140, left, up]]); lines.push([[50, left, up + 12], [140, left, up]]) }
    const rows: string[] = []
    const frames = [FROM + 5, FROM + 17, clock.at('29.2') + 4, clock.at('29.2+') + 3, clock.at('29.3'), clock.at('29.3+') + 1, clock.at('29.4') + 1, clock.at('29.4+') + 1, clock.at('29.4+') + 7, clock.at('30.2+') + 5, clock.at('30.4+'), clock.at('31.3'), clock.at('32.1') + 14, TEARS + 12, END - 1]
    for (const n of frames) {
      posed(n)
      halves.forEach((h, i) => expect(h.rotation.x, `frame ${n}`).toBeCloseTo(shutAt[i]!, 9))
      // every face of the two shells in the room, save the two that lie against each other on the middle line: those are no skin
      const faces: THREE.Vector3[][] = []
      for (const shell of shells) {
        const at = shell.geometry.getAttribute('position'), order = shell.geometry.getIndex(), count = order ? order.count : at.count
        for (let k = 0; k < count; k += 3) {
          const three = [0, 1, 2].map((j) => new THREE.Vector3().fromBufferAttribute(at, order ? order.getX(k + j) : k + j).applyMatrix4(shell.matrixWorld))
          if (!three.every((v) => { const said = evenHelm(clock, n, v.x + 960, 540 - v.y, v.z); return said !== null && Math.abs(said.left) < 2.6 })) faces.push(three)
        }
      }
      const off = (v: THREE.Vector3): number => { let least = Infinity; for (const f of faces) { face.set(f[0]!, f[1]!, f[2]!); face.closestPointToPoint(v, nearest); least = Math.min(least, nearest.distanceTo(v)) } return least }
      const both = shells.map((m) => { const stuff = m.material as THREE.Material, was = stuff.side; stuff.side = THREE.DoubleSide; return [stuff, was] as const })
      let worst = 0, met = 0
      for (const [a, z] of lines) {
        const A = world(evenHull(clock, n, a[0], a[1], a[2])), Z = world(evenHull(clock, n, z[0], z[1], z[2])), along = Z.clone().sub(A).normalize()
        ray.set(A, along)
        ray.far = A.distanceTo(Z)
        const hit = ray.intersectObjects(shells, false)[0]
        if (!hit) continue
        met++
        // a pixel and a half short of the figure's skin on the line: outside, it says nothing
        const before = hit.point.clone().addScaledVector(along, -1.5)
        expect(evenHelm(clock, n, before.x + 960, 540 - before.y, before.z), `frame ${n} line ${a.join()}`).toBeNull()
        // one, three and five past it: in the shell, and as deep as the figure's nearest face is far
        for (const d of [1, 3, 5]) {
          const v = hit.point.clone().addScaledVector(along, d), real = off(v), said = evenHelm(clock, n, v.x + 960, 540 - v.y, v.z)
          if (!said) { expect(real, `frame ${n} line ${a.join()} ${d} in`).toBeLessThan(1); continue }
          expect(said.shell, `frame ${n} line ${a.join()} ${d} in`).toBe(true)
          expect(said.shut, `frame ${n}`).toBe(true)
          expect(Math.abs(said.deep - real), `frame ${n} line ${a.join()} ${d} in`).toBeLessThan(1)
          expect(said.deep, `frame ${n} line ${a.join()} ${d} in`).toBeLessThan(d + 0.5)
          worst = Math.max(worst, Math.abs(said.deep - real))
        }
      }
      for (const [stuff, was] of both) stuff.side = was
      expect(met, `frame ${n}`).toBeGreaterThan(150)
      rows.push(`frame ${n}: ${met} lines meet the shell; the law is off the figure by at most ${worst.toFixed(2)}`)
      // the brow on the middle line, where a hand may hold it, is skin: just over it nothing, five under it five deep
      const brow = evenHull(clock, n, 140, 0, 222), under = evenHull(clock, n, 140, 0, 217), over = evenHull(clock, n, 140, 0, 224)
      expect(evenHelm(clock, n, over[0], over[1], over[2]), `frame ${n}`).toBeNull()
      expect(evenHelm(clock, n, brow[0], brow[1], brow[2])!.deep, `frame ${n}`).toBeLessThan(0.6)
      expect(evenHelm(clock, n, under[0], under[1], under[2])!.deep, `frame ${n}`).toBeGreaterThan(4.4)
      expect(evenHelm(clock, n, under[0], under[1], under[2])!.deep, `frame ${n}`).toBeLessThan(5.6)
      // under the roof it is hollow, deep under the skin; the hollow is open to the rear on the middle line and walled beside it
      const hollow = evenHull(clock, n, 140, 0, 150), said = evenHelm(clock, n, hollow[0], hollow[1], hollow[2])!
      expect(said.shell, `frame ${n}`).toBe(false)
      expect(said.deep, `frame ${n}`).toBeGreaterThan(25)
      expect(Math.hypot(said.fore - 140, said.left, said.rest - 150), `frame ${n}`).toBeLessThan(0.001)
      const wall = evenHull(clock, n, 140, 48, 150)
      expect(evenHelm(clock, n, wall[0], wall[1], wall[2])!.shell, `frame ${n}`).toBe(true)
      // and nothing beside it, behind it, ahead of it, or under its foot in the hull
      for (const [fore, left, up] of [[140, 72, 150], [140, -72, 150], [88, 0, 200], [182, 0, 190], [140, 50, 108], [0, 0, 140]] as const) { const p = evenHull(clock, n, fore, left, up); expect(evenHelm(clock, n, p[0], p[1], p[2]), `frame ${n} at ${fore},${left},${up}`).toBeNull() }
    }
    // the halves of the figure stand shut on every frame it says so, and stand apart on every frame it says they do
    let apart = 0
    for (let n = FROM; n <= END; n++) {
      posed(n)
      const inside = evenHull(clock, n, 140, 0, 215), said = evenHelm(clock, n, inside[0], inside[1], inside[2])!
      const open = halves.some((h, i) => Math.abs(h.rotation.x - shutAt[i]!) > 1e-9)
      expect(said.shut, `frame ${n}`).toBe(!open)
      if (open) apart++
    }
    expect(evenHelm(clock, clock.at('32.3'), ...evenHull(clock, clock.at('32.3'), 140, 0, 215))!.shut).toBe(true)
    expect(evenHelm(clock, clock.at('32.3') + 1, ...evenHull(clock, clock.at('32.3') + 1, 140, 0, 215))!.shut).toBe(false)
    expect(evenHelm(clock, clock.at('33.4+') + 14, ...evenHull(clock, clock.at('33.4+') + 14, 140, 0, 215))!.shut).toBe(true)
    out([...rows, `the helm's halves stand apart on ${apart} frames, from the frame after 32.3 to the thirteenth after 33.4+; shut on every other frame of bars 29 to 34`])
  }, 240000)

  it('has the cannon on its seat on the frame it is torn and nowhere on the next: the bay shut, the number nought, the lamps of the hull low and the eye dim', () => {
    const torn = evenTorn(clock)
    expect(torn).toMatchObject({ at: '34.3', frame: TEARS, gone: TEARS + 1 })
    expect(far(torn.pivot, cannon(TEARS).pivot)).toBeLessThan(2)
    expect(cannon(TEARS).seen).toBe(true)
    for (const n of [TEARS + 1, TEARS + 2, TEARS + 20, END]) {
      expect(evenBarrel(clock, n), `frame ${n}`).toBeNull()
      expect(evenBody(clock, n).turret).toBe(0)
      expect(cannon(n).seen, `frame ${n}`).toBe(false)
    }
    expect(evenBody(clock, TEARS).lamps).toEqual([1, 1, 1, 1, 1])
    expect(evenBody(clock, TEARS + 1).lamps[2]).toBeCloseTo(0.2, 6)
    expect(evenBody(clock, TEARS + 1).eye).toBeLessThan(1)
    expect(evenBody(clock, END).lamps).toEqual([1, 1, 1, 1, 1])
    expect(evenBody(clock, END)).toMatchObject({ x: 700, y: 704, heading: Math.PI, shove: { x: 0, y: 0 }, turret: 0, carriage: false })
    // it staggers on where it stands: when the wrench is out of it its top goes on round off plumb, less and less, to the end of the bar
    for (let n = TEARS + 15; n <= END; n++) {
      const size = (k: number): number => Math.hypot(...evenBody(clock, k).tip)
      expect(size(n), `frame ${n}`).toBeGreaterThan(0.0179)
      expect(size(n), `frame ${n}`).toBeLessThan(size(n - 1))
      expect(size(n), `frame ${n}`).toBeLessThan(0.04)
    }
    out([`34.3 (frame ${TEARS}), the cannon torn off: its pivot on that frame (${torn.pivot[0].toFixed(1)}, ${torn.pivot[1].toFixed(1)}) ${torn.pivot[2].toFixed(1)} up; gone from the hull on frame ${torn.gone}`])
  }, 240000)
})

// Bars 35 to 37: the lamps go out, the lid is burst off, the three bores fire and it comes on. The last keyed frame, and the frame of the burst.
const OUT = clock.at('37.3'), BURST = clock.at('36.1')

describe('the machine of bars 35 to 37, dark, bursting and firing: its moves by numbers', () => {
  const lit = (o: THREE.Object3D): boolean => { for (let q: THREE.Object3D | null = o; q; q = q.parent) if (!q.visible) return false; return true }
  // The clear slab of the lid on the figure, and the eight corners of the box it fills, in the room, in the order the file names them.
  const pane = (): THREE.Mesh => {
    let found: THREE.Mesh | null = null
    machine().look.object.traverse((o) => { const mesh = o as THREE.Mesh, stuff = mesh.material as THREE.Material; if (mesh.isMesh && !Array.isArray(stuff) && stuff.transparent && stuff.opacity < 0.1 && mesh.geometry.type === 'ExtrudeGeometry') found = mesh })
    return found!
  }
  const slab = (): V3[] => {
    const mesh = pane()
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
    const b = mesh.geometry.boundingBox!
    return [b.min.z, b.max.z].flatMap((w) => ([[1, -1], [1, 1], [-1, 1], [-1, -1]] as const).map(([i, j]) => page(new THREE.Vector3(i > 0 ? b.max.x : b.min.x, j > 0 ? b.max.y : b.min.y, w).applyMatrix4(mesh.matrixWorld))))
  }
  const mid = (ps: readonly V3[]): V3 => [0, 1, 2].map((k) => ps.reduce((sum, p) => sum + p[k]!, 0) / ps.length) as unknown as V3
  // Every solid part of the posed figure that is shown: no lamp, no glow, no glass, nothing that lies flat on the floor.
  const solid = (): THREE.Mesh[] => {
    const out: THREE.Mesh[] = []
    machine().look.object.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh || mesh.geometry instanceof THREE.CircleGeometry || mesh.geometry instanceof THREE.PlaneGeometry) return
      const stuff = mesh.material as THREE.Material
      if (Array.isArray(stuff) || stuff.transparent || !(stuff instanceof THREE.MeshStandardMaterial) || !lit(mesh)) return
      out.push(mesh)
    })
    return out
  }
  const ways = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]].map((d) => new THREE.Vector3(d[0], d[1], d[2]).normalize())
  const ray = new THREE.Raycaster()
  // how far a point of the room is from the nearest solid part, looked for along fourteen lines out of it (both faces of every part count)
  const clear = (x: number, y: number, z: number): number => {
    const parts = solid(), sides = parts.map((p) => (p.material as THREE.Material).side)
    parts.forEach((p) => { (p.material as THREE.Material).side = THREE.DoubleSide })
    try {
      let least = Infinity
      for (const d of ways) { ray.set(new THREE.Vector3(x - 960, 540 - y, z), d); const hit = ray.intersectObjects(parts, false)[0]; if (hit && hit.distance < least) least = hit.distance }
      return least
    } finally { parts.forEach((p, i) => { (p.material as THREE.Material).side = sides[i]! }) }
  }
  const tell = (row: string): void => { if (process.env.ZZ_OUT) appendFileSync(process.env.ZZ_OUT, row + '\n') }

  it('goes dark where it stands in bar 35: it does not step or sink; its lamps go out group by group, each with the same flicker, the eye with the last; its top goes round off plumb less and less; then the core under the glass goes white and the hull trembles from side to side, more on every frame, to the frame of the burst', () => {
    for (let n = END; n < BURST; n++) expect(evenBody(clock, n), `frame ${n}`).toMatchObject({ x: 700, y: 704, heading: Math.PI, shove: { x: 0, y: 0 }, sag: 0, turret: 0 })
    const goes: readonly (readonly [number, readonly number[], boolean])[] = [[clock.at('35.1') + 1, [3], false], [clock.at('35.2'), [0, 1], false], [clock.at('35.3'), [2, 4], true]]
    const flicker = [[0, 0.25], [2, 0.8], [4, 0.1], [7, 0.5], [9, 0.05], [12, 0.25]] as const
    for (const [from, groups, eye] of goes) {
      // the levels of the group as shares of what they burn at: its lamps, and the eye where it goes with them
      const level = (n: number): number[] => { const b = evenBody(clock, n); return [...groups.map((g) => b.lamps[g]!), ...(eye ? [b.eye / 2] : [])] }
      for (let n = END; n < from; n++) for (const v of level(n)) expect(v, `frame ${n}`).toBeCloseTo(1, 6)
      for (const [k, share] of flicker) for (const v of level(from + k)) expect(v, `frame ${from + k}`).toBeCloseTo(share, 6)
      for (let n = from + 15; n <= BURST; n++) for (const v of level(n)) expect(v, `frame ${n}`).toBeCloseTo(0, 9)
    }
    // the core: as it stands to 35.4, brighter and whiter on each of the next eight frames, full and white from there to the burst
    const whitens = clock.at('35.4')
    for (let n = END + 1; n <= whitens; n++) expect(evenBody(clock, n).form, `frame ${n}`).toMatchObject({ stage: 0, burst: -1, core: 0.3, white: 0, bores: [0, 0, 0] })
    for (let n = whitens + 1; n <= whitens + 8; n++) {
      const a = evenBody(clock, n - 1).form!, b = evenBody(clock, n).form!
      expect(b.core, `frame ${n}`).toBeGreaterThan(a.core)
      expect(b.white, `frame ${n}`).toBeGreaterThan(a.white)
    }
    for (let n = whitens + 8; n < BURST; n++) expect(evenBody(clock, n).form, `frame ${n}`).toMatchObject({ stage: 0, burst: -1, core: 1, white: 1, bores: [0, 0, 0] })
    // the stagger it was left in dies: less on every frame to 35.4
    const size = (n: number): number => Math.hypot(...evenBody(clock, n).tip)
    for (let n = END + 1; n <= whitens; n++) {
      expect(size(n), `frame ${n}`).toBeLessThan(size(n - 1))
      expect(size(n), `frame ${n}`).toBeGreaterThan(0.0139)
    }
    // the tremble: from ten frames after 35.4 the top is over to one side on one frame and to the other on the next, no nose in it, further each time
    for (let n = whitens + 10; n < BURST; n++) {
      const now = evenBody(clock, n).tip, was = evenBody(clock, n - 1).tip
      expect(now[0], `frame ${n}`).toBeCloseTo(0, 6)
      expect(Math.abs(now[1]), `frame ${n}`).toBeGreaterThanOrEqual(0.004)
      expect(Math.abs(now[1]), `frame ${n}`).toBeLessThanOrEqual(0.012)
      if (n > whitens + 10) {
        expect(Math.sign(now[1]), `frame ${n}`).toBe(-Math.sign(was[1]))
        expect(Math.abs(now[1]), `frame ${n}`).toBeGreaterThan(Math.abs(was[1]))
      }
    }
    expect(evenBody(clock, BURST).tip).toEqual([0, 0])
  })

  it('bursts on 36.1: on the beat it is dark, level and whole; on the frame after every lamp and the eye are on at once, hot, the hull is slammed down on its legs with its nose down and comes up again; its legs find their footing a little to its left, and it stands so, lamps and eye settled, when the first shot leaves', () => {
    const at = (n: number): EvenBody => evenBody(clock, n)
    expect(at(BURST)).toMatchObject({ x: 700, y: 704, sag: 0, eye: 0, tip: [0, 0], form: { stage: 0, burst: 0, core: 1, white: 1 } })
    for (const v of at(BURST).lamps) expect(v).toBeCloseTo(0, 9)
    // the kit is told the seconds since the beat on every frame from it, and that the lid is off from the frame after
    for (let n = BURST; n <= OUT; n++) {
      expect(at(n).form!.burst, `frame ${n}`).toBeCloseTo((n - BURST) / 60, 5)
      expect(at(n).form!.stage, `frame ${n}`).toBe(n > BURST ? 1 : 0)
      expect(evenStance(clock, n).states, `frame ${n}`).toMatchObject({ glass: 1, guard: false, burst: at(n).form!.burst })
      expect(evenStance(clock, n).stage, `frame ${n}`).toBe(n > BURST ? 1 : undefined)
    }
    // THE FLASH: at its top on two frames and no more, then falling on every frame, and down where it rests twelve frames after its first
    for (let n = BURST + 1; n <= BURST + 2; n++) for (const v of at(n).lamps) expect(v, `frame ${n}`).toBeCloseTo(1.6, 6)
    for (let n = BURST + 3; n <= BURST + 13; n++) for (const [i, v] of at(n).lamps.entries()) expect(v, `frame ${n}`).toBeLessThan(at(n - 1).lamps[i]!)
    for (let n = BURST + 13; n <= BURST + 16; n++) for (const v of at(n).lamps) expect(v, `frame ${n}`).toBeCloseTo(1, 6)
    for (let n = BURST + 1; n <= BURST + 2; n++) expect(at(n).eye, `frame ${n}`).toBeCloseTo(3.2, 6)
    for (let n = BURST + 3; n <= BURST + 13; n++) expect(at(n).eye, `frame ${n}`).toBeLessThan(at(n - 1).eye)
    for (let n = BURST + 13; n <= BURST + 16; n++) expect(at(n).eye, `frame ${n}`).toBeCloseTo(2, 6)
    for (let n = BURST; n <= OUT; n++) { expect(at(n).eye, `frame ${n}`).toBeLessThanOrEqual(3.2 + 1e-9); for (const v of at(n).lamps) expect(v, `frame ${n}`).toBeLessThanOrEqual(1.6 + 1e-9) }
    // slammed down: most of the way on the first frame, all of it and the nose furthest down on the second, up again by the tenth
    expect(at(BURST + 1).sag).toBeGreaterThan(9)
    expect(at(BURST + 1).sag).toBeLessThan(14)
    expect(at(BURST + 2).sag).toBeCloseTo(14, 6)
    expect(at(BURST + 2).tip[0]).toBeCloseTo(0.05, 6)
    for (let n = BURST + 3; n <= BURST + 10; n++) {
      expect(at(n).sag, `frame ${n}`).toBeLessThanOrEqual(at(n - 1).sag)
      expect(at(n).tip[0], `frame ${n}`).toBeLessThanOrEqual(at(n - 1).tip[0])
      expect(at(n).tip[1], `frame ${n}`).toBe(0)
    }
    const leaves = evenShots(clock)[0]!.leaves
    for (let n = BURST + 10; n <= leaves; n++) expect(at(n), `frame ${n}`).toMatchObject({ x: 700, y: 691, sag: 0, tip: [0, 0], heading: Math.PI })
    // it goes over to its left, never back, and no way along its line
    for (let n = BURST + 1; n <= BURST + 10; n++) {
      expect(at(n).x, `frame ${n}`).toBeCloseTo(700, 6)
      expect(at(n).y, `frame ${n}`).toBeLessThanOrEqual(at(n - 1).y)
    }
    // the legs it was left on are let go four frames after the beat, and by the tenth all four feet are on the floor where its footfalls say
    expect(at(BURST + 3).old).not.toBeNull()
    expect(at(BURST + 4).old).toBeNull()
    const feet = posed(BURST + 10).feet
    for (const p of feet) expect(p[2]).toBeLessThan(1)
    for (const f of evenFootfalls(clock).filter((q) => q.frame > BURST && q.frame <= BURST + 10)) expect(Math.hypot(feet[f.foot]![0] - f.on.x, feet[f.foot]![1] - f.on.y), `foot ${f.foot}`).toBeLessThan(3)
  })

  it('says where the thrown lid is on every frame it is seen: the eight corners of its slab are the figure\'s own to a pixel, from the frame of the burst, on which it still lies on the hull, to the last frame the figure shows it; it says how near a point of the room is to the slab; and with the lid\'s own switch off it says nothing', () => {
    expect(EVEN.thrown).toBe(true)
    let worst = 0
    for (const k of [0, 1, 2, 3, 5, 8, 12, 20, 30, 45, 60, 77]) {
      const n = BURST + k
      posed(n)
      expect(lit(pane()), `frame ${n}`).toBe(true)
      const real = slab(), said = evenThrown(clock, n)!
      expect(said.corners.length).toBe(8)
      said.corners.forEach((c, i) => { const d = far(c, real[i]!); worst = Math.max(worst, d); expect(d, `frame ${n} corner ${i}`).toBeLessThan(1) })
      // the middle is in the slab; a point 25 off the middle of its top face is 25 from it, and the nearest point of the slab is that middle
      expect(far(said.middle, mid(real)), `frame ${n}`).toBeLessThan(1)
      expect(said.near(said.middle[0], said.middle[1], said.middle[2]).far, `frame ${n}`).toBeCloseTo(0, 6)
      const top = mid(said.corners.slice(4)), under = mid(said.corners.slice(0, 4)), thick = far(top, under)
      const off = [0, 1, 2].map((i) => top[i]! + (25 * (top[i]! - under[i]!)) / thick), near = said.near(off[0]!, off[1]!, off[2]!)
      expect(near.far, `frame ${n}`).toBeCloseTo(25, 1)
      expect(far(near.at, top), `frame ${n}`).toBeLessThan(0.1)
    }
    tell(`the thrown lid, frames ${BURST} to ${BURST + 77}: its said corners lie within ${worst.toFixed(2)} pixels of the figure's slab on the frames tried`)
    // before the burst there is no thrown lid; after its last frame the figure hides it and the file says nothing
    expect(evenThrown(clock, BURST - 1)).toBeNull()
    expect(evenThrown(clock, BURST + 78)).toBeNull()
    posed(BURST + 78)
    expect(lit(pane())).toBe(false)
    EVEN.thrown = false
    try { for (const k of [0, 5, 77]) expect(evenThrown(clock, BURST + k)).toBeNull() } finally { EVEN.thrown = true }
    // the lid that lies shut on the hull is answered for to the frame of the burst, and from the frame after there is none
    const lay = evenThrown(clock, BURST)!.middle
    expect(evenLid(clock, BURST, lay[0], lay[1])).not.toBeNull()
    for (const n of [BURST + 1, BURST + 40, OUT]) { const p = evenHull(clock, n, 10, 0, 132); expect(evenLid(clock, n, p[0], p[1]), `frame ${n}`).toBeNull() }
  }, 240000)

  it('fires six heavy shots out of its three bores, each from the lit mouth of its bore on the frame it leaves to its place of the floor forty frames on; says where each is on every frame of its flight, how far it has come, which way it goes over the page and how steeply it climbs or falls; and no shot is in the body or within eight pixels of a solid part of it once it has left', () => {
    const shots = evenShots(clock)
    const lands = [clock.at('36.3'), clock.at('36.3') + 12, clock.at('36.3') + 24, clock.at('36.3') + 36, clock.at('36.4+') + 5, clock.at('37.1') + 3]
    const places = [[1316, 369], [1283, 771], [457, 701], [1115, 895], [1004, 258], [676, 269]], bores = [0, 2, 1, 0, 2, 1]
    expect(shots.map((s) => [s.leaves, s.lands, s.bore])).toEqual(lands.map((n, i) => [n - 40, n, bores[i]]))
    expect(shots.map((s) => [s.to.x, s.to.y, s.to.z])).toEqual(places.map(([x, y]) => [x, y, 0]))
    const mouths = (): V3[] => {
      const out: V3[] = []
      machine().look.object.traverse((o) => { const mesh = o as THREE.Mesh; if (mesh.isMesh && mesh.geometry instanceof THREE.CircleGeometry && Math.abs(mesh.geometry.parameters.radius - 27) < 0.01) out.push(page(mesh.getWorldPosition(new THREE.Vector3()))) })
      return out
    }
    const nearest: string[] = []
    for (const [i, s] of shots.entries()) {
      const from: V3 = [s.from.x, s.from.y, s.from.z]
      expect(s.at(s.leaves - 1), `shot ${i}`).toBeNull()
      expect(s.at(s.lands + 1), `shot ${i}`).toBeNull()
      const first = s.at(s.leaves)!, last = s.at(s.lands)!
      expect(far([first.x, first.y, first.z], from), `shot ${i}`).toBeLessThan(0.001)
      expect(first.come, `shot ${i}`).toBeCloseTo(0, 3)
      expect([last.x, last.y, last.z], `shot ${i}`).toEqual([s.to.x, s.to.y, 0])
      expect(last.climb, `shot ${i}`).toBeLessThan(0)
      // it leaves the mouth of its own bore: one of the three lit mouths of the posed figure is there, the outer two either side of the middle one
      posed(s.leaves)
      const lamps = mouths()
      expect(lamps.length).toBe(3)
      expect(Math.min(...lamps.map((l) => far(l, from))), `shot ${i}`).toBeLessThan(0.5)
      const glow = evenBody(clock, s.leaves).form!.bores
      expect(glow[s.bore], `shot ${i}`).toBeCloseTo(3, 6)
      glow.forEach((v, b) => { if (b !== s.bore) expect(v, `shot ${i} bore ${b}`).toBeLessThan(2.9) })
      let least = Infinity, on = 0, highest = 0
      for (let n = s.leaves + 1; n <= s.lands; n++) {
        const q = s.at(n)!
        expect(q.come, `shot ${i} frame ${n}`).toBeCloseTo(far([q.x, q.y, q.z], from), 3)
        highest = Math.max(highest, q.z)
        if (n < s.lands) {
          expect(q.z, `shot ${i} frame ${n}`).toBeGreaterThan(0)
          // its way and its climb are those of the path it is on: by the places a twentieth of a frame before and after
          const a = s.at(n - 0.05)!, b = s.at(n + 0.05)!, dx = (b.x - a.x) / 0.1, dy = (b.y - a.y) / 0.1, dz = (b.z - a.z) / 0.1, over = Math.hypot(dx, dy)
          if (over > 0.5) {
            const turn = q.heading - Math.atan2(dy, dx)
            expect(Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))), `shot ${i} frame ${n} heading`).toBeLessThan(0.02)
            expect(Math.abs(q.climb - dz / over), `shot ${i} frame ${n} climb`).toBeLessThan(0.02 * Math.max(1, Math.abs(q.climb)))
          }
        }
        posed(n)
        const hold = evenHelm(clock, n, q.x, q.y, q.z)
        expect(hold === null || !hold.shell, `shot ${i} frame ${n} in the helm's steel`).toBe(true)
        const room = clear(q.x, q.y, q.z)
        if (room < least) { least = room; on = n }
        expect(room, `shot ${i} frame ${n} from the body`).toBeGreaterThanOrEqual(8)
      }
      // five go up on an arc over the height of the mouth; the one whose place lies straight ahead of its bore goes down to it in a straight line
      if (i !== 2) expect(highest, `shot ${i}`).toBeGreaterThan(s.from.z + 100)
      else for (let n = s.leaves + 1; n <= s.lands; n++) {
        const q = s.at(n)!, share = Math.hypot(q.x - s.from.x, q.y - s.from.y) / Math.hypot(s.to.x - s.from.x, s.to.y - s.from.y)
        expect(q.z, `shot ${i} frame ${n}`).toBeLessThan(s.from.z)
        expect(q.z, `shot ${i} frame ${n} on the line`).toBeCloseTo(s.from.z * (1 - share), 4)
        expect(q.climb, `shot ${i} frame ${n}`).toBeCloseTo(s.at(s.leaves)!.climb, 9)
      }
      nearest.push(`shot ${i} (bore ${s.bore}, leaves ${s.leaves}, lands ${s.lands} at ${s.to.x},${s.to.y}): highest ${highest.toFixed(0)}, nearest solid part ${least.toFixed(0)} pixels on ${on}`)
    }
    // the bores' mouths lie across the hull: bore 0 to its right, bore 2 to its left (with its heading here, up and down the page)
    expect(shots[0]!.from.y).toBeLessThan(shots[2]!.from.y)
    expect(shots[2]!.from.y).toBeLessThan(shots[1]!.from.y)
    tell('the six heavy shots: ' + nearest.join('; '))
  }, 480000)

  it('sends each heavy shot out LOW along its bore: five of them rise less than they go over the floor from the frame they leave, go ten pixels or more over the floor on every frame and keep wide of every pillar while they are no higher than its top; the one whose place lies straight ahead goes six pixels on its first frame and at one slower pace on the thirty-nine after; and says of each on every frame the share of its flight that is behind it and its speed through the room, and of each landing that the other fighter is not on it', () => {
    const shots = evenShots(clock), told: string[] = []
    expect(shots.map((s) => s.onHim)).toEqual([false, false, false, false, false, false])
    for (const [i, s] of shots.entries()) {
      const first = s.at(s.leaves)!, mouth = evenHull(clock, s.leaves, 120, (s.bore - 1) * 28.3, 91), ahead = evenHull(clock, s.leaves, 220, (s.bore - 1) * 28.3, 91)
      // it leaves along its bore: the way the hull's own line ahead runs over the page through that mouth on that frame
      const turn = first.heading - Math.atan2(ahead[1] - mouth[1], ahead[0] - mouth[0])
      // (the one that goes straight to its place leaves four degrees or less off that line: its place is not dead ahead of its bore)
      expect(Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))), `shot ${i} leaves along its bore`).toBeLessThan(i !== 2 ? 0.001 : 0.07)
      // that one heads straight at its place from the frame it leaves to the frame before it lands
      if (i === 2) for (let n = s.leaves; n < s.lands; n++) expect(s.at(n)!.heading, `shot ${i} frame ${n} heading`).toBeCloseTo(Math.atan2(s.to.y - s.from.y, s.to.x - s.from.x), 6)
      let least = Infinity, most = 0, steepest = -Infinity, pillar = Infinity
      for (let n = s.leaves; n <= s.lands; n++) {
        const q = s.at(n)!
        // the share is of the flight's frames: nought on the frame it leaves, one exactly on the frame it lands
        expect(q.share, `shot ${i} frame ${n} share`).toBeCloseTo((n - s.leaves) / 40, 9)
        for (const v of [q.x, q.y, q.z, q.come, q.heading, q.climb, q.share, q.speed]) expect(Number.isFinite(v), `shot ${i} frame ${n}`).toBe(true)
        // its speed is how far it goes through the room in a frame, by the places a twentieth of a frame apart (after it on the way, before it on the last frame)
        const a = n < s.lands ? q : s.at(n - 0.05)!, b = n < s.lands ? s.at(n + 0.05)! : q
        expect(Math.abs(q.speed - far([a.x, a.y, a.z], [b.x, b.y, b.z]) / 0.05), `shot ${i} frame ${n} speed`).toBeLessThan(0.1)
        if (n === s.lands) continue
        const next = s.at(n + 1)!, step = Math.hypot(next.x - q.x, next.y - q.y)
        least = Math.min(least, step); most = Math.max(most, step); steepest = Math.max(steepest, q.climb)
        if (i !== 2) {
          expect(step, `shot ${i} frame ${n} over the floor`).toBeGreaterThanOrEqual(10)
          expect(q.climb, `shot ${i} frame ${n} climb`).toBeLessThan(1)
        } else {
          // the ten pixels a frame do not bind this one: its place is 163 pixels from its mouth and its flight is forty frames
          expect(step, `shot ${i} frame ${n} over the floor`).toBeCloseTo(n === s.leaves ? 6 : (Math.hypot(s.to.x - s.from.x, s.to.y - s.from.y) - 6) / 39, 4)
          expect(q.climb, `shot ${i} frame ${n} climb`).toBeLessThan(0)
        }
        // a pillar is 56 square and 210 high; a shot is drawn 13 wide of its line
        for (const at of [q, s.at(n + 0.5)!]) if (at.z < 225) pillar = Math.min(pillar, ...PILLARS.map((c) => Math.hypot(at.x - c.x, at.y - c.y)))
      }
      if (i !== 2) expect(first.climb, `shot ${i} rises as it leaves`).toBeGreaterThan(0.5)
      expect(first.share).toBe(0)
      expect(s.at(s.lands)!.share).toBe(1)
      expect(pillar, `shot ${i} from a pillar's middle`).toBeGreaterThanOrEqual(55)
      told.push(`shot ${i}: over the floor ${least.toFixed(2)} to ${most.toFixed(2)} a frame, climb ${first.climb.toFixed(3)} as it leaves (steepest ${steepest.toFixed(3)}), speed ${first.speed.toFixed(1)} leaving and ${s.at(s.lands)!.speed.toFixed(1)} landing, nearest pillar's middle ${pillar.toFixed(1)}`)
    }
    tell('the six heavy shots, low: ' + told.join('; '))
  })

  it('says the drag of its feet in the burst as a skid: three feet on the floor on the beat, each where the figure has it, two dragged to where they stop four frames on and the third to where it leaves the floor two frames on, the fourth foot in the air throughout', () => {
    const s = evenSkids(clock)[3]!, start = posed(BURST).feet
    expect(s).toMatchObject({ at: '36.1', from: BURST, until: BURST + 4, air: [0] })
    expect(s.feet.map((f) => f.until)).toEqual([undefined, undefined, undefined, BURST + 2])
    expect(s.by.x).toBeCloseTo(evenBody(clock, BURST + 4).x - evenBody(clock, BURST).x, 6)
    expect(s.by.y).toBeCloseTo(evenBody(clock, BURST + 4).y - evenBody(clock, BURST).y, 6)
    s.feet.forEach((f, i) => {
      const until = f.until ?? s.until, end = posed(until).feet[i]!
      expect(Math.hypot(start[i]![0] - f.from.x, start[i]![1] - f.from.y), `foot ${i} at the start`).toBeLessThan(1)
      expect(Math.hypot(end[0] - f.to.x, end[1] - f.to.y), `foot ${i} at the end`).toBeLessThan(1)
      if (i === 0) { for (let n = BURST; n <= s.until; n++) expect(posed(n).feet[0]![2], `frame ${n}`).toBeGreaterThan(8); return }
      // a dragged foot is on the floor from the beat to the frame before it stops or leaves, goes on every frame, and has gone 15 pixels and more
      for (let n = BURST; n < until; n++) expect(posed(n).feet[i]![2], `frame ${n} foot ${i}`).toBeLessThan(3)
      for (let n = BURST + 1; n <= until; n++) expect(Math.hypot(posed(n).feet[i]![0] - posed(n - 1).feet[i]![0], posed(n).feet[i]![1] - posed(n - 1).feet[i]![1]), `frame ${n} foot ${i}`).toBeGreaterThan(1.5)
      expect(Math.hypot(f.to.x - f.from.x, f.to.y - f.from.y), `foot ${i}`).toBeGreaterThan(15)
      expect(Math.hypot(f.to.x - f.from.x, f.to.y - f.from.y), `foot ${i}`).toBeLessThan(40)
    })
    // the foot that leaves the floor is up on the frame after, and the two that stay do not go on after the last frame
    expect(posed(BURST + 3).feet[3]![2]).toBeGreaterThan(6)
    for (const i of [1, 2]) expect(Math.hypot(posed(s.until + 1).feet[i]![0] - posed(s.until).feet[i]![0], posed(s.until + 1).feet[i]![1] - posed(s.until).feet[i]![1]), `foot ${i}`).toBeLessThan(1.5)
  })

  it('tells the kit that the lid does not fly only where its own switch for the thrown lid is off: with it on the stance says nothing of it, with it off it says so on every frame from the burst on and on none before', () => {
    const says = (n: number): unknown => (evenStance(clock, n).states as { lidFlies?: boolean }).lidFlies
    expect(EVEN.thrown).toBe(true)
    for (let n = BURST - 3; n <= OUT; n++) expect('lidFlies' in evenStance(clock, n).states!, `frame ${n}`).toBe(false)
    EVEN.thrown = false
    try {
      for (let n = FROM; n < BURST; n += 7) expect('lidFlies' in evenStance(clock, n).states!, `frame ${n}`).toBe(false)
      for (let n = BURST; n <= OUT; n++) expect(says(n), `frame ${n}`).toBe(false)
      expect(evenThrown(clock, BURST + 5)).toBeNull()
    } finally { EVEN.thrown = true }
  })

  it('says every footfall from the burst on: each foot that has been lifted is down on the frame and the place said, and none comes down unsaid; a foot that stands does not slide, but for the three that are driven over the floor in the four frames after the burst, each less than its bound', () => {
    const said = evenFootfalls(clock).filter((f) => f.frame > BURST)
    expect(said.length).toBe(26)
    for (const f of said) {
      const p = posed(f.frame).feet[f.foot]!
      expect(p[2], `frame ${f.frame} foot ${f.foot}`).toBeLessThan(1.5)
      expect(Math.hypot(p[0] - f.on.x, p[1] - f.on.y), `frame ${f.frame} foot ${f.foot}`).toBeLessThan(3)
      expect(Math.max(...[1, 2, 3, 4, 5, 6].map((k) => posed(f.frame - k).feet[f.foot]![2])), `frame ${f.frame} foot ${f.foot} was lifted`).toBeGreaterThan(3)
    }
    const high = [false, false, false, false], driven = [0, 0, 0, 0]
    let was = posed(BURST).feet
    for (let n = BURST + 1; n <= OUT; n++) {
      const now = posed(n).feet
      now.forEach((p, i) => {
        if (p[2] > 3) high[i] = true
        else if (p[2] < 0.5 && high[i]) { high[i] = false; expect(said.some((f) => f.foot === i && Math.abs(f.frame - n) <= 1), `frame ${n} foot ${i}`).toBe(true) }
        const slid = Math.hypot(p[0] - was[i]![0], p[1] - was[i]![1])
        if (n <= BURST + 4) { if (p[2] < 3.5 && was[i]![2] < 3.5) driven[i] += slid }
        else if (p[2] < 0.5 && was[i]![2] < 0.5) expect(slid, `frame ${n} foot ${i} slides`).toBeLessThan(1.5)
      })
      was = now
    }
    expect(driven[1]).toBeLessThan(24)
    expect(driven[2]).toBeLessThan(40)
    expect(driven[3]).toBeLessThan(26)
    tell(`the footfalls from the burst on: ${said.map((f) => `${f.frame} foot ${f.foot} (${f.on.x.toFixed(0)}, ${f.on.y.toFixed(0)})`).join('; ')}; driven over the floor on the four frames after the burst, feet 0 to 3: ${driven.map((d) => d.toFixed(1)).join(', ')} pixels`)
  }, 240000)

  it('keeps every foot on the floor, out of every pillar\'s plate, out of the pit and off the rim of every hole the floor has by then, its own shots\' among them, on every frame from 35.1 to the last', () => {
    const holes = evenRockets(clock).filter((r) => r.hole), shots = evenShots(clock)
    for (let n = END; n <= OUT; n++) {
      for (const [i, p] of posed(n).feet.entries()) {
        for (const q of PILLARS) expect(Math.abs(p[0] - q.x) <= 38 && Math.abs(p[1] - q.y) <= 38, `frame ${n} foot ${i} in the plate of ${q.id}`).toBe(false)
        expect(Math.abs(p[0] - 960) <= 135 && Math.abs(p[1] - 960) <= 33, `frame ${n} foot ${i} in the pit`).toBe(false)
        expect(p[0] > 0 && p[0] < 1920 && p[1] > 0 && p[1] < 1152, `frame ${n} foot ${i} on the floor`).toBe(true)
        expect(p[2], `frame ${n} foot ${i} height`).toBeLessThan(30)
        expect(Math.hypot(p[0] - 773, p[1] - 460), `frame ${n} foot ${i} by the old hole`).toBeGreaterThanOrEqual(70)
        if (p[2] < 6) {
          for (const r of holes) expect(Math.hypot(p[0] - r.to.x, p[1] - r.to.y), `frame ${n} foot ${i} by the hole at ${r.to.x},${r.to.y}`).toBeGreaterThanOrEqual(60)
          // a heavy shot's hole is wider: its rim lies 61 from its middle (55 for the fourth), from the frame the shot comes down
          shots.forEach((s, k) => { if (n >= s.lands) expect(Math.hypot(p[0] - s.to.x, p[1] - s.to.y), `frame ${n} foot ${i} by the hole at ${s.to.x},${s.to.y}`).toBeGreaterThanOrEqual(k === 3 ? 55 : 61) })
        }
      }
    }
  }, 240000)

  it('is where its laws say on every frame from 35.1 to the last, dark, slammed down by the burst, kicked by each shot, backing and coming on, and the kit is told the time of its look on every frame', () => {
    const worst = POINTS.map(() => 0), then = clock.today(FROM)!.frame
    for (let n = END; n <= OUT; n++) {
      const got = posed(n).points
      POINTS.forEach((p, i) => { const d = far(got[i]!, evenHull(clock, n, p[0]!, p[1]!, p[2]!)); worst[i] = Math.max(worst[i]!, d); expect(d, `frame ${n} point ${i}`).toBeLessThan(2) })
      expect(evenStance(clock, n).state!.frame, `frame ${n}`).toBe(then + n - FROM)
    }
    tell(`the hull's law against the figure, frames ${END} to ${OUT}, worst pixels by point: ${worst.map((d) => d.toFixed(3)).join(' ')}`)
    // past its last keyed frame it stays as that frame has it
    expect(evenBody(clock, OUT + 30)).toEqual(evenBody(clock, OUT))
    expect(evenStance(clock, OUT + 30).state!.frame).toBe(then + OUT - FROM)
  }, 240000)

  it('has some corner of its body going four pixels a frame or more on the page in every nine frames running, from the burst to its last keyed frame', () => {
    let was = seen(BURST), run = 0, longest = 0, ends = BURST
    for (let n = BURST + 1; n <= OUT; n++) {
      const now = seen(n)
      run = stirs(was, now) >= 4 ? 0 : run + 1
      if (run > longest) { longest = run; ends = n }
      expect(run, `frame ${n}`).toBeLessThanOrEqual(8)
      was = now
    }
    tell(`at rest by four pixels, frames ${BURST} to ${OUT}: longest run ${longest} frames, ${ends - longest + 1} to ${ends}`)
  }, 240000)

  it('gives a cell its shots, its thrown lid and its footfalls with the rest, and is keyed to 37.3', () => {
    EVEN.on = true
    try {
      const m = machineEven(clock)!, shots = evenShots(clock)
      expect([m.from, m.until]).toEqual([FROM, OUT])
      expect(m.shots.map((s) => [s.leaves, s.lands, s.bore, s.from, s.to])).toEqual(shots.map((s) => [s.leaves, s.lands, s.bore, s.from, s.to]))
      for (const [i, s] of shots.entries()) for (const n of [s.leaves - 1, s.leaves, s.leaves + 13, s.lands, s.lands + 1]) expect(m.shots[i]!.at(n), `shot ${i} frame ${n}`).toEqual(s.at(n))
      for (const n of [BURST - 1, BURST, BURST + 9, BURST + 77, BURST + 78]) expect(m.thrown(n)?.corners ?? null, `frame ${n}`).toEqual(evenThrown(clock, n)?.corners ?? null)
      expect(m.footfalls).toEqual(evenFootfalls(clock))
      expect(m.stand(OUT)).toMatchObject({ x: evenBody(clock, OUT).x, y: evenBody(clock, OUT).y, heading: Math.PI })
    } finally { EVEN.on = false }
  })
})

// THE TURN UNDER THE KICK, on trial: one field of the switch, off as committed. On, the kick of 30.2+ turns the hull as it skids, nose up the
// page; it staggers and fires turned so, and holds its ground on all four feet while its rockets leave, to the frame before its first rocket
// comes down: on that beat the view is another, and it is the track without the turn. Whole frames only: the film has no other.
describe('the machine of bar 30, turned under the kick: on trial behind its own field', () => {
  const KICK = clock.at('30.2+'), STOOD = clock.at('30.3'), LANDS = clock.at('31.1'), TURN = 22
  const turned = <T>(read: () => T): T => { EVEN.spun = true; try { return read() } finally { EVEN.spun = false } }
  const turn = (n: number): number => ((evenBody(clock, n).heading - Math.PI) * 180) / Math.PI
  // The one pair of frames no foot check below asks: the last frame it is turned on and the beat's own. Between them the view is another and
  // every foot stands elsewhere; that pair is asked of the lens's own table, in the last line of this block.
  const ACROSS: readonly [number, number] = [LANDS - 1, LANDS]
  // The ten frames before the beat: turned, it holds its ground on them (the track without the turn has set off)
  const HELD = 10

  it('is off as committed, and off its track from 29.1 to eight frames after 31.1 is the track as it stood before the field was there, by hash', () => {
    expect(EVEN.spun).toBe(false)
    const h = createHash('sha256')
    for (let n = FROM; n <= LANDS + 8; n += 0.5) h.update(JSON.stringify([evenBody(clock, n), evenStance(clock, n)]))
    expect(h.digest('hex')).toBe('903d32a7e60a4ba1e888730bbc1e7f390468d81bd0b226217feeaa23cf74fa4d')
  })

  it('turns on the frames after the kick and never before: six degrees on the first and no more on the two after, then on, less on each frame, whole ten frames on, and held so to the frame before its first rocket comes down; on that beat and after, and before the kick, it is the track without the turn, field for field', () => {
    const off: unknown[] = [], on: unknown[] = []
    const outside = [...Array.from({ length: KICK - FROM + 1 }, (_, k) => FROM + k), ...Array.from({ length: OUT - LANDS + 1 }, (_, k) => LANDS + k)]
    expect(outside.filter((n) => n >= LANDS && n <= LANDS + 28).length).toBe(29)
    for (const n of outside) off.push([evenBody(clock, n), evenStance(clock, n)])
    turned(() => {
      for (const n of outside) on.push([evenBody(clock, n), evenStance(clock, n)])
      for (let n = FROM; n <= KICK; n++) expect(turn(n), `frame ${n}`).toBe(0)
      // the first frame after the kick turns it six degrees and the two after not at all (a forefoot is in the air by a pillar's plate then);
      // from the fourth it turns on, each frame less than the one before, never back, and it is turned whole on the tenth
      const steps = Array.from({ length: 10 }, (_, k) => turn(KICK + k + 1) - turn(KICK + k))
      expect(steps[0]).toBeCloseTo(6, 9)
      for (const k of [1, 2]) expect(steps[k]!, `step ${k}`).toBeCloseTo(0, 9)
      expect(steps[3]!).toBeLessThan(steps[0]!)
      for (let k = 3; k < 10; k++) { expect(steps[k]!, `step ${k}`).toBeGreaterThan(0); if (k > 3) expect(steps[k]!, `step ${k}`).toBeLessThan(steps[k - 1]!) }
      // held turned through its stagger, the lid's bang, its bow and the rockets' leaving, to the last frame before the beat; no frame turns
      // it back: on the beat it stands square
      for (let n = KICK + 10; n <= LANDS - 1; n++) expect(turn(n), `frame ${n}`).toBeCloseTo(TURN, 9)
      expect(turn(LANDS - 0.5)).toBeCloseTo(TURN, 9)
      for (let n = LANDS; n <= OUT; n++) expect(turn(n), `frame ${n}`).toBe(0)
      // the kick knocks it nine pixels to its left with the turn, and there it stays while it is turned: nine pixels from the track without
      // the turn for as long as that stands, and when that sets off, ten frames before the beat, the turned hull does not: it is on every
      // one of them where it was on the frame before the first
      const place = (n: number): number[] => { const b = evenBody(clock, n); return [b.x + b.shove.x, b.y + b.shove.y].map((v) => Math.round(v * 1e6) / 1e6 + 0) }
      const plain = (n: number): number[] => { EVEN.spun = false; try { return place(n) } finally { EVEN.spun = true } }
      let sets = LANDS - 1
      while (plain(sets).join() !== plain(sets - 1).join()) sets--
      expect(sets + 1).toBe(LANDS - HELD)
      for (let n = KICK + 1; n < LANDS - HELD; n++) { const b = place(n), was = plain(n); expect([Math.round((b[0]! - was[0]!) * 1e6) / 1e6 + 0, Math.round((b[1]! - was[1]!) * 1e6) / 1e6 + 0], `frame ${n}`).toEqual([0, 9]) }
      for (let n = LANDS - HELD; n <= LANDS - 1; n++) { expect(place(n), `frame ${n}`).toEqual(place(LANDS - HELD - 1)); expect(evenBody(clock, n).walked, `frame ${n}`).toBe(0) }
    })
    expect(on).toEqual(off)
    // and on the beat and the twenty-eight frames after, one by one
    for (let n = LANDS; n <= LANDS + 28; n++) { const plain = [evenBody(clock, n), evenStance(clock, n)]; expect(turned(() => [evenBody(clock, n), evenStance(clock, n)]), `frame ${n}`).toEqual(plain) }
  })

  it('finds a foothold for every foot turned: all four down where it stands turned, none in a plate, in the pit, by the old hole or in a hole of its own rockets, and none higher than a step lifts it', () => {
    const holes = evenRockets(clock).filter((r) => r.hole)
    turned(() => {
      for (let n = KICK; n <= LANDS; n++) {
        for (const [i, p] of posed(n).feet.entries()) {
          for (const q of PILLARS) expect(Math.abs(p[0] - q.x) <= 38 && Math.abs(p[1] - q.y) <= 38, `frame ${n} foot ${i} in the plate of ${q.id}`).toBe(false)
          expect(Math.abs(p[0] - 960) <= 135 && Math.abs(p[1] - 960) <= 33, `frame ${n} foot ${i} in the pit`).toBe(false)
          expect(p[0] > 0 && p[0] < 1920 && p[1] > 0 && p[1] < 1152, `frame ${n} foot ${i} on the floor`).toBe(true)
          expect(p[2], `frame ${n} foot ${i} height`).toBeLessThan(30)
          expect(Math.hypot(p[0] - 773, p[1] - 460), `frame ${n} foot ${i} by the old hole`).toBeGreaterThanOrEqual(70)
          if (p[2] < 6) for (const r of holes) if (n >= r.lands) expect(Math.hypot(p[0] - r.to.x, p[1] - r.to.y), `frame ${n} foot ${i} by the hole at ${r.to.x},${r.to.y}`).toBeGreaterThanOrEqual(60)
        }
      }
      // where the skid leaves it, where the stagger takes it back to, and where it stands to fire: every foot on the floor
      for (const n of [STOOD, STOOD + 13, STOOD + 14, clock.at('30.4'), clock.at('30.4+')]) for (const [i, p] of posed(n).feet.entries()) expect(p[2], `frame ${n} foot ${i}`).toBeLessThan(1.5)
    })
  }, 240000)

  it('holds its ground while its rockets leave: turned, all four feet are down on every one of the ten frames before the beat its first rocket comes down on, each where it stood on the frame before them', () => {
    turned(() => {
      const stood = posed(LANDS - HELD - 1).feet
      let high = 0, far = 0
      for (let n = LANDS - HELD; n <= LANDS - 1; n++) {
        for (const [i, p] of posed(n).feet.entries()) {
          high = Math.max(high, p[2]); far = Math.max(far, Math.hypot(p[0] - stood[i]![0], p[1] - stood[i]![1]))
          expect(p[2], `frame ${n} foot ${i} height`).toBeLessThan(1.5)
          expect(Math.hypot(p[0] - stood[i]![0], p[1] - stood[i]![1]), `frame ${n} foot ${i} from where it stood`).toBeLessThan(0.5)
        }
      }
      if (process.env.ZZ_OUT) appendFileSync(process.env.ZZ_OUT, `turned, held: on frames ${LANDS - HELD} to ${LANDS - 1} the highest foot is ${high.toFixed(2)} up and the furthest from where it stood ${far.toFixed(2)}; feet on ${LANDS - 1}: ${posed(LANDS - 1).feet.map((p) => `(${p[0].toFixed(0)},${p[1].toFixed(0)}) ${p[2].toFixed(1)} up`).join(' ')}\n`)
    })
  }, 240000)

  it('says every footfall of the turn, fourteen: each foot that has been lifted is down on the frame and the place said, none comes down unsaid from the kick to the beat its first rocket comes down on, no foot that stands is carried between two frames but the two the view changes between, and from the first rocket on the footfalls are those of the track without the turn', () => {
    const plain = evenFootfalls(clock)
    turned(() => {
      const all = evenFootfalls(clock), said = all.filter((f) => f.frame > KICK && f.frame < LANDS)
      expect(said.length).toBe(14)
      // Six footfalls of the turn as it was first keyed are not made: the steps that squared the hull up before the beat. Held turned to
      // the last frame before it, it takes none of them. Each by its frame, its foot and the place it came down on:
      const gone: readonly (readonly [number, number, number, number])[] = [
        [LANDS - 5, 1, 697, 372], // the right forefoot, five frames before the beat
        [LANDS - 5, 2, 977, 808], // the left hind foot, on the same frame
        [LANDS - 4, 0, 653, 710], // the left forefoot, four frames before
        [LANDS - 3, 1, 648, 422], // the right forefoot again, three frames before
        [LANDS - 3, 3, 1078, 415], // the right hind foot, on the same frame
        [LANDS - 2, 2, 1026, 761] // the left hind foot again, two frames before
      ]
      expect(gone.length).toBe(6)
      for (const [frame, foot, x, y] of gone) {
        expect(all.some((f) => f.frame === frame && f.foot === foot), `frame ${frame} foot ${foot} said`).toBe(false)
        // the foot stands, on that frame and the six before it: it is not lifted to come down, there or anywhere
        expect(Math.max(...[0, 1, 2, 3, 4, 5, 6].map((k) => posed(frame - k).feet[foot]![2])), `frame ${frame} foot ${foot} stands`).toBeLessThan(1.5)
        expect(x > 0 && x < 1920 && y > 0 && y < 1152, `frame ${frame} foot ${foot} was on the floor`).toBe(true)
      }
      // nor the one a first step of a walk would end on, on the frame before the beat (the left forefoot, at 603,660): no footfall at all
      // is said on the ten frames it holds its ground
      expect(all.filter((f) => f.frame >= LANDS - HELD && f.frame < LANDS)).toEqual([])
      expect(all.filter((f) => f.frame <= KICK || f.frame >= LANDS)).toEqual(plain.filter((f) => f.frame <= KICK || f.frame >= LANDS))
      for (const f of said) {
        const p = posed(f.frame).feet[f.foot]!
        expect(p[2], `frame ${f.frame} foot ${f.foot}`).toBeLessThan(1.5)
        expect(Math.hypot(p[0] - f.on.x, p[1] - f.on.y), `frame ${f.frame} foot ${f.foot}`).toBeLessThan(3)
        expect(Math.max(...[1, 2, 3, 4, 5, 6].map((k) => posed(f.frame - k).feet[f.foot]![2])), `frame ${f.frame} foot ${f.foot} was lifted`).toBeGreaterThan(3)
      }
      const high = [false, false, false, false]
      for (let n = KICK; n <= LANDS; n++) posed(n).feet.forEach((p, i) => {
        if (p[2] > 3) high[i] = true
        else if (p[2] < 0.5 && high[i]) { high[i] = false; expect(all.some((f) => f.foot === i && Math.abs(f.frame - n) <= 1), `frame ${n} foot ${i}`).toBe(true) }
      })
      // once the skid is over no foot that stands is carried to another place: a foot on the floor on two frames running has not gone four
      // pixels between them, staggering, firing or holding its ground, through the beat's own frame; the one pair not asked here is the
      // pair named above (on the beat the view is another, and the feet stand where the track without the turn has them)
      let most = 0
      const unasked: [number, number][] = []
      for (let n = STOOD + 1; n <= LANDS; n++) {
        if (n === ACROSS[1]) { unasked.push([n - 1, n]); continue }
        const was = posed(n - 1).feet, now = posed(n).feet
        now.forEach((p, i) => { if (p[2] < 1.5 && was[i]![2] < 1.5) most = Math.max(most, Math.hypot(p[0] - was[i]![0], p[1] - was[i]![1])) })
      }
      expect(unasked).toEqual([ACROSS])
      if (process.env.ZZ_OUT) appendFileSync(process.env.ZZ_OUT, `turned: the furthest a standing foot goes in a frame after the skid: ${most.toFixed(2)}\n`)
      expect(most).toBeLessThan(4)
    })
  }, 240000)

  it('sets no sole down in a pillar\'s plate while it turns: every solid piece of every foot whose underside is lower than a plate is high lies clear of every plate, a piece that passes over one is carried well over its top, and no foot that stays by the floor is put in another place in one frame but between the two frames the view changes between, turned, from the frame before the kick to the frame its first rocket comes down', () => {
    // a foot's solid pieces as posed: the underside of each (the four lowest corners of its box, and the points between them) on the page
    const pieces = (i: number): { low: number; under: [number, number][] }[] => {
      const out: { low: number; under: [number, number][] }[] = []
      machine().look.object.getObjectByName(`foot.${i}`)!.traverse((o) => {
        const mesh = o as THREE.Mesh
        if (!mesh.isMesh) return
        const stuff = mesh.material as THREE.Material
        if (Array.isArray(stuff) || stuff.transparent) return
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
        const b = mesh.geometry.boundingBox!, c: THREE.Vector3[] = []
        for (let k = 0; k < 8; k++) c.push(new THREE.Vector3(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z).applyMatrix4(mesh.matrixWorld))
        c.sort((p, q) => p.z - q.z)
        const four = c.slice(0, 4), mid = four.reduce((sum, p) => sum.add(p), new THREE.Vector3()).multiplyScalar(0.25)
        four.sort((p, q) => Math.atan2(p.y - mid.y, p.x - mid.x) - Math.atan2(q.y - mid.y, q.x - mid.x))
        const under: [number, number][] = []
        for (let u = 0; u <= 8; u++) for (let v = 0; v <= 8; v++) { const at = four[0]!.clone().lerp(four[1]!, u / 8).lerp(four[3]!.clone().lerp(four[2]!, u / 8), v / 8); under.push([at.x + 960, 540 - at.y]) }
        out.push({ low: four[0]!.z, under })
      })
      return out
    }
    // how far a point lies inside a plate (nought and less: outside every one)
    const inside = ([x, y]: [number, number]): number => Math.max(...PILLARS.map((q) => Math.min(x - q.x + 38, q.x + 38 - x, y - q.y + 38, q.y + 38 - y)))
    turned(() => {
      let was = posed(KICK - 2).feet, over = 0, most = 0
      const skid = [0, 0, 0]
      const drags: string[] = []
      const unasked: [number, number][] = []
      for (let n = KICK - 1; n <= LANDS; n++) {
        const now = posed(n).feet
        // the pair named above is the one pair of frames this check does not ask
        const cut = n === ACROSS[1]
        if (cut) unasked.push([n - 1, n])
        for (let i = 0; i < 4; i++) {
          const parts = pieces(i)
          expect(parts.length, `frame ${n} foot ${i}`).toBeGreaterThanOrEqual(1)
          for (const part of parts) {
            const deep = Math.max(...part.under.map(inside))
            if (part.low < 7) expect(deep, `frame ${n} foot ${i} in a plate`).toBeLessThanOrEqual(0)
            else if (deep > 0) { over++; expect(part.low - 7, `frame ${n} foot ${i} over a plate`).toBeGreaterThanOrEqual(5) }
          }
          // by the floor on both frames: under five pixels up
          if (!cut && now[i]![2] < 5 && was[i]![2] < 5) {
            const by = Math.hypot(now[i]![0] - was[i]![0], now[i]![1] - was[i]![1])
            if (by > 12) drags.push(`${n} f${i} ${by.toFixed(1)}`)
            if (n > KICK + 3) most = Math.max(most, by); else if (n > KICK) skid[n - KICK - 1] = Math.max(skid[n - KICK - 1]!, by)
          }
        }
        was = now
      }
      if (process.env.ZZ_OUT) appendFileSync(process.env.ZZ_OUT, `turned: pieces carried over a plate ${over}; by the floor, furthest in a frame: ${skid.map((v) => v.toFixed(2)).join(', ')} on the three frames after the kick, ${most.toFixed(2)} after; over 12: ${drags.join(', ')}\n`)
      expect(unasked).toEqual([ACROSS])
      // a forefoot is carried over the corner of a plate on the frames after the kick, not round it
      expect(over).toBeGreaterThanOrEqual(1)
      // the blow's skid drags the two hind feet over the floor on the three frames after the kick, the furthest on the first, less on each;
      // from the fourth frame on a foot under five pixels up on two frames running is all but where it was: it is lifted to a new foothold
      expect(skid[0]!).toBeLessThan(53)
      expect(skid[1]!).toBeLessThan(20)
      expect(skid[2]!).toBeLessThan(skid[1]!)
      expect(most).toBeLessThan(14)
    })
  }, 240000)

  it('says the long skid turned as it is: the feet scrape together only once each has found its foothold, eight frames after the kick, to the frame the skid ends on', () => {
    turned(() => {
      const said = evenSkids(clock), s = said[1]!
      expect(said.map((k) => k.at)).toEqual(['29.1', '30.2+', '33.4', '36.1'])
      expect([s.from, s.until]).toEqual([KICK + 8, STOOD])
      const place = (n: number): { x: number; y: number } => { const b = evenBody(clock, n); return { x: b.x + b.shove.x, y: b.y + b.shove.y } }
      const a = place(s.from), start = posed(s.from).feet
      expect([s.by.x, s.by.y].map((v) => Math.round(v * 1e6) / 1e6)).toEqual([Math.round((860 - a.x) * 1e6) / 1e6, 0])
      start.forEach((p, i) => { expect(Math.hypot(p[0] - s.feet[i]!.from.x, p[1] - s.feet[i]!.from.y), `foot ${i} at the start`).toBeLessThan(2) })
      for (let n = s.from; n <= s.until; n++) {
        const b = place(n)
        posed(n).feet.forEach((p, i) => { expect(p[2], `foot ${i} frame ${n}`).toBeLessThan(1.5); expect(Math.hypot(p[0] - start[i]![0] - b.x + a.x, p[1] - start[i]![1] - b.y + a.y), `foot ${i} frame ${n}`).toBeLessThan(2) })
      }
      posed(s.until).feet.forEach((p, i) => expect(Math.hypot(p[0] - s.feet[i]!.to.x, p[1] - s.feet[i]!.to.y), `foot ${i} at the end`).toBeLessThan(2))
    })
    // and off it is the skid of four planted feet from the kick on
    expect(evenSkids(clock)[1]!.from).toBe(KICK)
  })

  it('has some corner of its body going four pixels a frame or more on the page in every nine frames running, turned, from the kick to the frame its first rocket comes down', () => {
    turned(() => {
      let was = seen(KICK), run = 0, longest = 0, ends = KICK
      for (let n = KICK + 1; n <= LANDS; n++) {
        const now = seen(n)
        run = stirs(was, now) >= 4 ? 0 : run + 1
        if (run > longest) { longest = run; ends = n }
        expect(run, `frame ${n}`).toBeLessThanOrEqual(8)
        was = now
      }
      if (process.env.ZZ_OUT) appendFileSync(process.env.ZZ_OUT, `TURNED, AT REST BY FOUR PIXELS, frames ${KICK} to ${LANDS}: longest run ${longest} frames, ${ends - longest + 1} to ${ends}\n`)
    })
  }, 240000)

  // THE PAIR ACROSS THE BEAT, asked of the lens's own table of rows. That table is another file's and is not in every tree: where it is missing
  // this line is skipped, by its name; in a tree that holds it the line runs, and writes the rows it read to the log. It fails where the table
  // is there, a foot by the floor (under five pixels up on both frames) goes four pixels or more between the two frames, and the table does
  // not end one row on that beat and start another, with another lens, on it.
  const LENS_ROWS = path.join(__dirname, '..', 'src', 'scenes', 'fight', 'kit', 'lens53.ts')
  it.skipIf(!existsSync(LENS_ROWS))('JOIN ONLY, skipped where src/scenes/fight/kit/lens53.ts is not in the tree: between the last frame it is turned on and the beat of 31.1 either no foot by the floor goes four pixels or more, or the lens\'s table ends one row on 31.1 and starts another row, with another lens, on 31.1', async () => {
    const table = (await import(/* @vite-ignore */ LENS_ROWS)) as { ROWS53?: readonly { id: string; from: string; until: string; a: unknown; b?: unknown }[] }
    const rows = table.ROWS53 ?? []
    const ends = rows.filter((r) => r.until === '31.1'), starts = rows.filter((r) => r.from === '31.1')
    const cuts = ends.length === 1 && starts.length === 1 && ends[0]!.id !== starts[0]!.id && JSON.stringify(ends[0]!.b ?? ends[0]!.a) !== JSON.stringify(starts[0]!.a)
    const goes = turned(() => {
      const was = posed(ACROSS[0]).feet, now = posed(ACROSS[1]).feet
      return Math.max(...now.map((p, i) => (p[2] < 5 && was[i]![2] < 5 ? Math.hypot(p[0] - was[i]![0], p[1] - was[i]![1]) : 0)))
    })
    const line = `JOIN LINE RAN on frames ${ACROSS[0]} and ${ACROSS[1]}: the lens's table has ${rows.length} rows; ending on 31.1: ${ends.map((r) => r.id).join(', ') || 'none'}; starting on 31.1: ${starts.map((r) => r.id).join(', ') || 'none'}; another lens: ${cuts ? 'yes' : 'no'}; the furthest a foot by the floor goes between the two frames: ${goes.toFixed(1)} pixels`
    console.log(line)
    if (process.env.ZZ_OUT) appendFileSync(process.env.ZZ_OUT, `${line}\n`)
    expect(goes < 4 || cuts, line).toBe(true)
  }, 240000)
})
