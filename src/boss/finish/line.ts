import { palmsAt } from '../../cursor/stand/rig'
import { FIRE, finishState } from './acting'
import { SUNK, TUBE, headAt } from './tube'
import { LEFT } from '../look1/pose'
import { LAST, SHOUT } from '../tune'
import { CUE, SCENE, filmFrameNow } from '../film/cues'

export { SUNK }
// Only the beam's margin box in the finish. The fallen button that is drawn is SIZE.button in look1/pose.ts: 177 px long, 57.5 px wide.
export const BUTTON = [226, 61] as const

export interface FinishBeam { x: number; y: number; z: number; aim: number; radius: number; axis: number; under: number; half: number; root: number; head: number; hx: number; hy: number; hit: number; strength: number }

const seen = new Map<number, FinishBeam | null>()

export function finishBeamAt(frame: number): FinishBeam | null {
  if (frame < CUE.FIRE) return null
  const known = seen.get(frame)
  if (known !== undefined) return known
  const marks = { arms: SHOUT.arms, charge: SHOUT.beats[0], thrust: SHOUT.fire - FIRE.ahead, fire: SHOUT.fire, end: SHOUT.gone }
  const state = finishState({ time: (frame - CUE.ARMS) / SCENE.fps, arrow: { x: LAST.stand[0], y: LAST.stand[1] }, marks, target: { x: LEFT.x, y: LEFT.y }, charge: 1, shot: 1, button: { x: LEFT.x, y: LEFT.y, w: BUTTON[0], h: BUTTON[1] } })
  const beam = state.fx.beam
  const palms = beam ? palmsAt(state.pose) : null
  let out: FinishBeam | null = null
  if (beam && palms) {
    const radius = TUBE.radius * (state.pose.scale ?? 1) * (0.35 + 0.65 * beam.power) * (0.25 + 0.75 * beam.open)
    const hit = (LEFT.x - palms.x) * Math.cos(beam.aim) + (LEFT.y - palms.y) * Math.sin(beam.aim)
    const head = headAt(beam.age, hit)
    const axis = radius * (1 - 2 * SUNK.share)
    out = { x: palms.x, y: palms.y, z: palms.z, aim: beam.aim, radius, axis, under: radius - axis, half: Math.sqrt(Math.max(0, radius * radius - axis * axis)), root: radius * SUNK.root, head, hx: palms.x + Math.cos(beam.aim) * head, hy: palms.y + Math.sin(beam.aim) * head, hit, strength: (0.4 + 0.6 * beam.power) * beam.open }
  }
  seen.set(frame, out)
  return out
}

export const finishBeamNow = (): FinishBeam | null => { const f = filmFrameNow(); return f === null ? null : finishBeamAt(Math.floor(f)) }
