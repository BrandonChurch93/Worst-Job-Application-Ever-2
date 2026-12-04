// THE SECOND PLAN, bars 9 to 20 of the 53, the sky layer. A thin cell of wiring's: it calls the sky helper's function (kit/sky.ts) and nothing else.
import type { Draw } from '../contract'
import { skyShape } from '../kit/sky'

export const draw: Draw = (at, out) => { out.push(skyShape(at)) }
