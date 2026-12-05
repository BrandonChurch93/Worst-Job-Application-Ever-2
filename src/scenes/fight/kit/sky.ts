import * as THREE from 'three'
import { BEYOND, boltOf, makeBeyond, pulses, stormOf, type Beyond } from '../../../arena/beyond'
import { ARENA, PAGE } from '../../../arena/layout'
import { ROOM, roomDimNow, roomLight, roomLightNow, setRoomStroke } from '../../../arena/roomlight'
import { CUE, filmFrameNow, setFilmFrame } from '../../../boss/film/cues'
import { HEALTH } from '../../../boss/plan'
import type { BossView } from '../../../boss/view'
import { config } from '../../../config'
import type { PartMaker } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { clock, cut55, plan53, PLAN } from '../clock/now'
import { FOLDERS, type At, type Cell } from '../contract'

const { GRID, ramp, since } = clock

// The sky's places are written as the bars of the 55-bar cut number them. On the cut of 53 bars each one stands on the same place of the music, under the
// number its bar has there: bars 9 to 28 are 13 to 32, bars 34 to 39 are 35 to 40, bars 41 to 49 keep their numbers, bars 52 to 55 are 50 to 53.
const ON53: Readonly<Record<string, string>> = {
  '6.1': '6.1', '6.3': '6.3', '23.3+': '27.3+', '24.1': '28.1', '24.2': '28.2', '24.2+': '28.2+', '24.3': '28.3', '25.1': '29.1', '25.2': '29.2',
  '35.2': '36.2', '43.1': '43.1', '44.1': '44.1', '54.1': '52.1', '54.2': '52.2'
}
const on = (place: string): string => {
  if (PLAN !== 'plan53') return place
  const there = ON53[place]
  if (there === undefined) throw new Error(`fight sky: "${place}" has no place on the cut of 53 bars`)
  return there
}

// A clock the sky is read by, and the name a place of this file has on it. OWN: the clock that plays. OLD: on the cut of 53 bars the clock of the
// 55-bar cut, with each place under the number it is written with there.
type Reader = { ramp: (n: number, from: string, until: string) => number; since: (n: number, place: string) => number; fps: number; name: (place: string) => string }
const OWN: Reader = { ramp, since, fps: GRID.fps, name: (place) => place }
const WAS: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(ON53).map(([was, is]) => [is, was]))
const OLD: Reader = PLAN !== 'plan53' ? OWN : {
  ramp: cut55.ramp, since: cut55.since, fps: cut55.GRID.fps,
  name: (place) => { const was = WAS[place]; if (was === undefined) throw new Error(`fight sky: "${place}" has no place on the 55-bar cut`); return was }
}

// The sequences of the cut of 53 bars whose frames are carried whole from the 55-bar cut. On a frame of theirs the sky is read by that cut's clock at
// the frame carried there, so that it is what that cut has on that frame, its drift too. The drift then steps where the carried frames step. A frame
// carried past that cut's end takes its last frame. The frames from 28.4a until 29.1 are drawn new and are not carried. -1: not a carried frame.
const CARRIED: readonly string[] = ['n1', 'n3', 'n5', 'n6']
const early = (n: number): boolean => n >= plan53.at('28.4a') && n < plan53.at('29.1')
// The ring over his power-up on the cut of 53 bars: read by that cut's own clock it is shut from 28.4a on, the frame the lens cuts to a new shot. Its
// closing would otherwise run on some frames into that shot. A carried frame keeps the ring the 55-bar cut has on it.
const shut = (n: number, r: Reader): boolean => PLAN === 'plan53' && r === OWN && n >= plan53.at('28.4a')
export function carriedFrame(a: At): number {
  if (PLAN !== 'plan53' || !CARRIED.includes(a.seq) || early(a.scene)) return -1
  const there = plan53.today(a.scene)
  return there ? cut55.acted(Math.min(there.frame, cut55.GRID.frames - 1)) : -1
}
// The same asked with a frame alone, as the room asks: the sequence is the one the clock of the cut of 53 bars has that frame in.
const carriedAt = (n: number): number => {
  if (PLAN !== 'plan53') return -1
  const seq = plan53.sequenceAt(n), there = plan53.today(n)
  return seq && there && CARRIED.includes(seq.id) && !early(n) ? cut55.acted(Math.min(there.frame, cut55.GRID.frames - 1)) : -1
}

// The drift alone, on the frames of a new sequence that lie between a carried one and the nearest cut of the lens: there the drift runs on by the
// clock of the carried frames beside it, so that its step lies on that cut and not inside a shot. Each: the sequence, and the places the stretch runs
// from and until on the cut of 53 bars. Nothing else of the shape is read by that clock there. null: the drift runs by the frame's own clock.
const DRIFTS: readonly (readonly [string, string, string])[] = [['n2', '20.1', '21.1']]
export function driftAt(a: At): number | null {
  if (PLAN !== 'plan53') return null
  for (const [seq, from, until] of DRIFTS) {
    if (a.seq !== seq || a.scene < plan53.at(from) || a.scene >= plan53.at(until)) continue
    const there = plan53.today(a.scene)
    if (there) return cut55.acted(Math.min(there.frame, cut55.GRID.frames - 1)) / cut55.GRID.fps
  }
  return null
}

// The sky of the fight. Every number of this file is the sky helper's own pick, and so is its use of the old film's room light for the dusk of each part.
export const SKY = {
  // The places between which the sky darkens into the storm.
  comes: [on('6.1'), on('6.3')],
  // The dusk by place, 0 day to 1 night, straight between two places: each is the old film's own dusk on one of its cues, and never lighter than
  // `least` while the storm stands (the sky helper's pick: at the old film's dusk of round one the storm read as a calm evening). From the hush on it is
  // night; on the last beats it settles to the dusk of the first fixed frame, behind the last white, as the old film has it there.
  least: 0.8,
  dusk: [
    [on('6.3'), roomLight(CUE.ROUND1)], [on('23.3+'), roomLight(CUE.POWERUP)], [on('24.1'), roomLight(CUE.ROUND2)], [on('25.1'), roomLight(CUE.ROUND2)], [on('25.2'), roomLight(CUE.ROCKETS)],
    [on('35.2'), roomLight(CUE.STAGE2)], [on('43.1'), roomLight(CUE.STAGE2)], [on('44.1'), 1], [on('54.1'), 1]
  ] as readonly (readonly [string, number])[],
  settles: [on('54.2'), roomLight(CUE.WALK)] as readonly [string, number],
  // The whites: a place, how strong, the seconds in which it dies away, and the place of the page it strikes over (page pixels). The three of the waking
  // strike over where he wakes (about 275, 517); the white when the core lights and the last white
  // stand over the machine's place, which is the sky's own reckoning.
  // `cell`: which of the cloud's cells the white lights from inside, as a place in the old sky's own pattern.
  // A white marked `bolt` is a stroke of lightning beside him, drawn by the old sky as the old film draws the strokes of his power-up (see oldFrameAt):
  // it strikes twice, and `bolt` names which of the old strokes each strike borrows, so that the second is another line than the first.
  whites: [
    { at: on('24.1'), strong: 1, dies: 0.14, over: [275, 517], bolt: [0, 1], cell: [0.75, 0.7] }, { at: on('24.2'), strong: 1, dies: 0.14, over: [275, 517], bolt: [1, 2], cell: [0.78, 0.66] }, { at: on('24.2+'), strong: 1, dies: 0.14, over: [275, 517], bolt: [2, 0], cell: [0.72, 0.74] },
    { at: on('35.2'), strong: 1, dies: 0.2, over: [1200, 540], cell: [0.11, 0.83] }, { at: on('54.1'), strong: 1, dies: 0.25, over: [1200, 540], cell: [0.48, 0.44] }
  ] as readonly { at: string; strong: number; dies: number; over: readonly [number, number]; bolt?: readonly number[]; cell: readonly [number, number] }[],
  // A stroke with a bolt: the seconds from one strike to the next, how strong each is against the first, and the seconds a bolt stands before it is out.
  // `from`: how high over the floor the bolt begins, in the cloud. The old film's strokes beside him stand 250 to 330 high, their tops laid for the old
  // film's lens; under the fight's lens such a bolt began in the air under the cloud. It is drawn larger about its foot, whole, so that its way keeps its turns.
  strike: { again: 0.13, share: [1, 0.7], stands: 0.066, from: 1000 },
  // What a white does to the cloud when the lens looks along the floor. `cloud`: how much of it the whole cloud takes (the old film gives it a fifth and
  // lights a patch over the stroke, which a low lens of the fight seldom holds in frame). `lifts`: how far it lifts the cap the old film keeps on a lit
  // cloud, so that the cloud can go white with the floor.
  cloud: 1,
  lifts: 1,
  // The low, near, dark layer of cloud while the storm stands: how open and how dark (the old film: 0.5 to 0.72, and 0.85). A narrower step gives it
  // a hard edge. It is taken back between the places of `leaves`, so that the scene's last frame holds the old film's own cloud.
  scud: { open: [0.44, 0.54], dark: 1 },
  leaves: [on('54.1'), on('54.2')],
  // The cloud of the storm before the night: the colour the old film's day cloud is turned to (the old film: 0.86, 0.86, 0.87, as pale as the sky
  // between the clouds, so that at the dusk of the fight cloud and sky were one grey), how open the cloud is (the old film at that dusk: 0.39 to 0.71;
  // a narrower step gives its undersides an edge), and the share kept of the warm light the old film lays under the cloud at the horizon, which read
  // as an evening. All three stand in full at the least dusk, are taken back as the dusk deepens, and are gone for good once the night has come
  // between the places of `night`.
  slate: [0.1, 0.11, 0.15],
  edge: [0.42, 0.52],
  warm: 0.35,
  night: [on('43.1'), on('44.1')],
  // The ring in the cloud over his power-up: the places it opens between and closes between. It is shut on the first frame of the bar after
  // his power-up, 25.1 as written here.
  ring: { opens: [on('24.1'), on('24.2')], closes: [on('24.3'), on('25.1')] },
  wake: [275, 517],
  machine: [1200, 540]
} as const

// storm: how far the storm has come, 0 to 1. dark: the dusk, 0 day to 1 night; the room reads it for its own light. flash: the white of a stroke now, 0 to 1.
// ring: how far the ring over his power-up is open. stroke: which white it is (-1: none), and x, y: the place of the page it stands over.
// heavy: how far the cloud is the storm's own slate, 0 to 1. hard: how far the low dark cloud has its hard edge, 0 to 1.
export interface SkyState { storm: number; dark: number; flash: number; ring: number; seconds: number; stroke: number; x: number; y: number; heavy: number; hard: number }

// The frames since each strike of a white began (negative: not yet), with its share of the white's strength.
const strikes = (n: number, w: (typeof SKY.whites)[number], r: Reader): { f: number; share: number }[] =>
  (w.bolt ?? [0]).map((_, i) => ({ f: r.since(n, r.name(w.at)) - Math.round(i * SKY.strike.again * r.fps), share: w.bolt ? SKY.strike.share[i] ?? 0 : 1 }))

// THE TALE OF A FRAME. Asked with a frame alone it is told for the cut that plays: on a frame of a carried sequence it is the 55-bar cut's tale of the
// frame carried there, every figure of it, and on any other frame the tale by the clock that plays.
export function skyAt(n: number, r?: Reader): SkyState {
  if (!r) { const there = carriedAt(n); return there < 0 ? skyAt(n, OWN) : skyAt(there, OLD) }
  const ramp = (f: number, from: string, until: string): number => r.ramp(f, r.name(from), r.name(until))
  const storm = ramp(n, SKY.comes[0], SKY.comes[1])
  const knots = SKY.dusk.map(([at, v]) => [at, Math.max(v, SKY.least)] as const)
  let dark = knots[0]![1]
  for (let i = 1; i < knots.length; i++) dark += (knots[i]![1] - knots[i - 1]![1]) * ramp(n, knots[i - 1]![0], knots[i]![0])
  dark += (SKY.settles[1] - knots[knots.length - 1]![1]) * ramp(n, knots[knots.length - 1]![0], SKY.settles[0])
  let flash = 0, stroke = -1
  SKY.whites.forEach((w, i) => {
    for (const s of strikes(n, w, r)) {
      const k = s.f < 0 ? 0 : w.strong * s.share * Math.exp(-s.f / r.fps / w.dies)
      if (k > flash) { flash = k; stroke = i }
    }
  })
  if (flash < 0.002) { flash = 0; stroke = -1 }
  const over = stroke < 0 ? SKY.machine : SKY.whites[stroke]!.over
  const ring = shut(n, r) ? 0 : ramp(n, SKY.ring.opens[0], SKY.ring.opens[1]) * (1 - ramp(n, SKY.ring.closes[0], SKY.ring.closes[1]))
  const heavy = storm * Math.min(1, Math.max(0, (1 - dark) / (1 - SKY.least))) * (1 - ramp(n, SKY.night[0], SKY.night[1]))
  const hard = storm * (1 - ramp(n, SKY.leaves[0], SKY.leaves[1]))
  return { storm, dark: storm * dark, flash, ring, seconds: n / r.fps, stroke, x: over[0], y: over[1], heavy, hard }
}

// THE OLD FILM'S FRAME FOR THE BOLT. The old sky draws a stroke of lightning only
// at a frame of the old film. For the frames a bolt of a marked white stands, and for no other, the sky's own posing is given the old film's frame of the
// stroke of his power-up that strike borrows, counted on from the strike's first frame; -1 on every other frame, where the old film's frame is not touched.
export function oldFrameAt(n: number, r: Reader = OWN): number {
  const old = pulses(), stands = Math.round(SKY.strike.stands * r.fps)
  for (const w of SKY.whites) {
    if (!w.bolt) continue
    const all = strikes(n, w, r)
    for (let i = 0; i < all.length; i++) {
      const f = all[i]!.f, at = old[w.bolt[i]!]
      if (f >= 0 && f < stands && at !== undefined) return at + Math.floor(f)
    }
  }
  return -1
}

// THE BOLT'S LIGHT ON THE THINGS BESIDE HIM. On the frames a bolt stands the old sky lights a lamp of its own from the bolt's place and puts it out with
// the bolt: cut off there, the things it had lit went dark in one frame. From the frame after, the same lamp is kept alight from the same place and dies
// as the white on the floor dies. `k`: on the frames a bolt stands, the strike's share; after them, that share fallen away since the bolt's last frame.
// `of`: the old film's frame of the bolt's last frame so far, from which its place and the lamp's strength there are read; -1 with no light left.
export function lampAt(n: number, r: Reader = OWN): { k: number; of: number } {
  const old = pulses(), stands = Math.round(SKY.strike.stands * r.fps)
  let k = 0, of = -1
  for (const w of SKY.whites) {
    if (!w.bolt) continue
    strikes(n, w, r).forEach((s, i) => {
      const at = old[w.bolt![i]!]
      if (s.f < 0 || at === undefined) return
      k = s.f < stands ? s.share : s.share * Math.exp(-(s.f - stands + 1) / r.fps / w.dies)
      of = at + Math.min(Math.floor(s.f), stands - 1)
    })
  }
  return k < 0.004 ? { k: 0, of: -1 } : { k, of }
}

// The room's stroke light as it stands. The old room keeps that figure to itself and gives no reader of it, so it is read back out of the room's own
// factor, which holds it wherever the old film has dusk: at a frame the bolt borrows it always has. 0 where the old film has none, and the factor then
// holds no stroke either.
export function roomStrokeNow(): number {
  const dusk = ROOM.dark * roomLightNow()
  if (!(dusk > 0) || !(ROOM.strike > 0)) return 0
  const square = (1 - (1 - roomDimNow()) / dusk) / ROOM.strike
  return square > 1e-12 ? Math.min(1, Math.sqrt(square)) : 0
}

// How low the lens of a frame looks, 0 (straight down on the page) to 1 (along the floor), reckoned as the room reckons it (kit/room.ts, roomLow), so that
// what the sky stands upright stands as the room's things do. Where the camera's cell gives no lens the scene's standing lens looks straight down.
const LENSES = import.meta.glob<Cell>(['../s*/lens.ts', '../n*/lens.ts'], { eager: true })
// The lens of a sequence: by the scene's own list of folders, and for a sequence that list does not hold, the folder that begins with its id.
const lensOf = (seq: string): Cell | undefined => {
  const folder = (FOLDERS as Record<string, string | undefined>)[seq]
  if (folder) return LENSES[`../${folder}/lens.ts`]
  const key = Object.keys(LENSES).find((k) => k.startsWith(`../${seq}-`))
  return key === undefined ? undefined : LENSES[key]
}
export function skyLow(a: At): number {
  const pose = lensOf(a.seq)?.lens?.(a) ?? null
  if (!pose) return 0
  const dx = pose.eye[0] - pose.target[0], dy = pose.eye[1] - pose.target[1], dz = pose.eye[2] - pose.target[2]
  const tilt = Math.acos(Math.min(1, Math.max(0, dz / Math.max(1e-6, Math.hypot(dx, dy, dz))))) * 180 / Math.PI
  const u = Math.min(1, Math.max(0, (tilt - 8) / 32))
  return u * u * (3 - 2 * u)
}

export const PART = 'fight-sky'

export const skyShape = (a: At): Shape => {
  const there = carriedFrame(a), n = there < 0 ? a.n : there, r = there < 0 ? OWN : OLD
  const s = skyAt(n, r), lamp = lampAt(n, r), seconds = driftAt(a) ?? s.seconds
  return { id: PART, part: PART, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v: [s.storm, s.dark, s.flash, s.ring, seconds, skyLow(a), s.stroke, s.x, s.y, oldFrameAt(n, r), s.heavy, s.hard, lamp.k, lamp.of] }
}

const viewOf = (form: number, lost: number, seconds: number): BossView => {
  const gun = { aim: 0, tell: 0, firedAt: null }
  const corners = ARENA.corners.map((c, i) => ({ id: i as 0 | 1 | 2 | 3, x: c.x, y: c.y, aim: 0, tell: 0, firedAt: null })) as BossView['corners']
  return {
    time: seconds,
    phase: 'fight',
    boss: {
      x: SKY.machine[0], y: SKY.machine[1], vx: 0, vy: 0, heading: Math.PI / 2, walked: 0, form, turret: 1, locked: true, health: HEALTH * (1 - lost), stage: 0,
      shield: { glancedAt: null, half: 0.6 }, guns: [gun, { ...gun }], big: null, weak: null, healedAt: null, hitAt: null, beaten: 0
    },
    bullets: [], darts: [], hits: [], corners, arrow: { x: SKY.wake[0], y: SKY.wake[1], flat: 0, flatAt: null }, breaks: [], finish: null, scorch: null, last: null
  }
}

// The old sky takes its storm from the machine's form and health: the view that gives the storm asked for.
export function viewFor(storm: number, seconds: number): BossView {
  const find = (of: (k: number) => BossView): BossView => {
    let a = 0, b = 1
    for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (stormOf(of(m)).amount < storm) a = m; else b = m }
    return of((a + b) / 2)
  }
  if (storm <= 0) return viewOf(0, 0, seconds)
  return storm < stormOf(viewOf(1, 0, seconds)).amount ? find((k) => viewOf(k, 0, seconds)) : find((k) => viewOf(1, k, seconds))
}

const made = new WeakMap<THREE.Object3D, Beyond>()
const GOLD = new THREE.Color(...BEYOND.pool.colour), COLD = new THREE.Color(...ROOM.rim.colour)
type Lamp = { k: number; x: number; y: number; ax: number; ay: number }
type Tall = { by: number; x: number; y: number }
const smooth = (v: number): number => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t) }
type Uniforms = Record<string, { value: any }>

// The broken ground beyond the floor takes the old film's dusk on a frame with a bolt and the day's light on every other frame of the fight, and its
// figures are in no stuff a hand from outside reaches: the old sky hands them over only when that stuff is first drawn. The hand-over is asked for once,
// as the sky is made, into an empty holder: nothing is drawn by it and nothing of the stuff is changed.
const grounds = new WeakMap<THREE.Object3D, Uniforms>()
export function groundOf(o: THREE.Object3D): Uniforms | null {
  let found: Uniforms | null = null
  o.traverse((m) => {
    const mat = (m as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
    if (found || !mat || Array.isArray(mat) || mat.customProgramCacheKey() !== 'beyond-plates') return
    const asked = { uniforms: {} as Uniforms, vertexShader: '', fragmentShader: '' }
    mat.onBeforeCompile(asked as never, null as never)
    found = asked.uniforms
  })
  return found
}

// With the old film's clocks unset the old sky poses itself as by day with no stroke: what the frame asks is written into its stuffs after its own posing,
// each as the old posing writes it from the old film's frame.
// On a frame the old sky has drawn a bolt of its own (`drawn`), the bolt's own place, cell and light stand and the white is laid on top of them; the lamp of
// the old power-up, which the old posing lights at such a frame, is put out again, and so are that power-up's wheel on the floor, its hush in the cloud,
// its pulse of gold and its embers: the bolt alone is borrowed, and a frame with it differs from the frame after it by the bolt and nothing else.
// The bolt's own cold lamp is weighed by the strike's share (`glow`) while the bolt stands, and after it is lit from the same place as `lamp` gives it.
// The broken ground beyond the floor is given back the day's light it has on every other frame of the fight.
// The bolt is drawn larger about its foot by `tall`, and stands at its own size on every other frame.
function write(o: THREE.Object3D, dark: number, flash: number, ring: number, low: number, stroke: number, x: number, y: number, storm: number, drawn: boolean, heavy: number, hard: number, glow: number, lamp: Lamp | null, tall: Tall | null): void {
  const lowLens = low > BEYOND.bolt.low
  const seen = 1 - smooth(Math.min(1, Math.max(0, low)) * 4)
  const po = BEYOND.pool, ground = drawn ? grounds.get(o) : undefined
  if (ground?.uHazeK && ground.uLitK && ground.uFoot) { ground.uHazeK.value = 0; ground.uLitK.value = 0; ground.uFoot.value.z = 0 }
  o.traverse((m) => {
    const lit = m as THREE.DirectionalLight
    if (drawn && lit.isDirectionalLight && lit.color.equals(GOLD)) { lit.visible = false; return }
    if (lit.isDirectionalLight && lit.color.equals(COLD)) {
      if (drawn) { if (lit.visible) lit.intensity *= glow }
      else if (lamp) {
        const far = Math.hypot(lamp.x - lamp.ax, lamp.y - lamp.ay) || 1, high = BEYOND.bolt.near.high
        lit.visible = true
        lit.intensity = lamp.k * BEYOND.bolt.near.rim
        o.worldToLocal(lit.target.position.set(0, 0, 0))
        o.worldToLocal(lit.position.set(((lamp.x - lamp.ax) / far) * Math.cos(high), ((lamp.ay - lamp.y) / far) * Math.cos(high), Math.sin(high)).multiplyScalar(1000))
      }
      return
    }
    const mat = (m as THREE.Mesh).material as THREE.ShaderMaterial | THREE.ShaderMaterial[] | undefined
    const u = mat && !Array.isArray(mat) ? (mat.uniforms as Uniforms | undefined) : undefined
    if (!u) return
    if (u.uHard && u.uSharp) {
      const by = tall?.by ?? 1
      m.scale.setScalar(by)
      m.position.set(tall ? tall.x * (1 - by) : 0, tall ? tall.y * (1 - by) : 0, 0)
      return
    }
    if (u.uClose && u.uSeen) {
      if (u.uShaft) m.visible = seen > 0.004 && (dark > 0.004 || flash > 0)
      u.uClose.value = dark
      u.uSeen.value = seen
      if (u.uFlash) u.uFlash.value = drawn ? Math.max(u.uFlash.value, flash * dark) : flash * dark
      if (u.uFrom && !drawn) u.uFrom.value.set((x - PAGE.w / 2) / (PAGE.w / 2), (PAGE.h / 2 - y) / (PAGE.h / 2))
      if (u.uWheel && drawn) u.uWheel.value.w = 0
      return
    }
    if (u.uBoltAt && u.uTurn) {
      u.uDusk.value = dark
      const wide = flash * (lowLens ? SKY.cloud : 1), patch = lowLens && !SKY.whites[stroke]?.bolt ? BEYOND.deck.patch[1] * flash : 0
      if (drawn) {
        u.uFlash.value = Math.max(u.uFlash.value, wide)
        u.uBoltAt.value.w = Math.max(u.uBoltAt.value.w, patch)
      } else {
        u.uFlash.value = wide
        u.uBoltAt.value.set(x - PAGE.w / 2, PAGE.h / 2 - y, BEYOND.deck.patch[0], patch)
      }
      if (drawn) {
        if (u.uHush) u.uHush.value.x = 0
        if (u.uGold) u.uGold.value.set(...po.gold)
      }
      const cell = SKY.whites[stroke]?.cell
      if (u.uCell && cell) u.uCell.value.set(cell[0], cell[1], BEYOND.depth.cell.size)
      if (u.uFlared) u.uFlared.value = Math.max(u.uFlared.value, lowLens ? Math.min(1, flash * SKY.lifts) : 0)
      const day = BEYOND.day, deck = BEYOND.deck, scud = BEYOND.depth.scud, k = heavy
      if (u.uDayCloud) u.uDayCloud.value.set(day.cloud[0] + (SKY.slate[0] - day.cloud[0]) * k, day.cloud[1] + (SKY.slate[1] - day.cloud[1]) * k, day.cloud[2] + (SKY.slate[2] - day.cloud[2]) * k)
      if (u.uOpen && u.uDayOpen) {
        const dusk = Math.max(dark, 1e-6), at = (i: 0 | 1): number => day.open[i] + (deck.open[i] - day.open[i]) * dusk
        const want = (i: 0 | 1): number => at(i) + (SKY.edge[i] - at(i)) * k
        u.uOpen.value.set(day.open[0] + (want(0) - day.open[0]) / dusk, day.open[1] + (want(1) - day.open[1]) / dusk)
      }
      if (u.uUnder) u.uUnder.value.set(deck.under[0], deck.under[1], deck.under[2]).multiplyScalar(1 + (SKY.warm - 1) * k)
      if (u.uScud && u.uScudDark) {
        u.uScud.value.z = scud.open[0] + (SKY.scud.open[0] - scud.open[0]) * hard
        u.uScud.value.w = scud.open[1] + (SKY.scud.open[1] - scud.open[1]) * hard
        u.uScudDark.value = scud.dark + (SKY.scud.dark - scud.dark) * hard
      }
      u.uTurn.value.x = po.turn * ring
      u.uTurn.value.z = po.open[0] + (po.open[1] - po.open[0]) * smooth(ring)
      u.uTurn.value.w = ring
      if (u.uSeenAt) u.uSeenAt.value = ring > 0 && lowLens ? po.seen : 0
      if (u.uDeep) u.uDeep.value = lowLens ? po.deep * ring : 0
      return
    }
    if (u.uDusk) u.uDusk.value = dark
    if (u.uGlow && u.uFar && u.uK && !u.uDusk) u.uK.value = 0.3 + 0.7 * dark
    if (u.uLitK) u.uLitK.value = dark * BEYOND.skirt.cold
    if (u.uAmount && u.uDim) { u.uDim.value = 1 - 0.6 * dark; if (drawn) u.uAmount.value = storm * 0.35 }
    else if (u.uAmount) u.uAmount.value = storm * (0.35 + 0.65 * dark)
  })
}

export const parts: Record<string, PartMaker> = {
  [PART]: {
    key: () => PART,
    make: () => { const b = makeBeyond(config.seed), ground = groundOf(b.object); made.set(b.object, b); if (ground) grounds.set(b.object, ground); return b.object },
    pose: (o, s) => {
      const [storm = 0, dark = 0, flash = 0, ring = 0, seconds = 0, low = 0, stroke = -1, x = SKY.machine[0], y = SKY.machine[1], old = -1, heavy = 0, hard = 0, glow = 0, of = -1] = s.v ?? []
      const sky = made.get(o), view = viewFor(storm, seconds)
      if (old < 0) sky?.pose(view, low)
      else {
        const was = filmFrameNow()
        setFilmFrame(old)
        const lit = roomStrokeNow()
        try { sky?.pose(view, low) } finally { setFilmFrame(was); setRoomStroke(lit) }
      }
      const last = old < 0 && of >= 0 && glow > 0 && low > BEYOND.bolt.low ? boltOf(of, view) : null
      const lean = last && ARENA.pillar.high > 0 ? last.z * (1 - Math.min(1, Math.max(0, low))) : 0
      const lamp = last && last.n >= BEYOND.bolt.at.length && last.k > 0 ? { k: glow * last.k, x: last.x + ARENA.leanX * lean, y: last.y - ARENA.lean * lean, ax: view.arrow.x, ay: view.arrow.y } : null
      const struck = old >= 0 ? boltOf(old, view) : null
      const tall = struck && struck.live && struck.high > 0 && low > BEYOND.bolt.low ? { by: Math.max(1, SKY.strike.from / struck.high), x: struck.x - PAGE.w / 2, y: PAGE.h / 2 - struck.y } : null
      write(o, dark, flash, ring, low, stroke, x, y, storm, old >= 0, heavy, hard, glow, lamp, tall)
    },
    drop: (o) => { made.get(o)?.dispose(); made.delete(o) }
  }
}
