// PINBALL SCENE, THE COMET, the cues: each sound by the sound helper's name on a name of the take. It makes no sound and holds no sound file.
// The whole table, with where a lasting sound ends and which follow his speed, is ../kit/s05-cues.ts; a cue whose event lies after `out` (the bowl,
// in the old page's own frames) is not listed here, since the take does not hold it.
import { has } from '../clock'
import type { Cue } from '../contract'
import { CUES } from '../kit/s05-cues'

export const cues: readonly Cue[] = CUES.filter((c) => has(c.on) && c.plus === undefined).map((c) => ({ at: c.on, name: c.sound }))
