// THE SECOND PLAN, bars 21 to 28 of the 53, the lens layer. A thin cell of wiring's: from the last half beat of bar 28 it calls the camera's function
// (kit/lens53.ts) and nothing else; before that it hands back nothing, and the scene plays the lens of the 55-bar cut that is carried there.
import { plan53 } from '../clock/now'
import type { Lens } from '../contract'
import { lensPlan53 } from '../kit/lens53'

const FROM = plan53.at('28.4+')

export const lens: Lens = (at) => (at.n >= FROM ? lensPlan53(at.n) : null)
