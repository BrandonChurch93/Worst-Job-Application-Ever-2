// STAND-IN, kept by the fight helper until the machine's own kit exports these places: where the machine stands at a scene frame and where a point
// of its hull is on the page, as its owner PICKED them for the first pass (machine-places-v4.md, the boss helper, 2:07 AM MT Dec 4) and MEASURED them
// on the old body (deck, button, eye, belly, forefeet). The body here is the body AT REST, level, facing page-left: no lift, no knee, no buck, no reel.
// Every number the hero aims with comes through this file, so that swapping it for the machine's kit is one import.
// Plain numbers; a plain function of the scene frame (fractions allowed); nothing kept.
import { at } from '../clock'

type V3 = [number, number, number]
// A row: on `from` it leaves the place before; on `to` it stands at (x, y). Bars 16 to 41 only (the hero of sequences s3 to s6).
const ROWS: readonly (readonly [string, string, number, number])[] = [
  ['16.1', '16.1', 1040, 565],
  ['16.4+', '17.1', 916, 556], ['18.2+', '18.3', 792, 547], ['18.3+', '18.4', 668, 538], ['18.4+', '19.1', 545, 529],
  ['23.3+', '23.4', 700, 535],
  ['26.3', '26.3+', 750, 537], ['26.4', '26.4+', 800, 540],
  ['31.3', '31.4', 1040, 550],
  ['35.4', '36.1', 1000, 565], ['36.1+', '36.2', 1060, 570], ['36.2+', '36.3', 1120, 575], ['36.3+', '36.4', 1215, 585],
  // Version 4 (2:07 AM MT): from 36.4 to 40.3 it stands; 40.4 it slides back; 41.1+ to 41.3 the charge, which ends on the furrow's line and stays.
  ['40.3', '40.4', 1420, 580],
  ['41.1+', '41.3', 1110, 617]
]
const LAID = ROWS.map(([from, to, x, y]) => ({ from: at(from), to: at(to), x, y }))

/** The middle of the hull on the page. It faces page-left throughout. */
export function machineStand(frame: number): { x: number; y: number; facing: number } {
  let x = LAID[0]!.x, y = LAID[0]!.y
  for (const r of LAID) {
    if (frame >= r.to) { x = r.x; y = r.y; continue }
    if (frame > r.from) { const t = (frame - r.from) / (r.to - r.from); x += (r.x - x) * t; y += (r.y - y) * t }
    break
  }
  return { x, y, facing: Math.PI }
}

/** A point of the hull by its own measures (pixels ahead along the nose, to its left, up from the floor): page x, page y, pixels above the floor. */
export function machineHull(frame: number, fwd: number, left: number, up: number): V3 {
  const m = machineStand(frame)
  return [m.x - fwd, m.y + left, up]
}

// The body's measures in pixels (MEASURED by the boss helper on the base's code unless said): ahead of the middle, to its left, above the floor.
export const BODY = {
  deck: 123, // the deck's top
  // The glass over the button: its middle, and its top on 33.1 (MEASURED by the boss-look helper on its machine at (1040,550), 1:58 AM MT Dec 4: page (1030,550),
  // 136 up, 190 long along the hull and 70 wide; it sinks 20 with the sag by 34.1, which this stand-in does not do).
  button: [10, 0, 136] as const,
  lip: 112, // the front end of the deck, pixels ahead of the middle (MEASURED by the boss-look helper: page x 920 with the middle at 1040; 8 short of it here)
  pivot: [-189, 0, 146] as const, // the cannon's pivot, behind the hull's rear end (MEASURED by the boss-look helper: page (1229,550), 146 up)
  eye: [154, 0, 230] as const,
  face: [154, 0, 200] as const, // the helm's face plate, the middle of it; the height PICKED
  chin: [125, 0, 150] as const, // under the open helm; PICKED by the fight helper, UNKNOWN
  crown: [120, 0, 237] as const,
  belly: 93,
  forefoot: [161, 143, 0] as const, // the near forefoot (its left: the page's south); the far one is 143 to the other side
  knee: [129, 146, 160] as const // the near foreleg's knee joint on 29.1 and 29.1+: MEASURED by the boss helper on the drawn body, 4:26 AM MT Dec 4 (page (671,686), 160 up)
} as const
