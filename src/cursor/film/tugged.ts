import type { ReactionPose } from '../act/feel'

// The film's tug at the shredder, while his arms are out or the shredder has him. A rear, a cower or a recoil may press him to no less than `least` of his length and keeps `tilts` of its tilt and turn; in their place he is drawn back `back` px from his hands and lifted `lift` px, eased at `ease` a second. He is never pale there.
export const TUGGED = { least: 0.85, tilts: 0.35, back: 10, lift: 5, ease: 20 } as const

export const tuggedPose = (r: ReactionPose, long: number): ReactionPose => ({ ...r, stretch: Math.max(r.stretch, TUGGED.least - long), lean: r.lean * TUGGED.tilts, turn: r.turn * TUGGED.tilts })
