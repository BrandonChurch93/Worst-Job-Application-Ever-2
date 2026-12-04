// THE SECOND PLAN, bars 29 to 41 of the 53, the lens layer. A thin cell of wiring's: it calls the camera's two functions (kit/lens53.ts) and nothing else.
import type { At, Lens } from '../contract'
import { fadesPlan53, lensPlan53 } from '../kit/lens53'

export const lens: Lens = (at) => lensPlan53(at.n)
export const fades = (at: At): readonly string[] => fadesPlan53(at.n)
