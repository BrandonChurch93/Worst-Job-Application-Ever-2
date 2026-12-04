import * as THREE from 'three'
import { LAND, makeTube, TONGUE, TUBE, type Tube } from '../../../boss/finish/tube'
import type { PartMaker, RealContext } from '../../../real/types'
import type { Shape } from '../../../stage/types'

// THE FIGHT SCENE, the kit of the beams layer (the finish helper's file). FIRST PASS, BLOCKING: every new thing stands as the nearest thing that exists.
//   his beam            the old finishing beam's tube (src/boss/finish/tube.ts), called and not changed
//   the machine's beam  a second tube of the same kind, from the bores to the ball: one tube for its three beams, no braid (STAND-IN)
//   the ball            a plain white ball (STAND-IN; a ball reads as a disc from every lens)
//   the dome            a plain pale ball that grows and thins (STAND-IN)
//   the white           a plain white ball that grows from the core (STAND-IN)
//   the light between his hands   a plain small ball in his beam's blue-white (STAND-IN). The old orb of his hands (src/cursor/stand/orb.ts) is the
//                                 nearer thing, but the old test of the legs rule (tests/b-finish.test.ts) lets no file outside the finish take that
//                                 folder in, and the lead keeps that test as it is (2:20 AM MT, December 4).
// A cell gives the whole state of a frame as plain numbers (BeamsState); the maker keeps no memory from frame to frame: it sets every value on every pose.
// Places are page px on the 1920 by 1080 page (x right, y down) and px over the floor, as the contract's Spot.

export interface Ray { x: number; y: number; z: number; toX: number; toY: number; power: number; open: number }
export interface Ball { x: number; y: number; z: number; r: number; alpha: number }
export interface Spark { x: number; y: number; z: number; r: number; k: number }
export interface BeamsState {
  // His beam, from his palms to the place it ends on; null: no beam.
  his: Ray | null
  // The machine's beam, from its bores to the place it ends on.
  its: Ray | null
  ball: Ball | null
  dome: Ball | null
  white: Ball | null
  // The light between his hands before he fires.
  spark: Spark | null
}

export const PART = 'fight-beams'
// His size for the tube: the old figure's own size is 1 here; the hero's kit may say otherwise later (PICKED for the first pass).
export const BIG = 1
const COLD: [number, number, number] = [0.72, 0.86, 1]
const WHITE: [number, number, number] = [1, 1, 1]

const ray = (r: Ray | null): number[] => (r ? [1, r.x, r.y, r.z, r.toX, r.toY, r.power, r.open] : [0, 0, 0, 0, 0, 0, 0, 0])
const ball = (b: Ball | null): number[] => (b ? [1, b.x, b.y, b.z, b.r, b.alpha] : [0, 0, 0, 0, 0, 0])
const RAY = 8, BALL = 6
const HIS = 0, ITS = HIS + RAY, MID = ITS + RAY, DOME = MID + BALL, WHITE_AT = DOME + BALL, SPARK = WHITE_AT + BALL, LENGTH = SPARK + 6

/** The one shape of the beams layer for a frame: an anchor that carries the state as numbers. A cell pushes it on the draw list. */
export function shapeOf(state: BeamsState): Shape {
  const s = state.spark
  const v = [...ray(state.his), ...ray(state.its), ...ball(state.ball), ...ball(state.dome), ...ball(state.white), ...(s ? [1, s.x, s.y, s.z, s.r, s.k] : [0, 0, 0, 0, 0, 0])]
  return { id: PART, part: PART, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v }
}

// The age of a tube whose head's front lies `far` px from the hands with nothing to meet: the old headAt, turned round.
function ageOf(far: number): number {
  const [first, share, gather] = TUBE.travel
  const out = LAND * first
  if (far <= 0) return 0
  if (far < TUBE.reach * share) return out * (1 - Math.sqrt(1 - far / (TUBE.reach * share)))
  if (far < TUBE.reach) return out + (LAND - out) * ((far / TUBE.reach - share) / (1 - share)) ** (1 / gather)
  return LAND + (far - TUBE.reach) / TUBE.speed
}

interface Made { his: Tube; its: Tube; ball: THREE.Mesh; dome: THREE.Mesh; white: THREE.Mesh; spark: THREE.Mesh; round: THREE.SphereGeometry }

const plain = (order: number, depth: boolean, tint: readonly [number, number, number] = WHITE): THREE.Mesh => {
  const m = new THREE.Mesh(undefined, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6 * tint[0], 1.6 * tint[1], 1.6 * tint[2]), transparent: true, opacity: 1, depthWrite: false, depthTest: depth, side: THREE.DoubleSide, toneMapped: false, fog: false }))
  m.frustumCulled = false
  m.castShadow = false
  m.receiveShadow = false
  m.renderOrder = order
  m.userData.order = order
  m.visible = false
  return m
}

function poseTube(tube: Tube, v: readonly number[], i: number, time: number): void {
  if (!v[i]) { tube.pose(null, time, BIG, null); return }
  const x = v[i + 1]!, y = v[i + 2]!, z = v[i + 3]!, dx = v[i + 4]! - x, dy = v[i + 5]! - y
  const power = v[i + 6]!, open = v[i + 7]!
  const r = TUBE.radius * BIG * (0.35 + 0.65 * power) * (0.25 + 0.75 * open)
  // The tube's head is drawn a little past its front (TUBE.lead radii): the front is set back by that much, so the head ends on the place.
  const far = Math.max(1, Math.hypot(dx, dy) - r * TUBE.lead)
  tube.pose({ x, y, z, aim: Math.atan2(dy, dx), open, power, age: ageOf(far), keep: null }, time, BIG, null)
}

function poseBall(m: THREE.Mesh, v: readonly number[], i: number): void {
  m.visible = !!v[i] && v[i + 4]! > 0.5 && v[i + 5]! > 0.004
  if (!m.visible) return
  m.position.set(v[i + 1]! - 960, 540 - v[i + 2]!, v[i + 3]!)
  m.scale.setScalar(v[i + 4]!)
  ;(m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, v[i + 5]!)
}

export const parts: Record<string, PartMaker> = {
  [PART]: {
    key: (s: Shape): string | null => (s.kind === 'anchor' ? PART : ''),
    make(): THREE.Object3D {
      const object = new THREE.Group()
      const round = new THREE.SphereGeometry(1, 40, 24)
      const made: Made = { his: makeTube(), its: makeTube(), ball: plain(TONGUE.over + 6, true), dome: plain(TONGUE.over + 5, true), white: plain(TONGUE.over + 8, false), spark: plain(TONGUE.over + 7, true, COLD), round }
      for (const m of [made.dome, made.ball, made.spark, made.white]) { m.geometry = round; object.add(m) }
      ;[made.its, made.his].forEach((tube, t) => tube.meshes.forEach((m, i) => {
        m.frustumCulled = false
        m.castShadow = false
        m.receiveShadow = false
        m.renderOrder = TONGUE.over + t * 2.5 + i * 0.5
        m.userData.order = m.renderOrder
        m.visible = false
        object.add(m)
      }))
      object.userData.made = made
      return object
    },
    pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
      const made = o.userData.made as Made
      const v = s.v ?? []
      if (v.length < LENGTH) { o.visible = false; return }
      o.visible = true
      poseTube(made.his, v, HIS, ctx.time)
      poseTube(made.its, v, ITS, ctx.time)
      poseBall(made.ball, v, MID)
      poseBall(made.dome, v, DOME)
      poseBall(made.white, v, WHITE_AT)
      poseBall(made.spark, v, SPARK)
      // The light of the layer: the beams and the ball are the light of the finish. Four lamps at most.
      if (v[MID] && v[MID + 5]! > 0.004) ctx.light({ x: v[MID + 1]!, y: v[MID + 2]!, z: v[MID + 3]! + 6, colour: WHITE, power: 2.2 * Math.min(1, v[MID + 5]!), reach: 900 })
      if (v[HIS]) ctx.light({ x: v[HIS + 1]! + (v[HIS + 4]! - v[HIS + 1]!) * 0.12, y: v[HIS + 2]! + (v[HIS + 5]! - v[HIS + 2]!) * 0.12, z: v[HIS + 3]! + 6, colour: COLD, power: 1.1 * v[HIS + 6]!, reach: 620 })
      if (v[ITS]) ctx.light({ x: v[ITS + 1]! + (v[ITS + 4]! - v[ITS + 1]!) * 0.12, y: v[ITS + 2]! + (v[ITS + 5]! - v[ITS + 2]!) * 0.12, z: v[ITS + 3]! + 6, colour: WHITE, power: 1.1 * v[ITS + 6]!, reach: 620 })
      if (v[WHITE_AT] && v[WHITE_AT + 5]! > 0.004) ctx.light({ x: v[WHITE_AT + 1]!, y: v[WHITE_AT + 2]!, z: v[WHITE_AT + 3]! + 6, colour: WHITE, power: 3 * Math.min(1, v[WHITE_AT + 5]!), reach: 1600 })
      if (v[SPARK] && !v[HIS]) ctx.light({ x: v[SPARK + 1]!, y: v[SPARK + 2]!, z: v[SPARK + 3]! + 6, colour: COLD, power: 0.9 * v[SPARK + 5]!, reach: 320 })
    },
    drop(o: THREE.Object3D): void {
      const made = o.userData.made as Made | undefined
      if (!made) return
      made.his.dispose()
      made.its.dispose()
      made.round.dispose()
      for (const m of [made.ball, made.dome, made.white, made.spark]) (m.material as THREE.Material).dispose()
    }
  }
}
