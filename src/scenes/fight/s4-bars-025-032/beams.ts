// FIGHT SCENE, ROUND TWO, the beams layer (the finish helper's cell). One thing: HIS HAND BLASTS of 29.1 and 29.1+ (into the knee of the near foreleg), which nobody drew (the director's
// word of 4:17 AM MT, December 4). The flight is the fight helper's (his hero cell's `shots`, from his keys), the landing's frame and picked place
// are his (`blasts`), the true place of what is struck is the machine's (`struck`, the boss helper's). This cell reads all three where the cells
// give them and draws nothing while they do not. The look is the kit's: the small round with a hot core, a burst where it lands, sparks.
// What it may export (draw) and the rules of a cell: ../contract.ts. Places are the clock's; no frame is typed by hand.
import { GRID } from '../clock'
import type { At, Cell, Draw, Spot } from '../contract'
import { shotsOf, type Landing, type Shot } from '../kit/beams'
import * as heroCell from './hero'
import * as machineCell from './machine'

// A cell as its contract reads it: what it does not export yet is simply not there (and the build has nothing to warn of).
const cellOf = (cell: object): Cell => cell

export const draw: Draw = (at: At, out): void => {
  const hero: Cell & { shots?: (at: At) => readonly Shot[]; blasts?: readonly Landing[] } = cellOf(heroCell)
  const machine: Cell & { struck?: (n: number) => Spot | null } = cellOf(machineCell)
  const shots = hero.shots?.(at) ?? []
  const landings = hero.blasts ?? []
  if (!shots.length && !landings.length) return
  const shape = shotsOf(at.n, GRID.fps, shots, landings, machine.struck ?? null, hero.spot?.(at) ?? null)
  if (shape) out.push(shape)
}
