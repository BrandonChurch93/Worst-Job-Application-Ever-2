import { CAPTIONS, type SeqId } from '../clock'
import type { Caption } from '../contract'

// The words on screen of a sequence: the caption rows the cue sheet has for it, as the clock's table holds them. No place and no word is typed here.
export const captionsOf = (seq: SeqId): readonly Caption[] => CAPTIONS.filter((c) => c.seq === seq).map((c) => ({ in: c.in, out: c.out, text: c.text }))
