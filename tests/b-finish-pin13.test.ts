import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { PART } from '../src/scenes/fight/kit/beams'
import { BAND, CANNON, FLAT, PIN, PIN_BARS, PIN_ID, beamsOfPin, parts, type Clock } from '../src/scenes/fight/kit/pin13'

// A clock that says what the 53-bar clock says of these places (the clock keeper's table); the cell that calls the function hands in the true one.
const PLACES: Record<string, number> = { '13.1': 914, '13.1e': 922, '13.1+': 929, '13.2+': 957, '13.4': 1000, '14.1': 1029, '14.2+': 1071, '14.4': 1114 }
const clock: Clock = { at: (place) => PLACES[place] ?? -1, fps: 60 }
// Where the numbers lie in the shape's list (the kit's own layout).
const ITS = 9, MID = 18, WHITE_AT = 30, SPARKS = 48, SHEATH = 57, LAMPS = 62, SHEATH_ITS = 73, LENGTH = 78
const v = (n: number, who = {}): number[] => (beamsOfPin(n, clock, who, true) as { v: number[] }).v
const long = (n: number, who = {}): number => { const l = v(n, who); return Math.hypot(l[ITS + 4]! - l[ITS + 1]!, l[ITS + 5]! - l[ITS + 2]!) }

describe('the pin: the cannon\'s beam of bars 13 and 14', () => {
  it('is off as it stands and gives nothing on any frame', () => {
    expect(PIN.on).toBe(false)
    for (let n = 0; n <= 5600; n++) expect(beamsOfPin(n, clock)).toBeNull()
  })
  it('switched on, draws from the shot to just past the pillar\'s giving and on no other frame', () => {
    for (let n = 0; n <= 5600; n++) {
      const s = beamsOfPin(n, clock, {}, true)
      if (n >= 914 && n < 1114 + BAND.out) expect(s).not.toBeNull()
      if (n < 914 || n >= 1114 + BAND.out) expect(s).toBeNull()
    }
  })
  it('is a shape of its own name drawn by the beams part: the machine\'s band alone, in the cannon\'s colour, with no lamp', () => {
    const s = beamsOfPin(950, clock, {}, true)!
    expect(s.id).toBe(PIN_ID)
    expect(s.id).not.toBe(PART)
    expect(s.part).toBe(PART)
    const l = v(950)
    expect(l[0]).toBe(0)
    expect(l[ITS]).toBe(1)
    expect(l[MID]).toBe(0)
    expect(l[WHITE_AT]).toBe(0)
    expect(l[SPARKS]).toBe(0)
    expect(l[SHEATH]).toBe(0)
    expect(l[SHEATH_ITS]).toBe(1)
    expect(l[LAMPS]).toBe(0)
    expect(l.length).toBe(LENGTH + 4)
    expect(l[LENGTH]).toBe(0)
    expect(l.slice(LENGTH + 1)).toEqual([...CANNON])
  })
  it('buds at the mouth on the shot and swells there; the head leaves late, never slower than its least speed, and is on him a sixteenth after the shot', () => {
    const core = (n: number): number => v(n)[SHEATH_ITS + 4]!
    expect(long(914)).toBeCloseTo(BAND.bud, 6)
    // The bud swells while it waits (the kick's own flare is over by its third frame, so from there the growth is the bud's).
    let left = 922
    while (long(left - 1) > BAND.bud + 1e-6) left--
    expect(left).toBeGreaterThanOrEqual(918)
    for (let n = 914; n < left - 1; n++) expect(long(n)).toBeCloseTo(BAND.bud, 6)
    expect(core(left - 1)).toBeGreaterThan(core(914))
    // Once it leaves, every frame takes it at least the least speed further, to the frame he is taken.
    for (let n = left; n <= 922; n++) expect(long(n) - long(n - 1)).toBeGreaterThanOrEqual(BAND.least)
    expect(long(923) - long(922)).toBeGreaterThan(0)
    const l = v(922)
    // On the frame it takes him its head lies on his middle at the mark, at the mouth's height where his own is not handed in.
    expect(Math.hypot(l[ITS + 4]! - 715, l[ITS + 5]! - 399)).toBeCloseTo(BAND.past, 3)
    expect(BAND.past).toBe(0)
    expect(l[ITS + 8]).toBe(l[ITS + 3])
    // The stand-in mouth rides the recoil: 118 up six frames after the shot, 122 up twelve after.
    expect(l[ITS + 8]!).toBeGreaterThan(118)
    expect(l[ITS + 8]!).toBeLessThan(122)
  })
  it('follows him to the pillar and holds him there to 14.4', () => {
    expect(long(929)).toBeGreaterThan(long(922) + 60)
    // The mouth is home from its recoil 26 frames after the shot: from there the beam does not move, and before it by less than a pixel.
    const a = v(941), b = v(1113), early = v(930)
    expect(a.slice(ITS, ITS + 9)).toEqual(b.slice(ITS, ITS + 9))
    expect(Math.hypot(early[ITS + 4]! - a[ITS + 4]!, early[ITS + 5]! - a[ITS + 5]!)).toBeLessThan(1)
    expect(Math.hypot(a[ITS + 4]! - 628, a[ITS + 5]! - 384)).toBeCloseTo(BAND.past, 3)
    expect([a[ITS + 1], a[ITS + 2], a[ITS + 3]]).toEqual([769, 417, 128])
  })
  it('takes his place and the muzzle\'s from the owners\' cells when they are handed in', () => {
    const who = { muzzle: { x: 1100, y: 500, z: 120 }, he: { x: 700, y: 400, z: 15 } }
    const l = v(940, who)
    expect([l[ITS + 1], l[ITS + 2], l[ITS + 3]]).toEqual([1100, 500, 120])
    // Its end lies on him: on his place and at his own height.
    expect([l[ITS + 4], l[ITS + 5]].map((x) => Math.round(x! * 1000) / 1000)).toEqual([700, 400])
    expect(l[ITS + 8]).toBeCloseTo(15, 6)
  })
  it('ends on him on every frame from the one it takes him, wherever he is that frame, and never beyond him', () => {
    for (let n = 922; n <= 1113; n++) {
      const he = { x: 715 - (n - 922) * 3, y: 399 - (n - 922), z: 15 + Math.min(101, (n - 922) * 14) }
      const l = v(n, { he })
      expect(Math.hypot(l[ITS + 4]! - he.x, l[ITS + 5]! - he.y, l[ITS + 8]! - he.z)).toBeLessThan(1e-6)
    }
  })
  it('flares on the kicks, swells from 14.2+ and thins to nothing from 14.4', () => {
    const core = (n: number): number => v(n)[SHEATH_ITS + 4]!
    expect(core(952)).toBeCloseTo(BAND.core, 6)
    for (const kick of [957, 1000, 1029]) { expect(core(kick + BAND.up)).toBeCloseTo(BAND.core * (1 + BAND.wide), 6); expect(core(kick + BAND.up + BAND.down)).toBeCloseTo(BAND.core, 6) }
    expect(core(1100)).toBeCloseTo(BAND.core * BAND.swell, 6)
    let last = core(1113)
    for (let n = 1114; n < 1114 + BAND.out; n++) { expect(core(n)).toBeLessThanOrEqual(last); last = core(n) }
    expect(v(1114 + BAND.out - 1)[SHEATH_ITS + 2]!).toBeLessThan(BAND.k * 0.2)
  })
  it('as flat bars (off as it stands): the same line, height and times as the band, in the film\'s three colours, the body orange and the white core no wider than a fifth of it', () => {
    expect(PIN.bars).toBe(false)
    expect(Object.keys(parts)).toEqual([PIN_BARS])
    expect(FLAT.bars.map((b) => b[1])).toEqual([[1, 0.42, 0.1], [1, 0.8, 0.5], [1, 1, 1]])
    expect(FLAT.bars[2]![0]).toBeLessThanOrEqual(FLAT.bars[0]![0] / 5)
    expect(FLAT.bars[1]![0]).toBeLessThan(FLAT.bars[0]![0] / 3)
    expect(FLAT.bars[0]![1]).toEqual([...CANNON])
    expect(FLAT.across).toBeLessThan(130)
    for (let n = 0; n <= 5600; n += 7) {
      const band = beamsOfPin(n, clock, {}, true), flat = beamsOfPin(n, clock, {}, true, true)
      expect(flat === null).toBe(band === null)
      if (!band || !flat) continue
      expect(flat.id).toBe(PIN_ID)
      expect(flat.part).toBe(PIN_BARS)
      const l = band.v!, b = flat.v!
      expect(b.length).toBe(8)
      expect(b[7]).toBe(l[ITS + 8])
      expect([b[0], b[1], b[2], b[3], b[4]]).toEqual([l[ITS + 1], l[ITS + 2], l[ITS + 4], l[ITS + 5], l[ITS + 3]])
      expect(b[5]! / FLAT.across).toBeCloseTo(l[SHEATH_ITS + 4]! / BAND.core, 6)
      expect(b[6]! * BAND.k).toBeCloseTo(l[SHEATH_ITS + 2]!, 6)
    }
  })
  it('lays each bar over what lies behind in its own colour, body first and core last, along the beam down to him', () => {
    const maker = parts[PIN_BARS]!
    const o = maker.make({} as never, {} as never)
    const flat = beamsOfPin(940, clock, { muzzle: { x: 1100, y: 500, z: 120 }, he: { x: 700, y: 400, z: 20 } }, true, true)!
    maker.pose!(o, flat as never, {} as never)
    expect(o.visible).toBe(true)
    const bars = o.children as THREE.Mesh[]
    expect(bars.length).toBe(3)
    const mats = bars.map((m) => m.material as THREE.MeshBasicMaterial)
    for (const m of mats) { expect(m.blending).toBe(THREE.NormalBlending); expect(m.depthTest).toBe(true); expect(m.depthWrite).toBe(false); expect(m.opacity).toBe(1) }
    expect(mats.map((m) => m.color.toArray().map((c) => Math.round(c * 100) / 100))).toEqual([[1, 0.42, 0.1], [1, 0.8, 0.5], [1, 1, 1]])
    expect(bars[0]!.renderOrder).toBeLessThan(bars[1]!.renderOrder)
    expect(bars[1]!.renderOrder).toBeLessThan(bars[2]!.renderOrder)
    // The body is whole over most of its breadth: its middle and three fifths out are solid, its rim is not.
    const alpha = (m: THREE.MeshBasicMaterial, row: number): number => ((m.map!.image as { data: Uint8Array }).data)[(row * 32 + 0) * 4 + 3]!
    expect(alpha(mats[0]!, 16)).toBe(255)
    expect(alpha(mats[0]!, 8)).toBe(255)
    expect(alpha(mats[0]!, 0)).toBeLessThan(40)
    // The plane runs from the mouth to him in height too: its long side points down along the beam, its breadth stays level.
    const along = new THREE.Vector3(1, 0, 0).applyQuaternion(bars[0]!.quaternion), across = new THREE.Vector3(0, 1, 0).applyQuaternion(bars[0]!.quaternion)
    expect(along.z).toBeLessThan(-0.1)
    expect(across.z).toBeCloseTo(0, 6)
    expect(bars[0]!.scale.x).toBeCloseTo(Math.hypot(400, 100, 100), 3)
    expect(bars[2]!.scale.y).toBeLessThanOrEqual(bars[0]!.scale.y / 5)
    maker.drop!(o)
  })
  it('turns the bars to face the lens where the camera of the frame is handed in, a steady breadth in the picture, and leaves them level where it is not', () => {
    const maker = parts[PIN_BARS]!
    const o = maker.make({} as never, {} as never)
    const eye = [-100, -526, 222] as const, pose = { eye, target: [-100, 116, 85], fov: 30 }
    const thick: number[] = [], level: number[] = []
    // The beam swings down to him and up again: mouth and he as on the frames about the taking.
    for (const he of [{ x: 690, y: 395, z: 44 }, { x: 660, y: 390, z: 80 }, { x: 628, y: 384, z: 116 }, { x: 640, y: 300, z: 10 }]) {
      const who = { muzzle: { x: 780, y: 420, z: 122 }, he }
      const flat = beamsOfPin(940, clock, who, true, true)!, faced = beamsOfPin(940, clock, { ...who, pose }, true, true)!
      expect(flat.v!.length).toBe(8)
      const f = faced.v!
      expect(f.length).toBe(11)
      expect(f.slice(0, 5)).toEqual(flat.v!.slice(0, 5))
      expect(f[5]!).toBeCloseTo(flat.v![5]! * FLAT.faced, 9)
      const along = new THREE.Vector3(f[2]! - f[0]!, -(f[3]! - f[1]!), f[7]! - f[4]!).normalize(), across = new THREE.Vector3(f[8]!, f[9]!, f[10]!)
      const mid = new THREE.Vector3((f[0]! + f[2]!) / 2 - 960, 540 - (f[1]! + f[3]!) / 2, (f[4]! + f[7]!) / 2), toEye = new THREE.Vector3(...eye).sub(mid).normalize()
      expect(across.length()).toBeCloseTo(1, 9)
      expect(across.dot(along)).toBeCloseTo(0, 9)
      expect(across.dot(toEye)).toBeCloseTo(0, 9)
      // As the maker lays it: the breadth along that way, the face toward the lens.
      maker.pose!(o, faced as never, {} as never)
      const bar = (o.children as THREE.Mesh[])[0]!
      expect(new THREE.Vector3(0, 1, 0).applyQuaternion(bar.quaternion).dot(across)).toBeCloseTo(1, 6)
      expect(new THREE.Vector3(1, 0, 0).applyQuaternion(bar.quaternion).dot(along)).toBeCloseTo(1, 6)
      expect(new THREE.Vector3(0, 0, 1).applyQuaternion(bar.quaternion).dot(toEye)).toBeGreaterThan(0.2)
      expect((bar.material as THREE.MeshBasicMaterial).side).toBe(THREE.DoubleSide)
      // How thick the body is seen, square to the beam in the picture, of the picture's 1080.
      const cam = new THREE.PerspectiveCamera(pose.fov, 16 / 9, 1, 100000)
      cam.position.set(...eye); cam.up.set(0, 0, 1); cam.lookAt(new THREE.Vector3(...(pose.target as [number, number, number]))); cam.updateMatrixWorld(); cam.updateProjectionMatrix()
      const px = (p: THREE.Vector3): [number, number] => { const q = p.clone().project(cam); return [q.x * 960, q.y * 540] }
      const A = px(mid.clone().addScaledVector(along, -50)), B = px(mid.clone().addScaledVector(along, 50)), L = Math.hypot(B[0] - A[0], B[1] - A[1])
      const seen = (w: THREE.Vector3, wide: number): number => { const p = px(mid.clone().addScaledVector(w, wide / 2)), q = px(mid.clone().addScaledVector(w, -wide / 2)); return Math.abs((p[0] - q[0]) * (B[1] - A[1]) - (p[1] - q[1]) * (B[0] - A[0])) / L }
      thick.push(seen(across, bar.scale.y))
      maker.pose!(o, flat as never, {} as never)
      level.push(seen(new THREE.Vector3(0, 1, 0).applyQuaternion(bar.quaternion), bar.scale.y))
    }
    // Facing, the body keeps its breadth in the picture as the beam swings; level, it does not.
    expect(Math.max(...thick) / Math.min(...thick)).toBeLessThan(1.25)
    expect(Math.max(...level) / Math.min(...level)).toBeGreaterThan(2)
    expect(Math.min(...thick)).toBeGreaterThan(60)
    // A beam that points straight at the lens has no such way: it stays level.
    expect(beamsOfPin(940, clock, { muzzle: { x: 780, y: 420, z: 122 }, he: { x: 680, y: 400, z: 102 }, pose: { eye: [-730, 230, 12], target: [0, 0, 0], fov: 30 } }, true, true)!.v!.length).toBe(8)
    maker.drop!(o)
  })
  it('is plain: the same frame gives the same list, asked twice or after any other frame', () => {
    const first = v(1000)
    v(930)
    expect(v(1000)).toEqual(first)
  })
})
