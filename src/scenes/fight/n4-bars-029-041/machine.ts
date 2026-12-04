// THE SECOND PLAN, bars 29 to 41 of the 53, the machine layer. A thin cell of wiring's: it calls the second machine helper's function
// (kit/machine-even.ts), handing it the second clock and his place from the hero cell beside it for its gaze, and exports what the function gives;
// nothing else. The function is behind its owner's switch in its file, off as committed: off, it gives nothing and this cell draws nothing.
// It is called on the first asking, so nothing of it runs while the 55-bar cut plays.
import { plan53 } from '../clock/now'
import { newAtOf, type Draw, type Where } from '../contract'
import { machineEven, type EvenMachine } from '../kit/machine-even'
import type { MachinePose } from '../kit/machine-stand'
import * as hero from './hero'

const CLOCK = { at: plan53.at, today: plan53.today }
let made: EvenMachine | null = null
const even = (): EvenMachine | null => (made ??= machineEven(CLOCK, (n) => hero.spot(newAtOf(n))))

export const draw: Draw = (at, out) => even()?.draw(at, out)
export const pose: MachinePose = (n, m, light) => even()?.pose(n, m, light)
export const spot: Where = (at) => even()?.spot(at) ?? null
