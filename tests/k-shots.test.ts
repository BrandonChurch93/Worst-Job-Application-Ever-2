import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { ARENA, PILLARS } from '../src/arena/layout'
import { FEET, LAST_CUT, PALMS, SHOTS, finishRig, finishShot, climbOf, lowOf, marksOf, poseOf, rowOf, sideOf, type Marks } from '../src/boss/finish/camera'
import { CAMERA, LAST as WALK, LOOK1_ON, SHOUT } from '../src/boss/tune'
import { pages } from '../src/pages'
import { BotDriver } from '../src/stage/bots'
import { project } from '../src/stage/camera'
import type { CameraPose } from '../src/stage/types'
import { CUE, setFilmFrame } from '../src/boss/film/cues'
import { Stage, type DriverView, type Pointer } from '../src/stage/stage'

const FPS = config.film.fps
const FILM = marksOf(true, 0, SHOUT.fire - 0.45, Math.floor(SHOUT.fire * FPS) / FPS)
const LIVE = marksOf(false, 0, 2.3, 2.3 + CAMERA.roundLive)
const LAST = Math.round((FILM.fire + LAST_CUT) * FPS)
const FIRED = Math.round(FILM.fire * FPS)
// Frames after the fire mark, as the wreck helper states its film frames (9937, 9957, 9977, 9997, 10018; the beam's last drawn frame 10062; the fire mark 9838).
const [FIRST, THIRD, BEAM_END] = [99, 139, 224]
const BOSS: [number, number, number] = [FEET[0] + 392, FEET[1] + 92, 40]
const eyeAt = (n: number): readonly number[] => poseOf(finishRig(n / FPS, FILM).rig).eye
const cuts = (): number[] => {
  const at: number[] = []
  for (let n = 1; n <= LAST; n++) {
    const [a, b] = [eyeAt(n - 1), eyeAt(n)]
    if (Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!) > 130) at.push(n)
  }
  return at
}

type V3 = [number, number, number]
type Cut = { index: number; born: number; slab: number }
const WRECK = Object.values(import.meta.glob<{ pillarCuts?: () => Cut[]; faceAt?: (c: Cut, u: number, v: number) => number }>('../src/arena/wounds/cuts.ts', { eager: true }))[0]
const SLABS = Object.values(import.meta.glob<{ slabMatrix?: (index: number, frame: number | null) => { elements: ArrayLike<number> } }>('../src/arena/lava/slabs.ts', { eager: true }))[0]
// Pillar 3 as the wreck helper cuts it: a stump from film frame 8148, its top 129.4 px at the highest. These hold where its code is not in the tree and are checked against it where it is.
const STUMP = { id: 'pillar.3', born: 8148, top: 130 } as const
const span = (frames: number[]): string => (frames.length ? frames.reduce<number[][]>((runs, f) => { const last = runs[runs.length - 1]; if (last && f === last[1]! + 1) last[1] = f; else runs.push([f, f]); return runs }, []).map(([a, b]) => (a === b ? `${a}` : `${a} to ${b}`)).join(', ') : 'none')
const clipped = (poly: V3[], n: V3, d: number): V3[] => {
  const out: V3[] = []
  const on = (p: V3): number => p[0] * n[0] + p[1] * n[1] + p[2] * n[2] - d
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length]!
    const [da, db] = [on(a), on(b)]
    if (da >= 0) out.push(a)
    if (da >= 0 !== db >= 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]) }
  })
  return out
}
// Whether any part of a box of 8 corners (the 4 of the foot, then the 4 of the top) lies inside the frame of a lens grown by `margin` of the frame on every side.
const inFrame = (pose: CameraPose, box: V3[], margin: number): boolean => {
  const t = Math.tan((pose.fov * Math.PI) / 360)
  const cam = box.map((p): V3 => { const q = project(pose, p); return [(q.x / 960 - 1) * t * (16 / 9) * q.depth, (1 - q.y / 540) * t * q.depth, q.depth] })
  const [tx, ty] = [t * (16 / 9) * (1 + 2 * margin), t * (1 + 2 * margin)]
  const planes: [V3, number][] = [[[0, 0, 1], 0.5], [[1, 0, tx], 0], [[-1, 0, tx], 0], [[0, 1, ty], 0], [[0, -1, ty], 0]]
  return [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]].some((face) => {
    let poly = face.map((i) => cam[i]!)
    for (const [n, d] of planes) { poly = clipped(poly, n, d); if (poly.length < 3) return false }
    return true
  })
}

describe('the shots of the finish in the film', () => {
  it('are on as committed; the live site keeps its one take until the fire, then looks from the far side behind him and across the room at the values pinned here, then its own; the film looks from the near side on every one of those frames', () => {
    expect(SHOTS.on).toBe(true)
    expect(SHOTS.live).toBe(true)
    const before = Math.floor(LIVE.fire * FPS)
    const with_ = Array.from({ length: before }, (_, n) => finishRig(n / FPS, LIVE))
    SHOTS.on = false
    const without = Array.from({ length: before }, (_, n) => finishRig(n / FPS, LIVE))
    SHOTS.on = true
    expect(with_).toEqual(without)
    const key = (k: { at: readonly number[]; az: number; el: number; tall: number; fov: number }): number[] => [...k.at.map((v, i) => Math.round(v - PALMS[i]!)), k.az, k.el, k.tall, k.fov]
    expect([rowOf('behind').a!, rowOf('behind').b!, rowOf('room').a!, rowOf('room').b!].map(key)).toEqual([[150, 0, 62, -216, 16, 620, 58], [150, 0, 66, -218, 17, 740, 58], [130, 35, 135, 97, 8, 520, 44], [120, 35, 127, 97, 8, 480, 44]])
    expect(rowOf('behind').near).toEqual({ by: 0.3, over: 8 / 60, at: [PALMS[0] + 90, PALMS[1], PALMS[2] + 5] })
    for (let n = 0; n < Math.round(rowOf('rise', true).from * FPS); n++) {
      const [live, film] = [poseOf(finishRig(LIVE.fire + n / FPS, LIVE).rig), poseOf(finishRig(FILM.fire + n / FPS, FILM).rig)]
      expect(live.eye[1]! - live.target[1]!, `frame ${n} after the fire, the live site looks from the far side`).toBeGreaterThan(100)
      expect(film.eye[1]! - film.target[1]!, `frame ${n} after the fire, the film looks from the near side`).toBeLessThan(-100)
    }
    expect(climbOf(FILM)).toEqual(CAMERA.climb)
    expect(climbOf(LIVE)[0]).toBe(CAMERA.climb[0])
    expect(climbOf(LIVE)[1]).toBeCloseTo(SHOUT.gone - SHOUT.fire + WALK.wait, 9)
    expect(finishRig(LIVE.fire + climbOf(LIVE)[1], LIVE).rig.el).toBe(90)
    expect(finishShot(LIVE.fire + climbOf(LIVE)[1] + CAMERA.climbTurn, LIVE)).toBeNull()
    SHOTS.live = false
    expect(Array.from({ length: 400 }, (_, n) => finishRig(n / FPS, LIVE))).toEqual(Array.from({ length: 400 }, (_, n) => { SHOTS.on = false; const r = finishRig(n / FPS, LIVE); SHOTS.on = true; return r }))
    SHOTS.live = true
  })

  it('are the dive onto the face, the low wide view, then behind him at the fire, side-on across the room, and beside the boss the rise that is above from the third break on: four cuts, none inside 6 frames after the fire, and none is shorter than 12 frames; the live site keeps its own rows', () => {
    const at = cuts()
    console.log('cuts, frames after the arms', JSON.stringify(at))
    expect(at.length).toBe(4)
    expect(at.slice(2).map((n) => n - FIRED)).toEqual([26, 92])
    expect(Math.abs(at[1]! - FIRED)).toBeLessThanOrEqual(1)
    expect(Math.round(rowOf('rise', true).from * FPS)).toBe(92)
    expect(Math.round(rowOf('over', true).from * FPS)).toBeLessThanOrEqual(THIRD - 2)
    expect(Math.round(rowOf('top', true).from * FPS)).toBe(246)
    expect(Math.round(rowOf('apart').from * FPS)).toBe(141)
    expect(Math.round(rowOf('rise').from * FPS)).toBe(198)
    expect(Math.round(rowOf('top').from * FPS)).toBe(246)
    expect(Math.round(LAST_CUT * FPS)).toBe(318)
    const ends = [0, ...at, LAST]
    for (let i = 1; i < ends.length; i++) expect(ends[i]! - ends[i - 1]!, `shot ${i}`).toBeGreaterThanOrEqual(12)
  })

  it('keep the body of the arrow inside the frame in every low view until the lens goes to the boss, and the boss inside the frame from there until the lens is straight above', () => {
    for (let n = Math.round((FILM.fire + rowOf('hit').from) * FPS); n < Math.round((FILM.fire + rowOf('top').from) * FPS); n++) {
      const p = project(finishShot(n / FPS, FILM)!.pose, BOSS)
      expect(p.depth > 0 && p.x >= 0 && p.x <= 1920 && p.y >= 0 && p.y <= 1080, `frame ${n}, the boss`).toBe(true)
    }
    for (let n = 0; n < Math.round((FILM.fire + rowOf('hit').from) * FPS); n++) {
      const shot = finishShot(n / FPS, FILM)
      if (!shot || shot.low <= 0.5) continue
      for (const z of [60, 120]) {
        const p = project(shot.pose, [FEET[0], FEET[1], z])
        expect(p.depth > 0 && p.x >= 0 && p.x <= 1920 && p.y >= 0 && p.y <= 1080, `frame ${n}, z ${z}`).toBe(true)
      }
    }
  })

  it('look straight down on no frame before the rise, and straight down from before the third break until the old rise would have ended, wide enough there for the arrow and the boss while the beam burns', () => {
    for (let n = FIRED; n < Math.round((FILM.fire + rowOf('rise', true).from) * FPS); n++) expect(finishRig(n / FPS, FILM).rig.el, `frame ${n}`).toBeLessThanOrEqual(45)
    for (let n = FIRED + THIRD - 2; n <= FIRED + 246; n++) expect(finishRig(n / FPS, FILM).rig.el, `frame ${n}`).toBe(90)
    let [least, where] = [Infinity, -1]
    for (let n = FIRED + THIRD - 2; n <= FIRED + BEAM_END; n++) {
      const shot = finishShot(n / FPS, FILM)!
      for (const at of [[FEET[0], FEET[1], 0], BOSS] as [number, number, number][]) {
        const p = project(shot.pose, at)
        expect(p.x >= 60 && p.x <= 1860 && p.y >= 60 && p.y <= 1020, `frame ${n}`).toBe(true)
      }
      const feet = project(shot.pose, [FEET[0], FEET[1], 0])
      const edge = Math.min(feet.x, 1920 - feet.x, feet.y, 1080 - feet.y)
      if (edge < least) [least, where] = [edge, n - FIRED]
    }
    console.log('from above while the beam burns the feet of the arrow are nearest an edge of the frame by', least.toFixed(0), 'px, at frame', where, 'after the fire')
    expect(least).toBeGreaterThanOrEqual(200)
    const top = finishRig((FIRED + 246) / FPS, FILM).rig
    expect([top.at[0] - FEET[0], top.at[1] - FEET[1], top.tall]).toEqual([CAMERA.top.at[0], CAMERA.top.at[1], CAMERA.top.tall])
  })

  it('never show the figure edge on while it charges or as it fires', () => {
    let least = Infinity
    let where = -1
    for (let n = Math.round(rowOf('face').from * FPS); n < Math.round((FILM.fire + rowOf('hit').from) * FPS); n++) {
      const r = finishRig(n / FPS, FILM)
      if (lowOf(r.rig) <= 0.5) continue
      const off = Math.abs(sideOf(r.rig))
      if (off < least) [least, where] = [off, n]
    }
    console.log('least degrees off the plane of the figure', least.toFixed(1), 'frame', where)
    expect(least, `frame ${where}`).toBeGreaterThanOrEqual(CAMERA.thin)
  })

  it('draw a frame whole in the shot its first sample lies in, when a later sample of it lies past a cut', () => {
    for (const cut of [FILM.fire, ...['room', 'rise'].map((name) => FILM.fire + rowOf(name, true).from)]) {
      const [first, later] = [cut - 1 / 240, cut + 1 / 240]
      const [a, b, c] = [poseOf(finishRig(first, FILM).rig).eye, poseOf(finishRig(later, FILM, first).rig).eye, poseOf(finishRig(later, FILM).rig).eye]
      expect(Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!), `cut at ${cut.toFixed(3)} s, held`).toBeLessThan(30)
      expect(Math.hypot(c[0]! - a[0]!, c[1]! - a[1]!, c[2]! - a[2]!), `cut at ${cut.toFixed(3)} s, not held`).toBeGreaterThan(130)
    }
  })

  it('push in across the room on every frame of that shot, 6 to 10 percent closer at its end, and soft only at its start', () => {
    const [from, to] = [Math.round((FILM.fire + rowOf('room').from) * FPS), Math.round((FILM.fire + rowOf('hit').from) * FPS) - 1]
    const tall = Array.from({ length: to - from + 1 }, (_, n) => finishRig((from + n) / FPS, FILM).rig.tall)
    const steps = tall.slice(1).map((v, n) => tall[n]! - v)
    for (const [n, d] of steps.entries()) expect(d, `frame ${n + 1} of the shot`).toBeGreaterThan(0)
    expect(steps[0]!).toBeLessThan(steps[30]! / 4)
    expect(steps[steps.length - 1]!).toBeCloseTo(steps[30]!, 6)
    expect(tall[0]! / tall[tall.length - 1]!).toBeGreaterThanOrEqual(1.06)
    expect(tall[0]! / tall[tall.length - 1]!).toBeLessThanOrEqual(1.1)
  })

  it('look from no steeper than 50 degrees until the shield has broken, and give the room light back from above only in the film and only by the rows that are above', () => {
    for (let n = FIRED; n <= FIRED + FIRST + 6; n++) expect(finishRig(n / FPS, FILM).rig.el, `frame ${n}`).toBeLessThanOrEqual(50)
    for (let n = FIRED; n <= LAST; n++) {
      const [film, live] = [finishRig(n / FPS, FILM).rig, finishRig(LIVE.fire + (n - FIRED) / FPS, LIVE).rig]
      expect(live.room ?? 1, `frame ${n}, the live site`).toBeLessThanOrEqual(1)
      if ((film.room ?? 1) > 1) expect(n - FIRED >= 92 && n - FIRED < 246, `frame ${n}`).toBe(true)
    }
    expect(finishRig((FIRED + THIRD) / FPS, FILM).rig.room).toBeGreaterThan(1)
    console.log('the rise', [92, FIRST, 119, 130, 137].map((n) => `${n} frames after the fire: ${finishRig((FIRED + n) / FPS, FILM).rig.el.toFixed(1)} degrees`).join('; '))
  })

  it('look from the far side on the live site and from the near side in the film, and that difference is meant: the word on the button reads upright in the film, and the live site does not move', () => {
    for (const name of ['behind', 'room']) {
      for (const k of [rowOf(name).a!, rowOf(name).b!]) expect(Math.sin((k.az * Math.PI) / 180), `${name} on the live site`).toBeGreaterThan(0.5)
      for (const k of [rowOf(name, true).a!, rowOf(name, true).b!]) expect(Math.sin((k.az * Math.PI) / 180), `${name} in the film`).toBeLessThan(-0.5)
      expect(rowOf(name, true).a, name).not.toEqual(rowOf(name).a)
    }
    for (const k of [rowOf('wide', true).a!, rowOf('wide', true).b!, rowOf('rise', true).a!]) expect(Math.sin((k.az * Math.PI) / 180)).toBeLessThan(-0.5)
    const beat = (): Marks => marksOf(true, 0, SHOUT.fire - 0.45, Math.floor(SHOUT.fire * FPS) / FPS, 0)
    expect(FILM.real).toBe(true)
    expect(beat().real).toBe(false)
    setFilmFrame(CUE.FIRE)
    expect(beat().real).toBe(true)
    setFilmFrame(null)
    for (const name of ['wide', 'behind', 'room']) expect(rowOf(name, true, false), `${name} in a still by beat`).toEqual(rowOf(name))
    for (let n = FIRED; n < FIRED + Math.round(rowOf('rise', true).from * FPS); n++) {
      const still = poseOf(finishRig(n / FPS, beat()).rig)
      expect(still.eye[1]! - still.target[1]!, `frame ${n}, a still by beat looks from the far side as before`).toBeGreaterThan(100)
    }
    for (let n = Math.round((FILM.fire + rowOf('room', true).from) * FPS); n <= LAST; n++) {
      const r = finishRig(n / FPS, FILM).rig
      if (r.el < 89) expect(Math.sin((r.az * Math.PI) / 180), `frame ${n}`).toBeLessThan(-0.5)
    }
  })

  it('start the shot from behind close on the arrow and are back on its own path 8 frames later; the rise swings round by no more than 4 degrees a frame, eased at both ends, and the word on the button stands upright within 15 degrees from its 90th frame on', () => {
    const [near, base] = [finishRig(FILM.fire, FILM).rig, finishRig(FILM.fire + 8 / FPS, FILM).rig]
    expect(near.tall / base.tall).toBeLessThan(0.7)
    const row = rowOf('behind', true)
    expect(base.tall).toBeCloseTo(row.a!.tall + (row.b!.tall - row.a!.tall) * (1 - (1 - 8 / 26) ** 2), 6)
    const far = rowOf('behind')
    expect(finishRig(LIVE.fire + 8 / FPS, LIVE).rig.tall).toBeCloseTo(far.a!.tall + (far.b!.tall - far.a!.tall) * (1 - (1 - 8 / 26) ** 2), 6)
    const steps = Array.from({ length: 12 }, (_, n) => finishRig(FILM.fire + (n + 1) / FPS, FILM).rig.tall - finishRig(FILM.fire + n / FPS, FILM).rig.tall)
    for (const [n, d] of steps.entries()) expect(d, `frame ${n + 1} after the fire`).toBeGreaterThan(0)
    const rise = FIRED + Math.round(rowOf('rise', true).from * FPS)
    for (let n = rise + 90; n <= LAST; n++) expect(Math.abs(finishRig(n / FPS, FILM).rig.az + 90), `frame ${n}`).toBeLessThanOrEqual(15)
    const turns = Array.from({ length: LAST - rise }, (_, n) => Math.abs(finishRig((rise + 1 + n) / FPS, FILM).rig.az - finishRig((rise + n) / FPS, FILM).rig.az))
    const live = Array.from({ length: 90 }, (_, n) => Math.abs(finishRig(LIVE.fire + rowOf('rise').from + (n - 11) / FPS, LIVE).rig.az - finishRig(LIVE.fire + rowOf('rise').from + (n - 12) / FPS, LIVE).rig.az))
    console.log('the swing of the rise, most degrees in one frame', Math.max(...turns).toFixed(2), 'at frame', rise + 1 + turns.indexOf(Math.max(...turns)) - FIRED, 'after the fire; its first frames and its last', turns.slice(0, 3).map((v) => v.toFixed(2)).join(' '), turns.slice(42, 46).map((v) => v.toFixed(2)).join(' '), '; on the live site', Math.max(...live).toFixed(2))
    expect(Math.max(...turns)).toBeLessThanOrEqual(4)
    expect(turns[0]!).toBeLessThan(1)
  })

  it('pass no pillar closer than 85 px; pillar 3 alone, the stump it is, may stand nearer from the fire to the rise: the lens is then 20 px or more above its real top, 15 px or more clear of its side where it is not over it, and no part of the stump is inside the frame or within 2 percent of it', () => {
    const half = ARENA.pillar.side / 2
    const p3 = PILLARS.find((p) => p.id === STUMP.id)!
    const cut = WRECK?.pillarCuts?.().find((c) => PILLARS[c.index]!.id === STUMP.id)
    let top: number = STUMP.top
    if (cut && WRECK?.faceAt) {
      top = 0
      for (let u = -half; u <= half; u++) for (let v = -half; v <= half; v++) top = Math.max(top, WRECK.faceAt(cut, u, v))
      console.log('pillar 3 as the wreck cuts it: a stump from film frame', cut.born, 'its top at the highest, px', top.toFixed(1))
      expect(top).toBeLessThanOrEqual(STUMP.top)
      expect(cut.born).toBeLessThanOrEqual(STUMP.born)
    }
    const stumpAt = (film: number): V3[] => {
      const e = cut && SLABS?.slabMatrix ? SLABS.slabMatrix(cut.slab, film).elements : null
      return [0, top].flatMap((z) => [[-half, -half], [half, -half], [half, half], [-half, half]].map(([u, v]): V3 => {
        const [x, y] = [p3.x - 960 + u!, 540 - p3.y + v!]
        return e ? [e[0]! * x + e[4]! * y + e[8]! * z + e[12]!, e[1]! * x + e[5]! * y + e[9]! * z + e[13]!, e[2]! * x + e[6]! * y + e[10]! * z + e[14]!] : [x, y, z]
      }))
    }
    const RISE = FIRED + Math.round(rowOf('rise', true).from * FPS)
    let least = Infinity
    let where = ''
    const [low, seen, tight]: number[][] = [[], [], []]
    let [over, clear] = [Infinity, Infinity]
    for (let n = 0; n <= LAST; n++) {
      const shot = finishShot(n / FPS, FILM)
      if (!shot) continue
      const [x, y, z] = [shot.pose.eye[0] + 960, 540 - shot.pose.eye[1], shot.pose.eye[2]]
      for (const p of PILLARS) {
        if (p === p3 && n >= FIRED && n < RISE) continue
        const d = Math.hypot(Math.max(0, Math.abs(x - p.x) - half), Math.max(0, Math.abs(y - p.y) - half), Math.max(0, z - ARENA.pillar.high))
        if (d < least) [least, where] = [d, `frame ${n}, ${p.id}`]
      }
      if (n < FIRED || n >= RISE) continue
      const film = CUE.ARMS + n
      expect(film).toBeGreaterThanOrEqual(STUMP.born)
      const box = stumpAt(film)
      const up = shot.pose.eye[2] - Math.max(...box.map((c) => c[2]))
      const [xs, ys] = [box.map((c) => c[0]), box.map((c) => c[1])]
      const side = Math.hypot(Math.max(0, Math.min(...xs) - shot.pose.eye[0], shot.pose.eye[0] - Math.max(...xs)), Math.max(0, Math.min(...ys) - shot.pose.eye[1], shot.pose.eye[1] - Math.max(...ys)))
      over = Math.min(over, up)
      if (side > 0) clear = Math.min(clear, side)
      if (up < 20) low.push(film)
      if (side > 0 && side < 15) tight.push(film)
      if (inFrame(shot.pose, box, 0.02)) seen.push(film)
    }
    console.log('nearest body of a pillar to the lens, px', least.toFixed(1), where, '| over the top of the stump of pillar 3 by, px, at the least', over.toFixed(1), '| clear of its side by', clear.toFixed(1), '| film frames with a part of it in the frame', span(seen))
    expect(least, where).toBeGreaterThanOrEqual(85)
    expect(span(low), 'film frames on which the lens is less than 20 px above the top of the stump').toBe('none')
    expect(span(tight), 'film frames on which the lens is less than 15 px from the side of the stump').toBe('none')
    expect(span(seen), 'film frames on which a part of the stump of pillar 3 is inside the frame or within 2 percent of it').toBe('none')
  })
})

type Act = ((since: number) => boolean) | null
const VISITORS: [string, Act][] = [
  ['one who holds 2 s and lets go', (t) => t >= 0.3 && t < 2.3],
  ['one who clicks once', (t) => t >= 0.3 && t < 0.38],
  ['one who never presses', () => false]
]
const seen = (stage: Stage, name: string): number => stage.events.find((e) => e.name === name)?.step ?? -1

describe.runIf(LOOK1_ON)('the shots of the finish on the live site', () => {
  const PER = stepHz / FPS
  const runs = VISITORS.map(([name, act]) => {
    const bot = new BotDriver('keen', config.seed)
    let arms = -1
    const stage: Stage = new Stage({ mode: 'live', flow: [{ page: 'step4' }, { page: 'step5' }], pages, seed: config.seed, driver: {
      name: 'bot',
      input(v: DriverView): Pointer {
        const p = bot.input(v)
        if (arms < 0 && seen(stage, 'finish-arms') >= 0) arms = v.time
        if (arms < 0 || seen(stage, 'boss-gone') >= 0) return p
        return { ...p, down: act!(v.time - arms) }
      }
    } })
    const els: [number, number][] = []
    while (stage.page.id === 'step4' && seen(stage, 'finish-press') < 0 && stage.time < 500) {
      stage.advance(PER)
      const view = stage.page.id === 'step4' ? stage.frameAt(stage.time).view : null
      if (view) els.push([stage.step, (Math.asin(Math.min(1, Math.max(-1, (view.eye[2] - view.target[2]) / Math.hypot(view.eye[0] - view.target[0], view.eye[1] - view.target[1], view.eye[2] - view.target[2])))) * 180) / Math.PI])
    }
    return { name, stage, els }
  })

  it('a hold, a click and the blast that goes by itself: the pointer is taken no longer than the limit, the arrow sets off when it did, the lens stands straight above from there on and is never straight above while the beam burns', () => {
    const told: Record<string, unknown> = {}
    for (const r of runs) {
      const at = (n: string): number => seen(r.stage, n)
      const [fire, gone, walk] = [at('finish-fire'), at('boss-gone'), at('finish-walk')]
            expect(fire, r.name).toBeGreaterThan(0)
      expect(r.stage.longestIgnored.pointer, r.name).toBeLessThanOrEqual(config.live.controlTakenMaxSeconds)
      expect(Math.abs((walk - gone) / stepHz - WALK.wait), r.name).toBeLessThanOrEqual(1 / FPS)
      const most = Math.max(...r.els.filter(([step]) => step >= fire && step < gone).map(([, el]) => el))
      expect(most, r.name).toBeLessThanOrEqual(60)
      expect(r.els.filter(([step]) => step >= walk).every(([, el]) => el > 89.9), r.name).toBe(true)
      told[r.name] = { taken: r.stage.longestIgnored.pointer, fireToGone: (gone - fire) / stepHz, fireToWalk: (walk - fire) / stepHz, mostDegreesUpBeforeGone: Math.round(most * 10) / 10 }
    }
    console.log('live shots', JSON.stringify(told))
  })
})
