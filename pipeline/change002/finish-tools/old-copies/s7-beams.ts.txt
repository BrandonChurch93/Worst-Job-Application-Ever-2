// FIGHT SCENE, HUSH, the beams layer (the finish helper's cell). FIRST PASS, BLOCKING: one thing, the light between his hands, drawn as a plain small ball
// in the approved blue-white of his beam (STAND-IN). The bores' lights are the machine's layer; the pebbles are out of the first pass.
// What it may export (draw) and the rules of a cell: ../contract.ts. Places are written as bar.beat of the cut; no frame is typed by hand.
import { exact, ramp } from '../clock'
import type { At, Cell, Draw, Spot, Where } from '../contract'
import { shapeOf } from '../kit/beams'
import * as heroCell from './hero'

// Where he stands when his hands meet: the hero's cell says it; until it does, about page 620,640 (the director's pick). His hands are before him, toward
// the machine at the right (PICKED: 70 px out, 110 px over the floor; the owner of his body gives the true place).
const STAND_IN: Spot = { x: 620, y: 640, z: 0 }
const PALM = { out: 70, up: 110 }

// THE GATHERING (the director's orders of 4:02 and 4:06 AM MT, December 4: in bar 45 one thing must build): the light between his hands grows
// from a point to a round wider than his two hands, radius in px from the first frame to 46.1 (PICKED).
const GATHER = { r: [5, 40] } as const

// A cell as its contract reads it: what it does not export yet is simply not there (and the build has nothing to warn of).
const cellOf = (cell: object): Cell => cell

export const draw: Draw = (at: At, out): void => {
  // His hands come together on 45.1 and the light grows over the bar of silence. If the cut drops bar 45, they meet on 44.4 (the director's page for
  // the dropped bar) and the light grows over that beat. Either way it is whole on 46.1, where he fires.
  const dropped = exact('45.1') >= exact('46.1')
  const k = ramp(at.n, dropped ? '44.4' : '45.1', '46.1')
  if (k <= 0) return
  // Between his palms: the hero's cell says where they are (`palms`, acting's call); while it does not, a place before his middle.
  const hero: Cell & { palms?: Where } = cellOf(heroCell)
  const he = hero.spot?.(at) ?? STAND_IN
  const hands = hero.palms?.(at) ?? { x: he.x + PALM.out, y: he.y - 10, z: he.z + PALM.up }
  const grown = 1 - (1 - k) ** 2
  out.push(shapeOf({ his: null, its: null, ball: null, dome: null, white: null, spark: { ...hands, r: GATHER.r[0] + (GATHER.r[1] - GATHER.r[0]) * grown, k: 0.35 + 0.65 * grown } }))
}
