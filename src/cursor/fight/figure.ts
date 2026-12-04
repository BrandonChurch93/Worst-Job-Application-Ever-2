import { POSES, at, mixPose, type StandPose } from '../stand/rig'
import type { Ease } from './plain'

// One key of the figure with limbs: the running beat, a pose of his body, where his feet's middle is on the page and how high over the floor, and his turn in his own plane added to the pose's (radians).
export interface FigKey { b: number; pose: StandPose; x: number; y: number; h?: number; turn?: number; ease?: Ease }

const eased = (t: number, e: Ease): number => {
  if (e === 'hold') return t >= 1 ? 1 : 0
  if (e === 'out') return 1 - Math.pow(1 - t, 3)
  if (e === 'in') return t * t * t
  if (e === 'smooth') return t * t * (3 - 2 * t)
  return t
}

const placed = (k: FigKey): StandPose => ({ ...at(k.pose, k.x, k.y, k.h ?? 0), lean: k.pose.lean + (k.turn ?? 0) })

export function figAt(keys: readonly FigKey[], b: number): StandPose {
  const first = keys[0]!
  if (b <= first.b) return placed(first)
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i]!
    if (b >= k.b) continue
    const from = keys[i - 1]!
    return mixPose(placed(from), placed(k), eased((b - from.b) / (k.b - from.b), k.ease ?? 'smooth'))
  }
  return placed(keys[keys.length - 1]!)
}

// Stand-ins of the first pass, each built from a pose of his own: lying with his limbs out, and the blast pose with his body laid out level behind his two hands.
export const LAID: StandPose = { ...POSES.spent, rise: 0, tremble: 0 }
export const LEVEL: StandPose = { ...POSES.fire, lean: POSES.fire.lean - 1.2 }
