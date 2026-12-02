import type { LookMaker } from '../contract'
import { reactionPose } from './feel'
import { typingNow } from '../film/typing'

const BUSY = { heat: 0.72 }
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))

// How it feels and what just happened, as the numbers the body and its effects are asked to look like.
// The posture itself, stretch, lean and the tail's lag, is already in the pose: the sim's springs made it.
export const actingLook: LookMaker | null = (pose, look) => {
  const f = pose.feel
  const b = look.body
  const e = look.effects
  const react = pose.reaction ? reactionPose(pose.reaction, pose.reactionAt, 1) : null
  b.bend = clamp(pose.bend, -1, 1)
  b.puff = clamp(f.puff + (react ? react.puff : 0), 0, 1)
  b.tremble = clamp(f.tremble + (pose.reaction === 'flinch' ? 0.35 * (1 - pose.reactionAt) : pose.reaction === 'cower' ? 0.4 : pose.reaction === 'fume' ? 0.6 : 0), 0, 1)
  // Through the film's typing part it keeps its white: scared, it is found on the cream page by its white and its black outline, not as pale stone.
  b.pale = typingNow() ? 0 : clamp(f.pale, 0, 1)
  // With its arms out the anger goes into the pull: the tip only warms and gives no steam, which beside a burn would read as the singe.
  const busy = pose.arms ? clamp(pose.sprout, 0, 1) : 0
  b.heat = clamp(f.heat * (0.92 + 0.08 * Math.sin(look.body.time * 7.3)) * (1 - BUSY.heat * busy), 0, 1)
  b.melt = clamp(f.melt, 0, 1)
  // An arrow held in the room over a page that is coming in does not swallow: the lump's own shade crossed its face as the page seated.
  b.gulp = pose.over ? -1 : pose.gulp
  b.gulpSize = pose.gulpSize ?? 1
  e.sweat = clamp(f.sweat, 0, 1)
  e.steam = clamp(f.steam * (1 - busy), 0, 1)
  if (pose.reaction === 'dustOff') e.dust = clamp(pose.reactionAt, 0, 1)
}
