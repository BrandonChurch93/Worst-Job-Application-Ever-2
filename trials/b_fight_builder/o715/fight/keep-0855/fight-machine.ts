// WHERE THE MACHINE IS, for the hero's keys (the fight helper's file). It reads the machine's own cells when they are in the build: each machine.ts of a
// sequence gives stand(n) = { x, y, heading } on the acted frame (the boss helper's; the boss-look helper's cell of bars 33 and 34 gives machineAt(n).stand
// and sagAt(n), how far the deck has sunk). Where a cell gives none (this branch alone, before the join) the stand-in's table answers instead, so the
// hero's keys are laid either way and no place of the machine is typed in them.
// Plain numbers; a plain function of the scene frame (fractions allowed); nothing kept.
import { sequenceAt } from '../clock'
import { BODY, machineStand as tabled } from './fight-machine-standin'

type V3 = [number, number, number]
interface Stand { x: number; y: number; heading: number }
interface Cell { stand?: (n: number) => Stand; machineAt?: (n: number) => { stand: Stand }; sagAt?: (n: number) => number }
const CELLS: Record<string, Cell> = {}
for (const [path, cell] of Object.entries(import.meta.glob('../s*-bars-*/machine.ts', { eager: true }) as Record<string, Cell>)) {
  const id = /\/(s\d+)-bars-/.exec(path)
  if (id) CELLS[id[1]!] = cell
}
const sag = Object.values(CELLS).find((c) => typeof c.sagAt === 'function')?.sagAt

// The deck rises toward the tail by this much for each pixel (MEASURED by the boss-look helper, 2:01 AM MT Dec 4), counted from the glass's middle.
const SLOPE = 0.129

/** True when the machine's own cells answer for this frame; false when the stand-in's table does. */
export function machineIsOwn(frame: number): boolean {
  const cell = CELLS[sequenceAt(frame)?.id ?? '']
  return typeof cell?.stand === 'function' || typeof cell?.machineAt === 'function'
}

/** The middle of the hull on the page and which way it faces (pi is page-left). */
export function machineStand(frame: number): { x: number; y: number; facing: number } {
  const cell = CELLS[sequenceAt(frame)?.id ?? '']
  const own = cell?.stand ? cell.stand(frame) : cell?.machineAt ? cell.machineAt(frame).stand : null
  return own ? { x: own.x, y: own.y, facing: own.heading } : tabled(frame)
}

/** A point of the hull by its own measures (pixels ahead along the nose, to its left as it faces, up from the floor): page x, page y, pixels above the floor.
 *  A point on the glass's top (the deck he rides) follows the deck's slope and its sag. */
export function machineHull(frame: number, fwd: number, left: number, up: number): V3 {
  const m = machineStand(frame), c = Math.cos(m.facing), k = Math.sin(m.facing)
  const deck = up === BODY.button[2] ? SLOPE * (BODY.button[0] - fwd) - (sag ? sag(frame) : 0) : 0
  return [m.x + c * fwd + k * left, m.y + k * fwd - c * left, up + deck]
}

export { BODY }
