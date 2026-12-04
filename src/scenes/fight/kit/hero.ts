import * as THREE from 'three'
import { POWER_BURST } from '../../../cursor/act/aura'
import { OWN } from '../../../cursor/act/pain'
import { HERO, plainPose } from '../../../cursor/fight/plain'
import { PLACES } from '../../../cursor/fight/places'
import { makeStand, type Stand } from '../../../cursor/stand/figure'
import { palmsAt, toPage, type StandPose } from '../../../cursor/stand/rig'
import { powerFoot } from '../../../boss/finish/acting'
import { makeCrater, type Crater } from '../../../boss/finish/crater'
import { room as lamp } from '../../../post/look'
import type { PartMaker } from '../../../real/types'
import type { DrawList, Shape } from '../../../stage/types'
import { LIGHT, makeGlow, makePower, powerAt, type Glow, type Power } from './hero-light'

export interface HeroLook {
  limbs?: number
  fist?: 0 | 1
  edge?: number
  wear?: number
  rim?: number
  own?: number
  ownShare?: number
  lamp?: number
  leftArmLow?: boolean
  spent?: boolean
  shade?: number
  fall?: [number, number] | null
}

const MID = 10
const LOW = { hand: [-21, -13, 4] as const, grip: 0.1 }
const SPENT = { stretch: 0.96, tremble: 0.25 }

export function heroPosed(pose: StandPose, state: HeroLook = {}): StandPose {
  const limbs = state.limbs ?? 1
  const p: StandPose = { ...pose, scale: pose.scale ?? HERO.scale, arms: pose.arms * limbs, legs: pose.legs * limbs, fist: state.fist ?? 0, edge: state.edge ?? (limbs > 0 ? 1 : 0), wear: state.wear ?? 0 }
  if (state.own !== undefined) p.own = state.own
  if (state.ownShare !== undefined && state.ownShare < 1) p.ownFace = state.ownShare
  if (state.leftArmLow) {
    p.hands = [[p.hip[0] + LOW.hand[0], p.hip[1] + LOW.hand[1], LOW.hand[2]], p.hands[1]]
    p.grip = [LOW.grip, p.grip[1]]
  }
  if (state.spent) {
    p.stretch = p.stretch * SPENT.stretch
    p.tremble = Math.max(p.tremble, SPENT.tremble)
  }
  return p
}

export function heroPalms(pose: StandPose, state: HeroLook = {}): { x: number; y: number; z: number } {
  const p = heroPosed(pose, state)
  const joined = palmsAt(p)
  if (joined) return { x: joined.x, y: joined.y, z: joined.z }
  const [a, b] = p.hands
  return toPage(p, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
}

export const heroPlain = (x: number, y: number, high: number, point: number, up: number): StandPose => plainPose({ b: 0, x, y, h: high, point, up })

interface Given { pose: StandPose; look: HeroLook }
const GIVEN = new WeakMap<number[], Given>()
const whole = (id: string, part: string, v: number[]): Shape => ({ id, part, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v })

export function heroShape(pose: StandPose, state: HeroLook, out: DrawList): void {
  const p = heroPosed(pose, state)
  const v = [p.x, p.y, p.ground]
  GIVEN.set(v, { pose: p, look: state })
  const rim = state.rim ?? Math.min(1, Math.max(0, p.legs))
  if (rim > 0.004) {
    const mid = toPage(p, p.hip[0], p.hip[1] + MID, 0)
    out.push(whole('fight-hero-glow', 'fight-hero-glow', [mid.x, mid.y, mid.z, p.floor ?? 0, rim]))
  }
  out.push(whole('fight-hero', 'fight-hero', v))
}

export function heroCrater(since: number, out: DrawList): void {
  if (powerAt(since)) out.push(whole('fight-hero-power', 'fight-hero-power', [since]))
  if (since < 0) return
  out.push(whole('fight-hero-crater', 'fight-hero-crater', [since]))
}

const FROM = new THREE.Vector3()

const hero: PartMaker = {
  key: (s) => (s.kind === 'anchor' ? 'fight-hero' : ''),
  make() {
    const stand = makeStand()
    stand.object.userData.stand = stand
    return stand.object
  },
  pose(o, s, ctx) {
    const given = s.v ? GIVEN.get(s.v) : undefined
    o.visible = given !== undefined
    if (!given) return
    const stand = o.userData.stand as Stand
    const p = given.pose
    stand.apply(p.own === undefined ? { ...p, own: OWN * (1 - lamp.light) } : p, ctx.time, (given.look.shade ?? 1) * (1 - Math.min(1, Math.max(0, (p.ground - (p.floor ?? 0)) / LIGHT.shade))), given.look.fall)
    const rim = (given.look.rim ?? Math.min(1, Math.max(0, p.legs))) * Math.min(1, LIGHT.rim.dark * (1 - lamp.light))
    stand.rim(0, LIGHT.rim.k * rim, FROM.set(p.x - 960, 540 - p.y, p.ground + LIGHT.rim.high))
    const lit = given.look.lamp ?? 0
    const big = p.scale ?? 1
    if (lit > 0.004) ctx.light({ x: p.x, y: p.y + LIGHT.face.y * big, z: p.ground + LIGHT.face.z * big, colour: [...LIGHT.face.colour], power: LIGHT.face.power * lit, reach: LIGHT.face.reach })
  },
  drop(o) {
    ;(o.userData.stand as Stand | undefined)?.dispose()
  }
}

const crater: PartMaker = {
  key: (s) => (s.kind === 'anchor' ? 'fight-hero-crater' : ''),
  make() {
    const made = makeCrater()
    const foot = powerFoot()
    const group = new THREE.Group()
    group.position.set(PLACES.waking[0] - foot.x, foot.y - PLACES.waking[1], 0)
    group.add(made.object)
    group.userData.crater = made
    return group
  },
  pose(o, s) {
    ;(o.userData.crater as Crater).pose(s.v && s.v.length ? POWER_BURST + s.v[0]! : null)
  },
  drop(o) {
    ;(o.userData.crater as Crater | undefined)?.dispose()
  }
}

const glow: PartMaker = {
  key: (s) => (s.kind === 'anchor' ? 'fight-hero-glow' : ''),
  make() {
    const made = makeGlow()
    made.object.userData.glow = made
    return made.object
  },
  pose(o, s) {
    const v = s.v ?? []
    ;(o.userData.glow as Glow).apply([v[0] ?? 0, v[1] ?? 0, v[2] ?? 0], v[3] ?? 0, (v[4] ?? 0) * Math.min(1, LIGHT.rim.dark * (1 - lamp.light)))
  },
  drop(o) {
    ;(o.userData.glow as Glow | undefined)?.dispose()
  }
}

const power: PartMaker = {
  key: (s) => (s.kind === 'anchor' ? 'fight-hero-power' : ''),
  make() {
    const made = makePower()
    made.object.userData.power = made
    return made.object
  },
  pose(o, s) {
    ;(o.userData.power as Power).apply(PLACES.waking, 0, s.v?.[0] ?? 0)
  },
  drop(o) {
    ;(o.userData.power as Power | undefined)?.dispose()
  }
}

export const parts: Record<string, PartMaker> = { 'fight-hero': hero, 'fight-hero-crater': crater, 'fight-hero-glow': glow, 'fight-hero-power': power }
