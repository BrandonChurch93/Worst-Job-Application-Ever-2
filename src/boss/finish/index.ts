// The finish: the standing arrow, its acting and what burns round it, as one thing the fight can pose.
// Frame of `object`: the ground's own. x = page x - 960, y = 540 - page y, z = 0 on the page surface, in page px.
import * as THREE from 'three'
import { makeStand } from '../../cursor/stand/figure'
import { calmOf, makeStreak, smearOf, streakOn } from '../../cursor/stand/streak'
import { filmLens } from '../film/shots'
import { config } from '../../config'
import type { StandPose } from '../../cursor/stand/rig'
import { STAND, palmsAt, smooth, span } from '../../cursor/stand/rig'
import { look, room } from '../../post/look'
import type { Emitter, PartMaker, RealContext } from '../../real/types'
import type { Shape } from '../../stage/types'
import { emberOf, finishState, type FinishInput, type FinishState } from './acting'
import { makeFinishFx, type Level } from './fx'
import { headOf } from './tube'
import { CUE, filmFrameNow } from '../film/cues'
import { makeFightFx } from '../fight/fx'
import { fightPoseAt } from '../fight/choreo'
import { makeCrater } from './crater'
import { makeQuake, quakeNow, rimOf } from './quake'

export { finishState, finishEvents, kneelSpot, powerPlan, emberOf, KNEEL, SCALE, GETUP, LEAD, LIEDOWN, POWER, CHARGE, FIRE, LAST } from './acting'
export type { FinishInput, FinishMarks, FinishState, FinishEvent, Fx } from './acting'
export type { Level } from './fx'

const FACE = { y: -17, z: 73, colour: [1, 0.975, 0.945] as [number, number, number], power: 0.8, reach: 160, stood: [0.5, 1] as const, arm: 0.8, out: [0.5, 0.9] as const, lava: [960, 548, 30] as const }
// The shadow the beam throws behind the figure: px of shadow for each px of height, a little down the page, and how much darker than the key's. `rim`: how strong the blue-white rim on the arms is while the beam burns and the eye is behind the figure; `flick`: the share of the rim's light that flickers with the beam; `cage`: the share of the rim the fingers take from the ball in the charge and from the beam's root, from any side.
const STRIKE = { fall: [-2.4, -0.5] as const, dark: 0.4, at: [60, 20, 260] as const, colour: [1, 1, 1] as [number, number, number], power: 3, reach: 520 }
const BELOW = { power: 0.3, edge: 0.9, deep: 60, at: [0, 36, 10] as const, colour: [1, 0.8, 0.4] as [number, number, number], reach: 220 }
const FROM = new THREE.Vector3()
const LIT = new THREE.Vector3()
const BLAST = { fall: 2.6, down: -0.35, dark: 0.5, rim: 0.85, flick: 0.2, cage: 0.6, charge: 0.25 }

export interface Finish {
  object: THREE.Object3D
  // Draws one moment. Returns the state it drew: `up` says the ordinary arrow is to be hidden, `press` how far the button is down.
  pose(input: FinishInput, light?: (e: Emitter) => void): FinishState
  setLevel(level: Level): void
  counts(): { draws: number; triangles: number }
  dispose(): void
}

export function makeFinish(): Finish {
  const object = new THREE.Group()
  object.name = 'finish'
  const stand = makeStand()
  const fx = makeFinishFx()
  const quake = makeQuake()
  const fight = makeFightFx()
  const streak = makeStreak()
  const smears = new Map<number, number>()
  object.add(streak.object)
  object.add(stand.object, fx.object, quake.object, fight.object)
  const crater = makeCrater()
  object.add(crater.object)
  object.visible = false
  return {
    object,
    pose(input: FinishInput, light?: (e: Emitter) => void): FinishState {
      const s = finishState(input)
      object.visible = s.up
      fight.pose(s.up ? filmFrameNow() : null)
      crater.pose(s.up ? filmFrameNow() : null, s.fx.lens?.eye)
      const film = filmFrameNow()
      const inFight = s.up && film !== null && film >= CUE.ROUND2 && film < CUE.ARMS
      const was = (f: number): StandPose | null => { const p = fightPoseAt(f); return p ? { ...p, scale: p.scale ?? s.pose.scale ?? 1, tip: p.tip ?? s.pose.tip ?? 0 } : null }
      const smear = (f: number): number => {
        if (!smears.has(f)) smears.set(f, smearOf(f, was, filmLens, config.film.shutterDegrees / 360))
        return smears.get(f)!
      }
      streak.pose(inFight && streakOn(film) ? (ago) => was(film - ago) : null, inFight ? calmOf(film, smear) : 1)
      if (s.up) {
        const seen = atPalms(s)
        // A flame beside the figure outshines the key: its long shadow thins. The beam throws one of its own, long, away from the hands.
        const beam = seen.beam
        const key = look.key.direction
        const open = beam ? beam.open : 0
        const kx = (-key[0] / key[2]) * STAND.shadow
        const ky = (-key[1] / key[2]) * STAND.shadow
        const strike = s.fx.strike ?? 0
        const fall: [number, number] = beam ? [kx + (-Math.cos(beam.aim) * BLAST.fall - kx) * open, ky + (Math.sin(beam.aim) * BLAST.fall + BLAST.down - ky) * open] : [kx + (STRIKE.fall[0] - kx) * strike, ky + (STRIKE.fall[1] - ky) * strike]
        const lit = Math.max(0.75 * Math.min(1, s.fx.aura) * (1 - open), seen.ball ? 0.5 * Math.min(1, seen.ball.glow) : 0) * (1 - strike) - STRIKE.dark * strike
        stand.apply(s.pose, input.time, (1 - lit) * (1 + BLAST.dark * open), fall)
        const dim = input.room ?? 1
        const lamp = light && dim < 1 ? (e: Parameters<typeof light>[0]): void => light({ ...e, power: e.power * dim }) : light
        fx.pose(seen, s.pose, input.time, lamp)
        quake.pose(input, s, lamp)
        // The white face is tipped away from the key when it stands: a little of the page's own light comes back up onto it.
        const up = filmFrameNow() === null ? Math.min(1, s.pose.rise * 1.5) : smooth(span(s.pose.rise, FACE.stood[0], FACE.stood[1]))
        const big = s.pose.scale ?? 1
        const lens = s.fx.lens
        const dark = Math.min(1, (1 - (input.room ?? 1)) / 0.7)
        const behind = lens ? Math.min(1, Math.max(0, (lens.eye[1] - (540 - s.pose.y)) / 60)) * Math.min(1, lens.low * 2) : 0
        const lying = filmFrameNow() === null ? 0 : FACE.arm * smooth(span(s.pose.arms, FACE.out[0], FACE.out[1])) * (1 - smooth(span(s.pose.rise, FACE.stood[0], FACE.stood[1])))
        const under = lying > 0 ? 0 : BELOW.edge * Math.min(1, s.fx.below ?? 0)
        const root = seen.ball ?? beam
        if (root || lying > 0 || under > 0) object.updateWorldMatrix(true, false)
        const from = root ? object.localToWorld(FROM.set(root.x - 960, 540 - root.y, root.z)) : undefined
        const flick = 1 - BLAST.flick * (0.5 + 0.5 * Math.sin(input.time * 31) * Math.sin(input.time * 7.3))
        stand.rim(Math.max(emberOf(input) * Math.min(1, s.pose.legs), rimOf(quakeNow(input, s))), BLAST.rim * Math.max(Math.max(open, dark * (input.marks?.fire !== undefined && input.time >= input.marks.fire ? 1 : BLAST.charge)) * behind, BLAST.cage * Math.max(open, seen.ball ? Math.min(1, seen.ball.glow) : 0)) * flick, from, Math.max(lying, under), lying > 0 ? object.localToWorld(LIT.set(FACE.lava[0] - 960, 540 - FACE.lava[1], FACE.lava[2])) : under > 0 ? object.localToWorld(LIT.set(s.pose.x - 960, 540 - s.pose.y, s.pose.ground - BELOW.deep)) : undefined)
        stand.back(behind, Math.min(1, (seen.ball ? seen.ball.glow : 0) + open) * (1 - open * (1 - flick)), Math.max(open, dark), from)
        stand.cap(s.fx.sky ? s.fx.sky.low : 0)
        if (lamp && strike > 0) lamp({ x: s.pose.x + STRIKE.at[0], y: s.pose.y + STRIKE.at[1], z: s.pose.ground + STRIKE.at[2], colour: STRIKE.colour, power: STRIKE.power * strike, reach: STRIKE.reach })
        if (lamp && s.fx.below) for (const side of [1, -1]) lamp({ x: s.pose.x + BELOW.at[0] * big, y: s.pose.y + side * BELOW.at[1] * big, z: s.pose.ground + BELOW.at[2] * big, colour: BELOW.colour, power: BELOW.power * s.fx.below, reach: BELOW.reach })
        if (lamp && up > 0.02) lamp({ x: s.pose.x, y: s.pose.y + FACE.y * big, z: s.pose.ground + FACE.z * big, colour: FACE.colour, power: FACE.power * up * room.beam * (1 - 0.8 * open) * (1 - 0.6 * Math.min(1, s.fx.aura)), reach: FACE.reach })
      }
      return s
    },
    setLevel(level: Level): void {
      stand.setLevel(level)
      fx.setLevel(level)
      quake.setLevel(level)
    },
    counts(): { draws: number; triangles: number } {
      if (!object.visible) return { draws: 0, triangles: 0 }
      const a = stand.counts()
      return { draws: a.draws + fx.counts().draws + quake.counts().draws, triangles: a.triangles }
    },
    dispose(): void {
      stand.dispose()
      fx.dispose()
      quake.dispose()
      fight.dispose()
      crater.dispose()
      streak.dispose()
    }
  }
}

// The finish as a part of a page: one anchor shape, posed from what the fight says now.
export function finishPart(inputOf: () => FinishInput | null, level: () => Level = () => null): PartMaker {
  return {
    key: (s: Shape): string | null => (s.kind === 'anchor' ? 'finish' : ''),
    make(): THREE.Object3D {
      const finish = makeFinish()
      finish.object.userData.finish = finish
      return finish.object
    },
    pose(o: THREE.Object3D, _s: Shape, ctx: RealContext): void {
      const finish = o.userData.finish as Finish
      const input = inputOf()
      if (!input) {
        o.visible = false
        return
      }
      finish.setLevel(level())
      finish.pose(input, ctx.light)
    },
    drop(o: THREE.Object3D): void {
      ;(o.userData.finish as Finish | undefined)?.dispose()
    }
  }
}

// The ball and the root of the beam stand between the two palms: their place is read from the hands as they are drawn.
export function atPalms(s: FinishState): FinishState['fx'] {
  const p = s.fx.ball || s.fx.beam ? palmsAt(s.pose) : null
  if (!p) return s.fx
  const at = { x: p.x, y: p.y, z: p.z }
  return { ...s.fx, ball: s.fx.ball && { ...s.fx.ball, ...at }, beam: s.fx.beam && { ...s.fx.beam, ...at } }
}

// The beam as the arena wants it for its cold wash and its drawn shadows: the line it burns along, page px, and how strong.
export function beamLight(s: FinishState | null): { x0: number; y0: number; x1: number; y1: number; strength: number } | null {
  const b = s ? atPalms(s).beam : null
  if (!b) return null
  const far = Math.min(2400, 60 + headOf(b))
  return { x0: b.x, y0: b.y, x1: b.x + Math.cos(b.aim) * far, y1: b.y + Math.sin(b.aim) * far, strength: (0.4 + 0.6 * b.power) * b.open }
}

// How far the standing figure's plane is tilted up from the page, in radians, at a pose's `rise`.
export const standTilt = (rise: number): number => STAND.rise * rise
