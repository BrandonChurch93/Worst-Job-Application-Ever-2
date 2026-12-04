// FIGHT SCENE, HUSH, the beams layer (the finish helper's cell). FIRST PASS, BLOCKING: one thing, the light between his hands, drawn with the old orb of
// his hands (it keeps the approved blue-white of his beam). The bores' lights are the machine's layer; the pebbles are out of the first pass.
// What it may export (draw) and the rules of a cell: ../contract.ts. Places are written as bar.beat of the cut; no frame is typed by hand.
import { exact, ramp } from '../clock'
import type { At, Cell, Draw, Spot } from '../contract'
import { shapeOf } from '../kit/beams'
import * as heroCell from './hero'

// Where he stands when his hands meet: the hero's cell says it; until it does, about page 620,640 (the director's pick). His hands are before him, toward
// the machine at the right (PICKED: 70 px out, 110 px over the floor; the owner of his body gives the true place).
const STAND_IN: Spot = { x: 620, y: 640, z: 0 }
const PALM = { out: 70, up: 110 }

export const draw: Draw = (at: At, out): void => {
  // His hands come together on 45.1 and the light grows over the bar of silence. If the cut drops bar 45, they meet on 44.4 (the director's page for
  // the dropped bar) and the light grows over that beat. Either way it is whole on 46.1, where he fires.
  const dropped = exact('45.1') >= exact('46.1')
  const k = ramp(at.n, dropped ? '44.4' : '45.1', '46.1')
  if (k <= 0) return
  const he = (heroCell as Cell).spot?.(at) ?? STAND_IN
  const grown = 1 - (1 - k) ** 2
  out.push(shapeOf({ his: null, its: null, ball: null, dome: null, white: null, spark: { x: he.x + PALM.out, y: he.y - 10, z: he.z + PALM.up, r: 6 + 20 * grown, k: 0.35 + 0.65 * grown } }))
}
