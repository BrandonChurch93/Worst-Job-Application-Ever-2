// FIGHT SCENE, FINISH, the beams layer (the finish helper's cell). FIRST PASS, BLOCKING: his beam is the old tube; the machine's beam is a second tube;
// the ball, the dome and the white are soft rounds of light, a hot core with a falling glow (STAND-INS, the director's ruling of 1:33 AM and his
// polish orders of December 4); sparks fly from where his beam strikes the machine; smoke stands over his fist at the end. No braid, no hanging rocks.
// What it may export (draw) and the rules of a cell: ../contract.ts. Places are written as bar.beat of the cut; no frame is typed by hand.
import { at as frameOf, exact, GRID, ramp, since } from '../clock'
import type { At, Cell, Draw, Spot, Where } from '../contract'
import { shapeOf, type Ball, type Ray } from '../kit/beams'
import * as heroCell from './hero'
import * as machineCell from './machine'

// WHERE THE TWO OF THEM ARE. The owners' cells say it (hero.ts and machine.ts, `spot`); where a cell says nothing yet, these places stand in (PICKED).
// He: on his feet at about page 620,640 on 46.1 (the director's pick), pushed back to his stand at 550,650 over bar 47 (the ledger), in the air from 51.1.
// The machine: by the boss helper's table of record (machine-places-v3, STATED): planted at 1070,625 to 50.1, four steps down the line into the beam
// in bar 50, carried back up the line over bar 52, at the right end when the hull bursts on 54.1.
const mix = (a: number, b: number, k: number): number => a + (b - a) * k
function heroStandIn(n: number): Spot {
  const back = ramp(n, '47.1', '48.1')
  const up = ramp(n, '51.1', '51.3')
  return { x: mix(620, 550, back), y: mix(640, 650, back), z: 120 * up }
}
// A row: the machine is on its way to x, y from `on` and there at `by`.
const MACHINE: readonly { on: string; by: string; x: number; y: number }[] = [
  { on: '50.1', by: '50.1e', x: 1020, y: 635 },
  { on: '50.3', by: '50.3e', x: 970, y: 645 },
  { on: '50.4', by: '50.4e', x: 920, y: 655 },
  { on: '50.4+', by: '50.4a', x: 870, y: 665 },
  { on: '52.1', by: '52.4', x: 1700, y: 501 },
  { on: '52.4', by: '53.1', x: 1740, y: 493 },
  { on: '53.1', by: '53.2', x: 1770, y: 487 },
  { on: '53.2', by: '53.3', x: 1790, y: 483 },
  { on: '53.3', by: '54.1', x: 1800, y: 481 }
]
function machineStandIn(n: number): Spot {
  let x = 1070, y = 625
  for (const row of MACHINE) {
    const k = ramp(n, row.on, row.by)
    x = mix(x, row.x, k)
    y = mix(y, row.y, k)
  }
  return { x, y, z: 0 }
}
// His palms and the machine's bores, from where each of them is: a stand-in until the owners give the places (asked of both by mail, December 4).
const PALM = { out: 70, up: 110 }
const BORE = { out: 90, up: 110 }
const FIST = { x: 73, y: 12 }
// The smoke leaves the knuckles of his fist, which lie this far from the place the hero's `fist` gives (MEASURED on film frame 12832 against
// acting's head 21b5c91e and the old film's 12833).
const KNUCKLE = { x: 29, y: 9 }

// THE BALL'S PLACE between his palms (0) and the bores (1), by the choreography's hits. A row is a place the ball is AT from `on`; it comes there in
// JOLT frames (PICKED); a row with `over` travels there from `on` to `over` instead.
const JOLT = 3
// The tube at a third open is half its full width: 62 px across where his whole beam is 124. The ball: at most one and a half of those beams across.
const SLIM = 1 / 3
const BALL_MOST = 46
// THE WIDTH WHERE THEY STAND CLOSE (PICKED, 3:20 AM MT, December 4, after the director's word of 2:58 on the three white rounds of bar 47): with
// 240 px between palms and bores (bar 47) or 100 (bar 50) a beam 62 px across is as wide as it is long and draws as a round, and three rounds
// stand in the close lens. While both push, a beam is no wider than about an eighth of the way between palms and bores: its half width is
// `share` of that way, at least `least` and at most the half width of the ruling of 2:07 (31 px). The ball is `ball` beams across.
const NARROW = { share: 0.065, least: 12, most: 31, ball: 1.6 }
const NEAR_HIM = 0.2, NEAR_IT = 0.86
// His beam from 52.1 on: how far open the tube is, and the radius of the round at its end, px (PICKED).
const HEAD = { open: 0.55, r: 22 }
// How wide the white of 51.3 opens, px: wider than the room is seen from any lens of these bars (PICKED).
const WHITE_WIDE = 1600
// How far into the hull his beam runs from 51.3 on: the share of the way from the bores to the machine's middle (PICKED). The beam
// ends IN the machine, not before it; what is seen at the strike is the soft round and the sparks.
const DEEP = 0.4
const TABLE: readonly { on: string; share: number; over?: string }[] = [
  { on: '46.1', share: 0.5 },
  { on: '46.3+', share: 0.44 },
  { on: '46.4', share: 0.37 },
  { on: '46.4+', share: 0.3 },
  { on: '47.1', share: NEAR_HIM, over: '48.1' },
  { on: '48.4', share: 0.33 },
  { on: '48.4+', share: 0.5 },
  { on: '49.1', share: 0.59 },
  { on: '49.1+', share: 0.68 },
  { on: '49.2', share: 0.77 },
  { on: '49.2+', share: NEAR_IT },
  { on: '50.1', share: 0.7 },
  { on: '50.3', share: 0.45 },
  { on: '50.4', share: 0.36 },
  { on: '50.4+', share: 0.28 },
  { on: '51.1', share: 0.45 },
  { on: '51.1+', share: 0.65 },
  { on: '51.2', share: 0.85 },
  { on: '51.2+', share: 0.95 },
  { on: '51.3', share: 1 }
]
function shareAt(n: number): number {
  let share = TABLE[0]!.share
  for (const row of TABLE) {
    const from = exact(row.on)
    if (n < from) break
    const k = row.over !== undefined ? ramp(n, row.on, row.over) : Math.min(1, (n - from) / JOLT)
    share = mix(share, row.share, k)
  }
  return share
}

// A cell as its contract reads it: what it does not export yet is simply not there (and the build has nothing to warn of).
const cellOf = (cell: object): Cell => cell

export const draw: Draw = (at: At, out): void => {
  const n = at.n
  if (n < frameOf('46.1')) return
  // Where his palms are: the hero's cell says it (`palms`, acting's call); while it does not, a place before his middle (PICKED).
  const hero: Cell & { palms?: Where; fist?: Where } = cellOf(heroCell)
  const he = hero.spot?.(at) ?? heroStandIn(n)
  // Bar 54: with the hull's burst his beam goes out. From there this layer draws one thing: the smoke that rises from his hands, thick within half
  // a second and standing to the scene's last frame, where the old film's first fixed frame has it (the director's order of 2:35 AM MT, December 4).
  if (n >= frameOf('54.1')) {
    const palms = hero.palms?.(at) ?? { x: he.x + PALM.out, y: he.y, z: he.z + PALM.up }
    // Where he lies at the end his two hands are fists at the ends of his arms, and the smoke stands over the right one, as the old film's fixed
    // frame has it. The hero's cell says where that fist is (`fist`, acting's call of 3:43 AM MT, December 4); while it does not, the fist lies
    // FIST from the place between his hands (MEASURED on the last frame's lens against acting's older head 16b42059).
    const down = ramp(n, '55.3', '55.4')
    const wrist = hero.fist?.(at)
    const right = wrist ? { x: wrist.x + KNUCKLE.x, y: wrist.y + KNUCKLE.y, z: wrist.z } : { x: palms.x + FIST.x, y: palms.y + FIST.y, z: palms.z }
    const hands = { x: mix(palms.x, right.x, down), y: mix(palms.y, right.y, down), z: mix(palms.z, right.z, down) }
    const age = since(n, '54.1') / GRID.fps
    const k = Math.min(1, Math.max(0, (age - 0.05) / 0.45))
    out.push(shapeOf({ his: null, its: null, ball: null, dome: null, white: null, spark: null, smoke: { ...hands, age, k: k * k * (3 - 2 * k) } }))
    return
  }
  const machine: Cell & { bores?: (n: number) => Spot[] } = cellOf(machineCell)
  const it = machine.spot?.(at) ?? machineStandIn(n)
  const far = Math.hypot(it.x - he.x, it.y - he.y) || 1
  const ux = (it.x - he.x) / far, uy = (it.y - he.y) / far
  const palms: Spot = hero.palms?.(at) ?? { x: he.x + ux * PALM.out, y: he.y + uy * PALM.out, z: he.z + PALM.up }
  // The mouth of the machine's beam: the middle one of the three bores the machine's cell gives (the boss helper's `bores`, PICKED by him from the hull's
  // measures); while the cell gives none, a place before its middle.
  const three = machine.bores?.(n) ?? []
  const bores: Spot = three[Math.floor(three.length / 2)] ?? { x: it.x - ux * BORE.out, y: it.y - uy * BORE.out, z: it.z + BORE.up }

  // Until the ball goes into the core (51.3) the two beams meet in it; from 51.2 the machine's beam is swallowed; from 51.3 his beam ends on the machine.
  const struggle = n < frameOf('51.3')
  const share = shareAt(n)
  const mid: Spot = { x: mix(palms.x, bores.x, share), y: mix(palms.y, bores.y, share), z: mix(palms.z, bores.z, share) }
  // His beam thins from 50.4 while he has nothing left, and is whole again when he leaves the ground on 51.1.
  const thin = ramp(n, '50.4', '51.1') * (1 - ramp(n, '51.1', '51.1+'))
  // How far apart palms and bores are, and with it the half width of a beam while both push, and the tube's `power` that draws it so wide (the
  // old tube's half width is 62 * (0.35 + 0.65 * power) * (0.25 + 0.75 * open); under a third open it would go dim, so the power narrows it).
  const room = Math.hypot(bores.x - palms.x, bores.y - palms.y, bores.z - palms.z)
  const half = Math.min(NARROW.most, Math.max(NARROW.least, NARROW.share * room))
  const narrow = mix(Math.max(0, (half / NARROW.most - 0.35) / 0.65), 1, ramp(n, '51.3', '51.3+'))
  const power = (1 - 0.55 * thin) * narrow
  const end = struggle ? mid : { x: mix(bores.x, it.x, DEEP), y: mix(bores.y, it.y, DEEP), z: bores.z }
  // THE WIDTH (the director's ruling of 2:07 AM MT, December 4): while both push, 46.1 to 51.3, each beam is about half as wide as his beam is (about
  // 60 px), so the ball has room to travel; on 51.3, when he wins, his beam swells to its full width with the white. The old tube is half as wide at
  // a third open, and no dimmer for it.
  // THE BEAM'S HEAD ON THE MACHINE, bars 52 and 53 (the director's order of 2:54 AM MT, December 4): where it strikes, no larger than half the
  // machine's height, so that the breaks are seen through it. Under the thinning white the beam draws in to about 82 px across (PICKED: the hull's
  // eye stands 230 over the floor, the boss helper's measure), and its end is a soft round like the ball, about 114 px across with its glow.
  const open = mix(SLIM + (1 - SLIM) * ramp(n, '51.3', '51.3+'), HEAD.open, ramp(n, '51.4', '52.1'))
  const his: Ray = { x: palms.x, y: palms.y, z: palms.z, toX: end.x, toY: end.y, toZ: end.z, power, open }
  const its: Ray | null = n < frameOf('51.2') ? { x: bores.x, y: bores.y, z: bores.z, toX: mid.x, toY: mid.y, toZ: mid.z, power: (n >= frameOf('48.4') && n < frameOf('49.1') ? 0.8 : 1) * narrow, open: SLIM } : null
  // The ball: there from 46.1 until it goes into the core. After that the same round, small, is the head of his beam on the machine.
  // Its size: about one and a half beams across (the same ruling), so smaller where they stand closer and the beams are narrower (PICKED).
  const size = Math.min(BALL_MOST, NARROW.ball * half)
  const ball: Ball | null = struggle ? { ...mid, r: size, alpha: 1 } : { ...bores, r: HEAD.r, alpha: ramp(n, '51.3+', '51.4') }
  // The dome on 46.1: out from the ball over two beats, thinning as it goes.
  const d = ramp(n, '46.1', '46.3')
  const dome: Ball | null = d < 1 ? { ...mid, z: 0, r: 60 + 520 * (1 - (1 - d) ** 2), alpha: 0.4 * (1 - d) } : null
  // THE WHITE OF 51.3 (the director's polish order 1 of 2:35 AM MT, December 4, line 2): it fills the frame from the ball outward and is full white
  // on the hit. It opens from the ball over the last eighth before 51.3, slowly and then all at once, so that its growing is seen on some eight
  // frames, stands whole for a sixteenth, lets go over the next (down to where only its middle is whole white) and thins away to nothing by 52.1, where the machine's death begins and must be seen (PICKED: the
  // eighth, the sixteenth, the width; the picture critic's word of 3:02 AM MT: the white stood as a blank card too long and opened in four frames).
  const w = ramp(n, '51.2+', '51.3') ** 3
  const gone = ramp(n, '51.3+', '52.1')
  const from = struggle ? mid : bores
  const white: Ball | null = w > 0 && gone < 1 ? { ...from, r: size + WHITE_WIDE * w, alpha: mix(1, 0.3, ramp(n, '51.3e', '51.3+')) * (1 - gone) ** 1.3 } : null

  // THE SPARKS OF THE STRIKE (the director's orders of 2:53 and 3:03 AM MT, December 4): from the hit of 51.3 to the hull's burst his beam ends ON
  // the machine, and hot sparks are thrown back from where it strikes, toward him.
  const sparks = struggle ? null : { ...bores, back: Math.atan2(palms.y - bores.y, palms.x - bores.x), age: since(n, '51.3') / GRID.fps, k: ramp(n, '51.3+', '52.1') }

  out.push(shapeOf({ his, its, ball, dome, white, spark: null, sparks }))
}
