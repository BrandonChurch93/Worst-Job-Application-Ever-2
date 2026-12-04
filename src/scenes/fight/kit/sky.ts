import * as THREE from 'three'
import { BEYOND, makeBeyond, pulses, stormOf, type Beyond } from '../../../arena/beyond'
import { ARENA, PAGE } from '../../../arena/layout'
import { ROOM, roomDimNow, roomLight, roomLightNow, setRoomStroke } from '../../../arena/roomlight'
import { CUE, filmFrameNow, setFilmFrame } from '../../../boss/film/cues'
import { HEALTH } from '../../../boss/plan'
import type { BossView } from '../../../boss/view'
import { config } from '../../../config'
import type { PartMaker } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { GRID, ramp, since } from '../clock'
import { FOLDERS, type At, type Cell } from '../contract'

// The sky of the fight, first pass. Every number of this file is the sky helper's own, but the dusk of each part, which is read from the old film's room light.
export const SKY = {
  // The places between which the sky darkens into the storm.
  comes: ['6.1', '6.3'],
  // The dusk by place, 0 day to 1 night, straight between two places: each is the old film's own dusk on one of its cues. From the hush on it is night;
  // on the last beats it settles to the dusk of the first fixed frame, behind the last white.
  dusk: [
    ['6.3', roomLight(CUE.ROUND1)], ['23.3+', roomLight(CUE.POWERUP)], ['24.1', roomLight(CUE.ROUND2)], ['25.1', roomLight(CUE.ROUND2)], ['25.2', roomLight(CUE.ROCKETS)],
    ['35.2', roomLight(CUE.STAGE2)], ['43.1', roomLight(CUE.STAGE2)], ['44.1', 1], ['54.1', 1], ['54.2', roomLight(CUE.WALK)]
  ] as readonly (readonly [string, number])[],
  // A white marked `bolt` is a stroke of lightning beside him, drawn by the old sky as the old film draws the strokes of his power-up (see oldFrameAt).
  // The whites: a place, how strong, the seconds in which it dies away, and the place of the page it strikes over (page pixels). The three of the waking
  // strike over where he wakes (the director's late ruling of 1:29 AM, December 4: "about" 275, 517); the white when the core lights and the last white
  // stand over the machine's place, which is the sky's own reckoning.
  whites: [
    { at: '24.1', strong: 1, dies: 0.14, over: [275, 517], bolt: true }, { at: '24.2', strong: 1, dies: 0.14, over: [275, 517], bolt: true }, { at: '24.2+', strong: 1, dies: 0.14, over: [275, 517], bolt: true },
    { at: '35.2', strong: 0.8, dies: 0.2, over: [1200, 540] }, { at: '54.1', strong: 1, dies: 0.25, over: [1200, 540] }
  ] as readonly { at: string; strong: number; dies: number; over: readonly [number, number]; bolt?: boolean }[],
  // The ring in the cloud over his power-up: the places it opens between and closes between.
  ring: { opens: ['24.1', '24.2'], closes: ['25.1', '25.2'] },
  wake: [275, 517],
  machine: [1200, 540]
} as const

// storm: how far the storm has come, 0 to 1. dark: the dusk, 0 day to 1 night; the room reads it for its own light. flash: the white of a stroke now, 0 to 1.
// ring: how far the ring over his power-up is open. stroke: which white it is (-1: none), and x, y: the place of the page it stands over.
export interface SkyState { storm: number; dark: number; flash: number; ring: number; seconds: number; stroke: number; x: number; y: number }

export function skyAt(n: number): SkyState {
  const storm = ramp(n, SKY.comes[0], SKY.comes[1])
  let dark = SKY.dusk[0]![1]
  for (let i = 1; i < SKY.dusk.length; i++) { const k = ramp(n, SKY.dusk[i - 1]![0], SKY.dusk[i]![0]); dark += (SKY.dusk[i]![1] - SKY.dusk[i - 1]![1]) * k }
  let flash = 0, stroke = -1
  SKY.whites.forEach((w, i) => {
    const f = since(n, w.at)
    const k = f < 0 ? 0 : w.strong * Math.exp(-f / GRID.fps / w.dies)
    if (k > flash) { flash = k; stroke = i }
  })
  if (flash < 0.002) { flash = 0; stroke = -1 }
  const over = stroke < 0 ? SKY.machine : SKY.whites[stroke]!.over
  const ring = ramp(n, SKY.ring.opens[0], SKY.ring.opens[1]) * (1 - ramp(n, SKY.ring.closes[0], SKY.ring.closes[1]))
  return { storm, dark: storm * dark, flash, ring, seconds: n / GRID.fps, stroke, x: over[0], y: over[1] }
}

// THE OLD FILM'S FRAME FOR THE BOLT (the director's ruling of 2:23 AM, December 4, on the contract's rule 4). The old sky draws a stroke of lightning only
// at a frame of the old film. For the frames a marked white's bolt lives, and for no other, the sky's own posing is given the old film's frame of one of
// the strokes of his power-up there, counted on from the white's first frame; -1 on every other frame, where the old film's frame is not touched.
export function oldFrameAt(n: number): number {
  const old = pulses()
  let k = 0
  for (const w of SKY.whites) {
    if (!w.bolt) continue
    const f = since(n, w.at)
    if (f >= 0 && f < BEYOND.bolt.lives && k < old.length) return old[k]! + Math.floor(f)
    k++
  }
  return -1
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
const LENSES = import.meta.glob<Cell>('../s*/lens.ts', { eager: true })
export function skyLow(a: At): number {
  const pose = LENSES[`../${FOLDERS[a.seq]}/lens.ts`]?.lens?.(a) ?? null
  if (!pose) return 0
  const dx = pose.eye[0] - pose.target[0], dy = pose.eye[1] - pose.target[1], dz = pose.eye[2] - pose.target[2]
  const tilt = Math.acos(Math.min(1, Math.max(0, dz / Math.max(1e-6, Math.hypot(dx, dy, dz))))) * 180 / Math.PI
  const u = Math.min(1, Math.max(0, (tilt - 8) / 32))
  return u * u * (3 - 2 * u)
}

export const PART = 'fight-sky'

export const skyShape = (a: At): Shape => {
  const s = skyAt(a.n)
  return { id: PART, part: PART, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v: [s.storm, s.dark, s.flash, s.ring, s.seconds, skyLow(a), s.stroke, s.x, s.y, oldFrameAt(a.n)] }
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
const GOLD = new THREE.Color(...BEYOND.pool.colour)
const smooth = (v: number): number => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t) }
type Uniforms = Record<string, { value: any }>

// With the old film's clocks unset the old sky poses itself as by day with no stroke: what the frame asks is written into its stuffs after its own posing,
// each as the old posing writes it from the old film's frame.
// On a frame the old sky has drawn a bolt of its own (`drawn`), the bolt's own place, cell and light stand and the white is laid on top of them; the lamp of
// the old power-up, which the old posing lights at such a frame, is put out again: the bolt alone is borrowed.
function write(o: THREE.Object3D, dark: number, flash: number, ring: number, low: number, stroke: number, x: number, y: number, storm: number, drawn: boolean): void {
  const lowLens = low > BEYOND.bolt.low
  const seen = 1 - smooth(Math.min(1, Math.max(0, low)) * 4)
  const po = BEYOND.pool
  o.traverse((m) => {
    const lamp = m as THREE.DirectionalLight
    if (drawn && lamp.isDirectionalLight && lamp.color.equals(GOLD)) { lamp.visible = false; return }
    const mat = (m as THREE.Mesh).material as THREE.ShaderMaterial | THREE.ShaderMaterial[] | undefined
    const u = mat && !Array.isArray(mat) ? (mat.uniforms as Uniforms | undefined) : undefined
    if (!u) return
    if (u.uClose && u.uSeen) {
      if (u.uShaft) m.visible = seen > 0.004 && (dark > 0.004 || flash > 0)
      u.uClose.value = dark
      u.uSeen.value = seen
      if (u.uFlash) u.uFlash.value = drawn ? Math.max(u.uFlash.value, flash * dark) : flash * dark
      if (u.uFrom && !drawn) u.uFrom.value.set((x - PAGE.w / 2) / (PAGE.w / 2), (PAGE.h / 2 - y) / (PAGE.h / 2))
      return
    }
    if (u.uBoltAt && u.uTurn) {
      u.uDusk.value = dark
      const wide = flash * (lowLens ? BEYOND.deck.wide : 1), patch = lowLens ? BEYOND.deck.patch[1] * flash : 0
      if (drawn) {
        u.uFlash.value = Math.max(u.uFlash.value, wide)
        u.uBoltAt.value.w = Math.max(u.uBoltAt.value.w, patch)
      } else {
        u.uFlash.value = wide
        u.uBoltAt.value.set(x - PAGE.w / 2, PAGE.h / 2 - y, BEYOND.deck.patch[0], patch)
        if (u.uCell && stroke >= 0) u.uCell.value.set((stroke * 0.37) % 1, (stroke * 0.61) % 1, BEYOND.depth.cell.size)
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
    if (u.uAmount && u.uDim) u.uDim.value = 1 - 0.6 * dark
    else if (u.uAmount) u.uAmount.value = storm * (0.35 + 0.65 * dark)
  })
}

export const parts: Record<string, PartMaker> = {
  [PART]: {
    key: () => PART,
    make: () => { const b = makeBeyond(config.seed); made.set(b.object, b); return b.object },
    pose: (o, s) => {
      const [storm = 0, dark = 0, flash = 0, ring = 0, seconds = 0, low = 0, stroke = -1, x = SKY.machine[0], y = SKY.machine[1], old = -1] = s.v ?? []
      const sky = made.get(o), view = viewFor(storm, seconds)
      if (old < 0) sky?.pose(view, low)
      else {
        const was = filmFrameNow()
        setFilmFrame(old)
        const lit = roomStrokeNow()
        try { sky?.pose(view, low) } finally { setFilmFrame(was); setRoomStroke(lit) }
      }
      write(o, dark, flash, ring, low, stroke, x, y, storm, old >= 0)
    },
    drop: (o) => { made.get(o)?.dispose(); made.delete(o) }
  }
}
