// THE SECOND PLAN, bars 9 to 20 of the 53, the beams layer. A thin cell of wiring's: it calls the finish helper's two functions and nothing else.
// The light of the blows (kit/beams.ts) is handed the second clock and the camera's lens of the frame. The pin's beam of bar 13 (kit/pin13.ts) is handed
// the second clock, the mouth of the cannon on the frame from the machine cell beside it and his place from the hero cell beside it.
// Each is behind the finish helper's own switch in its file, and both are off as committed.
import { plan53 } from '../clock/now'
import type { Draw } from '../contract'
import { lightsOfBlows } from '../kit/beams'
import { lensPlan53 } from '../kit/lens53'
import { beamsOfPin } from '../kit/pin13'
import * as hero from './hero'
import * as machine from './machine'

const CLOCK = { at: plan53.at, fps: plan53.GRID.fps }

export const draw: Draw = (at, out) => {
  for (const s of lightsOfBlows(at.n, CLOCK, lensPlan53(at.n))) out.push(s)
  const pin = beamsOfPin(at.n, CLOCK, { muzzle: machine.muzzle(at.n), he: hero.spot(at) })
  if (pin) out.push(pin)
}
