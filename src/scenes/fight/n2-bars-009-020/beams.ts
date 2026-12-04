// THE SECOND PLAN, bars 9 to 20 of the 53, the beams layer. A thin cell of wiring's: it calls the finish helper's function (kit/beams.ts) with the
// second clock and the camera's lens of the frame, and nothing else. The light is behind the finish helper's own switch in that file.
import { plan53 } from '../clock/now'
import type { Draw } from '../contract'
import { lightsOfBlows } from '../kit/beams'
import { lensPlan53 } from '../kit/lens53'

const CLOCK = { at: plan53.at, fps: plan53.GRID.fps }

export const draw: Draw = (at, out) => { for (const s of lightsOfBlows(at.n, CLOCK, lensPlan53(at.n))) out.push(s) }
