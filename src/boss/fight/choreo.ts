import type { StandPose } from '../finish/acting'

// The hand-to-hand fight of round two, in the film only: the standing figure's pose at a film frame from ROUND2 to ARMS, with its place on the page (`x`, `y`, `ground`, `scale`) set. Null means there is no such fight at that frame: the arrow then folds its limbs away at ROUND2 and fights as the plain arrow.
export function fightPoseAt(film: number): StandPose | null {
  void film
  return null
}
