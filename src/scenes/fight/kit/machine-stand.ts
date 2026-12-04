import type * as THREE from 'three'
import type { BossLook } from '../../../boss/look1'
import { CUE, filmFrameNow, setFilmFrame } from '../../../boss/film/cues'
import { RISEN } from '../../../boss/look1/pose'
import type { BossView, ViewGun } from '../../../boss/view'
import type { Emitter } from '../../../real/types'
import type { DrawList } from '../../../stage/types'
import type { At, Spot } from '../contract'
import type { MachineStates, StatesOf } from './machine-states'

export interface Stand {
  x: number
  y: number
  heading: number
  form: number
  turret: number
  rise: number
  stage: 0 | 1 | 2
  him: { x: number; y: number }
  time: number
  old?: number
}

export const BORROWED = { low: CUE.FORMED - RISEN.from, calm: CUE.FORMED - 1 } as const
export const borrowedFrame = (rise: number): number => BORROWED.low + (BORROWED.calm - BORROWED.low) * Math.min(1, Math.max(0, rise))

const CORNERS = [[84, 176], [1836, 176], [84, 996], [1836, 996]] as const

export function viewOf(s: Stand): BossView {
  const gun = (): ViewGun => ({ aim: s.heading, tell: 0, firedAt: null })
  return {
    time: s.time,
    phase: s.form < 1 ? 'form' : s.turret < 1 && s.turret > 0 ? 'turret' : 'fight',
    boss: { x: s.x, y: s.y, vx: 0, vy: 0, heading: s.heading, walked: 0, form: s.form, turret: s.turret, locked: s.turret >= 1, lockedAt: s.turret >= 1 ? 0 : null, health: 1, stage: s.stage, shield: { glancedAt: null, half: 0.5 }, guns: [gun(), gun()], big: null, weak: null, healedAt: null, hitAt: null, beaten: 0 },
    bullets: [], darts: [], hits: [],
    corners: [0, 1, 2, 3].map((id) => ({ id: id as 0 | 1 | 2 | 3, x: CORNERS[id]![0], y: CORNERS[id]![1], aim: 0, tell: 0, firedAt: null })) as BossView['corners'],
    arrow: { x: s.him.x, y: s.him.y, flat: 0, flatAt: null },
    breaks: []
  }
}

export interface Machine { look: BossLook; states: StatesOf; group: THREE.Group }
export type MachinePose = (n: number, m: Machine, light?: (e: Emitter) => void) => void

export const PART = 'fight-machine'
export const machineDraw = (at: At, out: DrawList): void => {
  out.push({ id: PART, part: PART, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v: [at.n] })
}

const SHOCKS = [46.2, 46.25, 46.26, 46.4, 46.45, 46.6, 46.62]
const shock = (o: THREE.Object3D): boolean => (o as THREE.Mesh).frustumCulled === false && SHOCKS.includes(o.renderOrder)

export function stand(m: Machine, at: Stand, s: MachineStates, light?: (e: Emitter) => void): void {
  const was = filmFrameNow()
  const things = m.look.object.children
  for (const o of things) if (o.userData.fightHid === true) { o.visible = true; o.userData.fightHid = false }
  try {
    if (at.old !== undefined) { setFilmFrame(borrowedFrame(at.rise)); m.look.pose(viewOf(at), 1 / 60); m.states.turret.keep() }
    setFilmFrame(at.old ?? borrowedFrame(at.rise))
    m.look.pose(viewOf(at), 1 / 60, light)
    if (at.old !== undefined) m.states.turret.put()
    if (at.old !== undefined) things.forEach((o, i) => { if (i > 0 && o.visible && !shock(o)) { o.visible = false; o.userData.fightHid = true } })
    m.states.set(s)
  } finally {
    setFilmFrame(was)
  }
}

export const DECK = { fore: 10, top: 136, slope: 0.129 } as const
export const glassTop = (at: { x: number; y: number; heading: number }, sag = 0, behind = 0): Spot => {
  const d = behind - DECK.fore
  return { x: at.x - Math.cos(at.heading) * d, y: at.y - Math.sin(at.heading) * d, z: DECK.top + DECK.slope * behind - sag }
}
