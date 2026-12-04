// WHERE THE MACHINE IS, for the hero's keys (the fight helper's file). It reads the machine's own table when the machine's kit is in the build:
// standAt(n) of kit/machine-acts.ts = { x, y, heading } on the acted frame (the boss helper's; STATED there: "it reads nobody: the hero's keys may ask
// it while they are laid"), and sagAt(n) of the boss-look helper's cell of bars 33 and 34 (how far the deck has sunk). It does NOT read the machine's
// cells of the other sequences: their stand leans into a blow by where the hero is, and the hero's keys reading that would be a ring (MEASURED by the
// camera helper at 2:38 AM MT Dec 4: the scene did not load). Where the kit is absent (this branch alone) the stand-in's table answers, so the keys
// are laid either way and no place of the machine is typed in them. Both are found by their place and looked up at each call, never kept.
// Plain numbers; a plain function of the scene frame (fractions allowed); nothing kept.
import { BODY, machineStand as tabled } from './fight-machine-standin'

type V3 = [number, number, number]
interface Stand { x: number; y: number; heading: number }
interface Acts { standAt?: (n: number) => Stand }
interface Sunk { sagAt?: (n: number) => number }
const ACTS = import.meta.glob<Acts>('./machine-acts.ts', { eager: true })
const SUNK = import.meta.glob<Sunk>('../s5-bars-033-034/machine.ts', { eager: true })
const own = (): ((n: number) => Stand) | null => { const f = Object.values(ACTS)[0]?.standAt; return typeof f === 'function' ? f : null }
const sunk = (n: number): number => { const f = Object.values(SUNK)[0]?.sagAt; return typeof f === 'function' ? f(n) : 0 }

// The deck rises toward the tail by this much for each pixel (MEASURED by the boss-look helper, 2:01 AM MT Dec 4), counted from the glass's middle.
const SLOPE = 0.129

/** True when the machine's own table answers; false when the stand-in's does. */
export const machineIsOwn = (): boolean => own() !== null

/** The middle of the hull on the page and which way it faces (pi is page-left). */
export function machineStand(frame: number): { x: number; y: number; facing: number } {
  const f = own()
  if (!f) return tabled(frame)
  const s = f(frame)
  return { x: s.x, y: s.y, facing: s.heading }
}

/** A point of the hull by its own measures (pixels ahead along the nose, to its left as it faces, up from the floor): page x, page y, pixels above the floor.
 *  A point on the glass's top (the deck he rides) follows the deck's slope and its sag. */
export function machineHull(frame: number, fwd: number, left: number, up: number): V3 {
  const m = machineStand(frame), c = Math.cos(m.facing), k = Math.sin(m.facing)
  const deck = up === BODY.button[2] ? SLOPE * (BODY.button[0] - fwd) - sunk(frame) : 0
  return [m.x + c * fwd + k * left, m.y + k * fwd - c * left, up + deck]
}

export { BODY }
