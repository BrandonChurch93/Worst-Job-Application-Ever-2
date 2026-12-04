import * as THREE from 'three'
import { BEYOND, makeBeyond, stormOf, type Beyond } from '../../../arena/beyond'
import { ARENA } from '../../../arena/layout'
import { HEALTH } from '../../../boss/plan'
import type { BossView } from '../../../boss/view'
import { config } from '../../../config'
import type { PartMaker } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { GRID, ramp, since } from '../clock'
import type { At } from '../contract'

// The sky of the fight, first pass. Every number of this file is the sky helper's own.
export const SKY = {
  // The places between which the sky darkens into the storm.
  comes: ['6.1', '6.3'],
  // How dark the storm stands through the rounds, 0 day to 1 night.
  dusk: 0.8,
  // The places between which the room goes dark in the hush; it stays so to the last frame.
  hush: ['43.1', '44.1'],
  // The strokes of lightning at the waking, and the seconds in which one dies away.
  strokes: ['24.1', '24.2', '24.2+'],
  strokeDies: 0.14,
  // The plain white on the deck when the core lights: its place, how strong, the seconds in which it dies away.
  white: { at: '35.2', strong: 0.8, dies: 0.2 },
  // The ring in the cloud over his power-up: the places it opens between and closes between.
  ring: { opens: ['24.1', '24.2'], closes: ['25.1', '25.2'] },
  // Where he wakes, page pixels (the director's late ruling of 1:29 AM, December 4, "about"): the ring opens over it.
  wake: [275, 517],
  // Where the machine's middle is taken to stand for the sky's own reckoning, page pixels.
  machine: [1200, 540]
} as const

export interface SkyState { storm: number; dark: number; flash: number; ring: number; seconds: number }

const fade = (n: number, place: string, dies: number): number => { const f = since(n, place); return f < 0 ? 0 : Math.exp(-f / GRID.fps / dies) }

export function skyAt(n: number): SkyState {
  const storm = ramp(n, SKY.comes[0], SKY.comes[1])
  const hush = ramp(n, SKY.hush[0], SKY.hush[1])
  let flash = SKY.white.strong * fade(n, SKY.white.at, SKY.white.dies)
  for (const p of SKY.strokes) flash = Math.max(flash, fade(n, p, SKY.strokeDies))
  const ring = ramp(n, SKY.ring.opens[0], SKY.ring.opens[1]) * (1 - ramp(n, SKY.ring.closes[0], SKY.ring.closes[1]))
  return { storm, dark: storm * (SKY.dusk + (1 - SKY.dusk) * hush), flash: flash * (1 - hush), ring, seconds: n / GRID.fps }
}

export const PART = 'fight-sky'

export const skyShape = (a: At): Shape => {
  const s = skyAt(a.n)
  return { id: PART, part: PART, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v: [s.storm, s.dark, s.flash, s.ring, s.seconds] }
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

export const parts: Record<string, PartMaker> = {
  [PART]: {
    key: () => PART,
    make: () => { const b = makeBeyond(config.seed); made.set(b.object, b); return b.object },
    pose: (o, s) => {
      const [storm = 0, dark = 0, flash = 0, ring = 0, seconds = 0] = s.v ?? []
      made.get(o)?.pose(viewFor(storm, seconds), 0)
      o.traverse((m) => {
        const mat = (m as THREE.Mesh).material as THREE.ShaderMaterial | THREE.ShaderMaterial[] | undefined
        const u = mat && !Array.isArray(mat) ? mat.uniforms : undefined
        if (!u) return
        if (u.uDusk) u.uDusk.value = dark
        if (u.uFlash) u.uFlash.value = flash
        if (u.uTurn && u.uGold) {
          u.uTurn.value.w = ring
          u.uTurn.value.z = BEYOND.pool.open[1]
        }
      })
    },
    drop: (o) => { made.get(o)?.dispose(); made.delete(o) }
  }
}
