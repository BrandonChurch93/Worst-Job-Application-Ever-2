// A TRIAL of pin_s04's, laid over src/scenes/pinball/s04/lens.ts in the working tree only for a draw, never committed there (that cell is pin_lens's).
// It is pin_lens's own lens (kit/lens: his views and his shots) read on the take's own frames and on the ball's path sequence 4 draws with (pin_s04's
// stand-in of the reader until the take's path reaches the span), in place of the lens kit's own stand-in take.
import type { Lens } from '../contract'
import { at, has } from '../clock'
import { lensOf } from '../kit/lens'
import { ballAt, takeLength } from '../kit/standin-s04-take'

// The lens kit's word for a border on the left, the take's on the right.
const ALIAS: Record<string, string> = { seq1: 's01', seq2: 's02', seq3: 's03', seq4: 's04', seq5: 's05' }
// A name the take does not have (a shot that was cut, the page) lies before the scene: it bounds no frame of sequence 4.
const frameOf = (name: string): number => (has(name) ? at(name) : ALIAS[name] && has(ALIAS[name]!) ? at(ALIAS[name]!) : -1)
const onTake = lensOf({ frameOf, ballAt, takeLength })
export const lens: Lens = (a) => onTake(a.n)
