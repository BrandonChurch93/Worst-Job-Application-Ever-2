// THE SECOND PLAN, bars 9 to 20 of the 53, the machine layer. A thin cell of wiring's: it calls the first machine helper's function
// (kit/machine-beating.ts), handing it his place from the hero cell beside it, and exports what the function gives; nothing else.
// The function is called on the first asking, so nothing of it runs while the 55-bar cut plays.
import { newAtOf, type Draw, type Where } from '../contract'
import { roundOne, type Beating } from '../kit/machine-beating'
import type { MachinePose } from '../kit/machine-stand'
import * as hero from './hero'

let made: Beating | null = null
const one = (): Beating => (made ??= roundOne({ him: (n) => hero.spot(newAtOf(n)) }))

export const draw: Draw = (at, out) => one().draw(at, out)
export const pose: MachinePose = (n, m, light) => one().pose(n, m, light)
export const spot: Where = (at) => one().spot(at)
export const stand = (n: number): ReturnType<Beating['stand']> => one().stand(n)
export const muzzle = (n: number): ReturnType<Beating['muzzle']> => one().muzzle(n)
