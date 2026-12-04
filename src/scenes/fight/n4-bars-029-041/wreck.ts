// THE SECOND PLAN, bars 29 to 41 of the 53, the wreck layer. A thin cell of wiring's: it pushes the shape of the wreck helper's one function
// (kit/wreck53.ts), made once for the scene in wiring's wires53.ts, and nothing else.
import type { Draw } from '../contract'
import { wreckOf53 } from '../wires53'

export const draw: Draw = (at, out) => { out.push(wreckOf53().shape(at.n)) }
