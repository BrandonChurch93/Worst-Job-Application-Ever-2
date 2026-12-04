// FIGHT SCENE, FINISH, the beams layer (the finish helper's cell). FIRST PASS, BLOCKING: his beam is the old tube; the machine's beam is a second tube;
// the ball, the dome and the white are soft rounds of light, a hot core with a falling glow (STAND-INS, the director's ruling of 1:33 AM and his
// polish orders of December 4); sparks fly from where his beam strikes the machine; smoke stands over his fist at the end. No braid, no hanging rocks.
// What it may export (draw) and the rules of a cell: ../contract.ts. Places are written as bar.beat of the cut; no frame is typed by hand.
import { at as frameOf, exact, GRID, ramp, since } from '../clock'
import type { At, Cell, Draw, Spot, Where } from '../contract'
import { atOf } from '../contract'
import { shapeOf, type Ball, type Ray } from '../kit/beams'
import * as heroCell from './hero'
import * as lensCell from './lens'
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
// THE WHITE OF 51.3 AS IT STOOD IN PASSES 4 AND 5 (kept for the record; only `swell` is still read; the flash itself is FLASH, below).
// (The director's order of 4:02 AM MT, December 4, and the lead's order 688 of 4:29): on no frame of bar 51 is the picture
// wholly white; he, his beam and the machine's front are seen on every frame; the word on the button's cap is read on every frame and the cap
// keeps its orange. The white is the ball: it swells as it nears the bores, bursts on the hit and runs down the beam into the machine.
// `swell`: how many times its own size the ball is when it reaches the bores. `r`: the burst's radius on the hit, px. `back`: how far before the
// bores, toward him, the burst stands on the hit, px. The cap's near edge lies about 60 px behind the bores (MEASURED on a still of film frame
// 12336), and a soft round is seen out to 1.3 of its radius: 1.3 * r is no more than back + 60 (PICKED from that). `tall`: the burst is this
// many times as tall as it is wide in the lens: over and under the hit there is no word to hide.
const BURST = { swell: 1.8, r: 100, back: 70, tall: 1.6 }
// THE FLASH OF 51.3, as it now stands (the director's polish order 9 of 6:30 AM MT, December 4, point 1: under the near lens of pass 5 the
// burst was one white picture that covered the machine, so the blow that wins landed unseen). The hit is SEEN: the flash sits at the point of
// impact, the mouth of the bores, `back` px before them toward him and so off the word on the cap behind them; it stands for three pictures,
// the hit's own frame and the two after, `r` px in radius and `alpha` strong on each, small on the first and the last so the machine reads in
// both. Nothing white stands before the hit: the ball swells into the bores (BURST.swell) and the flash is what it does there (PICKED).
// The dome of 46.1 under the near lens of pass 5 lay over the whole picture (the camera's word, by the director at 6:12 AM MT, December 4: 46.1
// and six frames after are washed white): it is half as strong as it was (0.4), PICKED.
const DOME_K = 0.1
// A cell as its contract reads it: what it does not export yet is simply not there (and the build has nothing to warn of).
const cellOf = (cell: object): Cell => cell
// ONE FRAME LATER (the director's ruling of 8:42 AM MT, December 4): the flash begins `late` frames after the hit's own frame, same size and
// length, so the frame of contact shows the bores, the sparks and the hull's shove before the white.
const FLASH = { back: 40, r: [42, 62, 40], alpha: [0.45, 1, 0.4], seen: [170, 190, 160], least: 30, most: 150, late: 1 } as const
// AS THE LENS SEES IT (found on passes 5 and 6: the camera's lens of a bar changes from pass to pass, and a size picked in page px under one lens
// is a white-out under a nearer one and a speck under a farther one). The camera's cell is called, not changed: at a place of the page, how many
// pixels of the 1080 high picture one page px is on this frame. Where the cell gives no lens it is 1.
const seenAt = (at: At, p: Spot): number => {
  const pose = cellOf(lensCell).lens?.(at)
  if (!pose) return 1
  const f = [pose.target[0] - pose.eye[0], pose.target[1] - pose.eye[1], pose.target[2] - pose.eye[2]]
  const long = Math.hypot(f[0]!, f[1]!, f[2]!)
  if (long < 1e-6) return 1
  const deep = ((p.x - 960 - pose.eye[0]) * f[0]! + (540 - p.y - pose.eye[1]) * f[1]! + (p.z - pose.eye[2]) * f[2]!) / long
  return deep > 1 ? 1080 / (2 * deep * Math.tan((pose.fov * Math.PI) / 360)) : 1
}
const within = (x: number, least: number, most: number): number => Math.min(most, Math.max(least, x))
// THE GIANT WHITE, A TRIAL BEHIND ITS SWITCH (the director's ruling of 12:45 PM MT, December 4, for the blast that wins in the fight as it is
// planned anew). OFF: the flash stands as it stood, to the last number. ON: the same soft round, the same pictures, larger.
// `wide` is THE ONE NUMBER TO SET: how wide the round is on its fullest picture as a share of the picture's height, by the lens (the round's
// own radius twice over; its glow is seen past it). The flash as it stands is 0.35 by this measure (190 px of radius in a picture 1080 px high).
// MEASURED on single stills of the fullest picture, the share of the picture at 230 of 255 or brighter: 0.09 as it stands, 0.44 with 1,
// 0.99 with 2. `pictures`: how many frames it lasts; 3 is the flash's own three, more draws the same rise and fall out longer.
// `late`: how many frames after the hit's own frame it begins (the flash as it stands: 1), so the hit is seen landing before the picture
// goes white. The first numbers for a strip in motion are the director's of 12:51 PM MT: 2, 14 (about half a beat) and 4.
const GIANT = { on: false, wide: 2, pictures: 14, late: 4 }
// The flash's size and strength on picture `i` of `count`: its own three values where there are three, the same line drawn out where more.
const drawnOut = (keys: readonly number[], i: number, count: number): number => {
  if (count <= 1) return keys[1]!
  const t = (i * (keys.length - 1)) / (count - 1), lo = Math.min(keys.length - 2, Math.floor(t))
  return mix(keys[lo]!, keys[lo + 1]!, t - lo)
}
// THE SPARKS OF THE HIT (the director's polish order 10 of 7:58 AM MT, December 4, point 5: the hit seen to land, sparks, the word clear, no
// white-out). On 51.3 the kit's sparks are thrown all at once, back toward him (never toward the word, which stands behind the strike): `lead`
// frames ahead so they stand clear of the flash on its second picture, gone by 51.3+ when the sparks of the strike take over; as the lens sees
// them a spark is about `r` picture px in radius and flies `speed` picture px a second at the kit's slowest (PICKED).
// THROWN FROM THE BEAM'S HEAD, AWAY FROM HIM, FALLING (the picture critic's word of 8:35 AM MT, December 4: the cluster hung above the beam near
// his end and read as motes): they leave the mouth of the bores along the beam's own way, in two fans that keep `split` radians clear of that
// line (the cap and its word lie on it), smaller and hotter, and fall `heavy` times as fast as the kit's, so they are down by the end.
// EACH A SHORT STREAK ALONG ITS PATH (the picture critic's word of 8:48 AM MT, December 4: about fifteen points, no direction told): a spark is
// drawn as long as it flies in `streak` frames (PICKED).
// BRIGHT TO THE END, NONE ACROSS THE CAP (the picture critic's word of 9:00 AM MT, December 4: the strokes of 12326 to 12328 half again as
// bright; none across the cap's orange): they dim more slowly (`glow`), and the two fans leave the head sideways, from square to the beam's way
// (`split`) to `fan` radians back of square, so none flies on over the cap, which lies ahead of the head.
const HIT = { lead: 3, r: 15, speed: 900, fast: [1, 12], big: [0.6, 6], split: Math.PI / 2, fan: 0.5, glow: 0.8, heavy: 3, streak: 2 } as const
// HIS BEAM IN BARS 52 AND 53 (the kit's sheath, a body of the finish helper's own in place of the old tube): the half width of its light and of
// its white-hot core in px, how strong the light is; on each of the breaks (the wreck's beats 52.1, 52.4, 53.1, 53.2, 53.3) it flares: wider by
// `wider`, stronger by `stronger`, gone again in `frames` frames; its ripples run `run` radians a frame down the beam (PICKED).
const SHEATH = { half: 110, core: 26, k: 0.55, breaks: ['52.1', '52.4', '53.1', '53.2', '53.3'], wider: 0.35, stronger: 0.6, frames: 14, run: 0.5 } as const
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
// THE SWING ON THE HITS OF BARS 47 AND 48 (the director's polish order 7 of 4:06 AM MT, December 4, line 2): the meeting point of the beams does
// not creep: on each hit of the track in these two bars (the clock's map: 47.1, 47.3+, 48.1, 48.1+, 48.3) it lunges toward him by `far` of the
// way in `into` frames and is driven back over `back` frames (PICKED). The two shoves of 48.4 and 48.4+ are rows of the table.
const SWING = { hits: ['47.1', '47.3+', '48.1', '48.1+', '48.3'], far: 0.12, into: 3, back: 20, least: 0.07 } as const
function swingAt(n: number): number {
  let lunge = 0
  for (const hit of SWING.hits) {
    const t = n - exact(hit)
    if (t < 0) continue
    lunge += t < SWING.into ? t / SWING.into : Math.max(0, 1 - (t - SWING.into) / SWING.back) ** 2
  }
  return SWING.far * lunge
}
// THE RELEASE, bar 46 (the director's polish order 8 of 5:16 AM MT, December 4, point 1: the beam leaves his hands thick and bright on 46.1;
// where the two beams meet a ball stands that swells and jolts on each of the bar's five hits). The hits are the clock's map of bar 46 (its
// cells "KK...KKK": 46.1, 46.1+, 46.3+, 46.4, 46.4+). On each, within `up` frames and gone again over `down` frames: the ball is `more` times
// larger, it jolts `kick` of the way toward him, and his beam is `wide` times wider and brighter. The old tube cannot be thick where it is
// short (it draws as a round: the three white rounds of bar 47), so through bar 46 his beam is the kit's own band, as in bars 52 and 53: its
// white core is `core` px in half width on 46.1 and by `settle` (first and last), its light `light` cores wide, `k` strong. `root`: the light at his hands, the gathered light of bar 45 carried on: its radius in px
// and how much larger on a hit; it is gone by 47.1. `lamps`: the share of their power the layer's lamps have through the bar.
// THE PALE BLAZE OF 46.1 (the director's word of 7:23 AM MT, December 4, with the arena's measure: floor, rocks, horizon and sky alike went
// white). MEASURED on 11693 with this cell on and off: the floor right of him is whitened by the layer's lamps and the sky by the picture's
// glow on the beam's own white. Both only where the lens stands near the beam (on 46.1 it looks along it, about 9 picture px to a page px at
// the ball; from 46.3+ about 3.4). So by how near the lens is to the ball (`near`, picture px to a page px: nothing below the first, whole
// from the second) the lamps go from the first of `lamps` to the second, and the band, the ball and the light at his hands from whole to
// `cool` as hot. No number of the picture's glow is touched.
// SIZED FOR THE NEAR LENS (the director's polish order 9 of 6:30 AM MT, December 4, point 3: under the camera's near picture of 46.1, which shows
// about 170 px of the page from top to bottom, the beam of order 8 was a white bloom over the right half and he was grey beside it): the core
// is now 28 px across on 46.1, a sixth of that picture's height, and the lamps are held down so the ground and he keep their own colour (PICKED).
const FIRE = { hits: ['46.1', '46.1+', '46.3+', '46.4', '46.4+'], up: 2, down: 16, more: 0.5, kick: 0.05, wide: 0.35, settle: '46.3', core: [14, 14], light: 2.2, k: 0.4, root: { r: 10, more: 0.3 }, lamps: [0.3, 0.08], cool: 0.45, near: [3.6, 5.5] } as const
function fireAt(n: number): number {
  let most = 0
  for (const hit of FIRE.hits) {
    const t = n - exact(hit)
    if (t < 0) continue
    most = Math.max(most, t < FIRE.up ? 0.5 + 0.5 * (t / FIRE.up) : Math.max(0, 1 - (t - FIRE.up) / FIRE.down) ** 2)
  }
  return most
}
// THE CAP RIDES THE BEAM'S HEAD, bars 52 and 53 (the same order, point 3: the beam ends ON something on every frame, never in empty sky).
// While the hull stands the beam ends in it, behind the bores. As the hull comes apart, 52.1 to 52.4, its end and its round head rise to the
// button's cap. Its middle lies on the machine's stand (x, y) and 62 to 68 px over the floor through bars 52 and 53 (MEASURED by the boss
// helper on his head a2b084ca, twenty frames, his word of 5:36 AM MT, December 4). The head of the beam lies UNDER the word, not over it (the
// director's word of 5:36): on the cap's near wall, `near` px before its middle toward him (MEASURED on a still of film frame 12336) and `z`
// px over the floor, under its top face where the word is. `r`: the head's radius there, px, small so its glow stays off the word (PICKED).
const CAP = { near: 62, z: 50, r: 20, from: '52.1', by: '52.3' } as const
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


export const draw: Draw = (at: At, out): void => {
  const n = at.n
  if (n < frameOf('46.1')) return
  // Where his palms are: the hero's cell says it (`palms`, acting's call); while it does not, a place before his middle (PICKED).
  const hero: Cell & { palms?: Where; fist?: Where } = cellOf(heroCell)
  const he = hero.spot?.(at) ?? heroStandIn(n)
  // Bar 54: with the hull's burst his beam goes out. From there this layer draws one thing: the smoke that rises from his hands, thick within half
  // a second, thinning out from 55.3 (the director's orders of 2:35 and 4:31 AM MT, December 4).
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
    // GONE BEFORE THE BORDER (the director's word of 4:31 AM MT, December 4): the smoke thins out from 55.3 and nothing of it stands after the
    // eighth past 55.4, so that the scene's last frame has none and the cut to the fixed frame does not jump on it.
    const thin = 1 - ramp(n, '55.3', '55.4+')
    out.push(shapeOf({ his: null, its: null, ball: null, dome: null, white: null, spark: null, smoke: { ...hands, age, k: k * k * (3 - 2 * k) * thin } }))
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
  const swing = swingAt(n)
  const fire = n < frameOf('47.1') ? fireAt(n) : 0
  const share = swing > 0 || fire > 0 ? Math.max(SWING.least, shareAt(n) - swing - FIRE.kick * fire) : shareAt(n)
  const mid: Spot = { x: mix(palms.x, bores.x, share), y: mix(palms.y, bores.y, share), z: mix(palms.z, bores.z, share) }
  // His beam thins from 50.4 while he has nothing left, and is whole again when he leaves the ground on 51.1.
  const thin = ramp(n, '50.4', '51.1') * (1 - ramp(n, '51.1', '51.1+'))
  // How far apart palms and bores are, and with it the half width of a beam while both push, and the tube's `power` that draws it so wide (the
  // old tube's half width is 62 * (0.35 + 0.65 * power) * (0.25 + 0.75 * open); under a third open it would go dim, so the power narrows it).
  const room = Math.hypot(bores.x - palms.x, bores.y - palms.y, bores.z - palms.z)
  const half = Math.min(NARROW.most, Math.max(NARROW.least, NARROW.share * room))
  // After the hit the beam stays as narrow as the room asks (the picture critic's word of 4:25 AM MT, December 4: with 170 px between palms and
  // bores a whole beam, 124 px across, stood as a hard-edged crescent before the hull); it is whole again as the machine is carried back in bar 52.
  const narrow = Math.max(0, (half / NARROW.most - 0.35) / 0.65)
  const power = (1 - 0.55 * thin) * narrow
  const ride = ramp(n, CAP.from, CAP.by)
  // THE LIFTED HULL (the boss helper's word of 10:19 AM MT, December 4, by the director's ruling that his beam follows it up): where the machine's
  // cell lifts its place over the height it stood at on the hit of 51.3, the beam's head, its round and its sparks rise by as much. While the cell
  // lifts nothing this is 0 and the head stands where it stood.
  const lift = it.z - (machine.spot?.(atOf(frameOf('51.3')))?.z ?? it.z)
  const head: Spot = { x: mix(bores.x, it.x - ux * CAP.near, ride), y: mix(bores.y, it.y - uy * CAP.near, ride), z: mix(bores.z, CAP.z + lift, ride) }
  const end = struggle ? mid : { x: mix(mix(bores.x, it.x, DEEP), head.x, ride), y: mix(mix(bores.y, it.y, DEEP), head.y, ride), z: head.z }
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
  const swell = mix(1, BURST.swell, ramp(n, '51.2', '51.3') ** 2)
  const ball: Ball | null = struggle ? { ...mid, r: size * swell * (1 + FIRE.more * fire), alpha: 1 } : { ...head, r: mix(HEAD.r, CAP.r, ride), alpha: ramp(n, '51.3', '51.3+') }
  // The light at his hands in bar 46: what gathered in bar 45, carried on as the root of his beam.
  const rooted = n < frameOf('47.1') ? 1 - ramp(n, '46.4+', '47.1') : 0
  const spark = rooted > 0 ? { ...palms, r: FIRE.root.r * (1 + FIRE.root.more * fire), k: rooted } : null
  // The dome on 46.1: out from the ball over two beats, thinning as it goes.
  const d = ramp(n, '46.1', '46.3')
  const dome: Ball | null = d < 1 ? { ...mid, z: 0, r: 60 + 520 * (1 - (1 - d) ** 2), alpha: DOME_K * (1 - d) } : null
  // THE FLASH OF 51.3 (FLASH, above): three pictures at the mouth of the bores, from `late` frames after the hit's own; never hidden by the hull.
  // The acted frame is not always a whole number (the contract's word): the picture of the flash is the whole frame it lies in.
  const lit = Math.floor(n - frameOf('51.3') - (GIANT.on ? GIANT.late : FLASH.late) + 1e-6)
  const flash = lit >= 0 && lit < (GIANT.on ? GIANT.pictures : FLASH.r.length) ? lit : -1
  const near = Math.max(0, 1 - FLASH.back / room)
  const strike: Spot = { x: mix(palms.x, bores.x, near), y: mix(palms.y, bores.y, near), z: mix(palms.z, bores.z, near) }
  // Its size is picked as the lens sees it (FLASH.seen, picture px), so a nearer or farther lens leaves the flash the same share of the picture.
  const scale = n >= frameOf('51.3') && n < frameOf('51.3+') ? seenAt(at, strike) : 1
  // THE GIANT WHITE (GIANT, above), on: sized by the lens on every one of its pictures, with no upper bound but its own number.
  const full = Math.max(...FLASH.seen)
  const white: Ball | null = flash < 0 ? null
    : GIANT.on ? { ...strike, r: Math.max(FLASH.least, (drawnOut(FLASH.seen, flash, GIANT.pictures) / full) * GIANT.wide * 540 / seenAt(at, strike)), alpha: drawnOut(FLASH.alpha, flash, GIANT.pictures) }
    : { ...strike, r: within(FLASH.seen[flash]! / scale, FLASH.least, FLASH.most), alpha: FLASH.alpha[flash]! }
  // From 52.1, the lens's first picture of the machine's death, his beam is the hot core in its own light, and it flares on each break.
  let flare = 0
  for (const name of SHEATH.breaks) { const t = n - exact(name); if (t >= 0) flare += Math.max(0, 1 - t / SHEATH.frames) ** 2 }
  // Through bar 46 the same band is his beam, thick and bright as it leaves his hands, and thicker again on each hit.
  const thick = mix(FIRE.core[0], FIRE.core[1], ramp(n, '46.1', FIRE.settle)) * (1 + FIRE.wide * fire)
  const sheath = n < frameOf('47.1') ? { half: thick * FIRE.light, core: thick, k: FIRE.k * (1 + FIRE.wide * fire), phase: n * SHEATH.run } : n >= frameOf('52.1') ? { half: SHEATH.half * (1 + SHEATH.wider * flare), core: SHEATH.core * (1 + SHEATH.wider * flare), k: SHEATH.k * (1 + SHEATH.stronger * flare), phase: n * SHEATH.run } : null

  // Through bar 46 the machine's beam is the same band as his (the picture critic's word of 8:35 AM MT, December 4: one look, no seam).
  const sheathIts = n < frameOf('47.1') && sheath ? { ...sheath, phase: -sheath.phase } : null

  // THE SPARKS OF THE STRIKE (the director's orders of 2:53 and 3:03 AM MT, December 4): from the hit of 51.3 to the hull's burst his beam ends ON
  // the machine, and hot sparks are thrown back from where it strikes, toward him.
  const back = Math.atan2(palms.y - bores.y, palms.x - bores.x)
  // On the hit itself, 51.3 to 51.3+: the sparks of the hit (HIT), all at once.
  const hit = n >= frameOf('51.3') && n < frameOf('51.3+')
  const sparks = struggle ? null : hit
    ? { ...bores, back: back + Math.PI, age: (since(n, '51.3') + HIT.lead) / GRID.fps, k: 1, burst: { streak: HIT.streak / GRID.fps, split: HIT.split, fan: HIT.fan, glow: HIT.glow, heavy: HIT.heavy, fast: within(HIT.speed / (200 * scale), HIT.fast[0], HIT.fast[1]), big: within(HIT.r / (6 * scale), HIT.big[0], HIT.big[1]), life: (frameOf('51.3+') - frameOf('51.3') + HIT.lead) / GRID.fps } }
    : { ...head, back, age: since(n, '51.3') / GRID.fps, k: ramp(n, '51.3+', '52.1') }

  // How near the lens stands to the ball through bar 46 (FIRE.near, picture px to a page px at the ball: none at the first, whole at the second).
  const close = n < frameOf('47.1') ? within((seenAt(at, mid) - FIRE.near[0]) / (FIRE.near[1] - FIRE.near[0]), 0, 1) : 0
  out.push(shapeOf({ his, its, ball, dome, white, sheath, sheathIts, spark, sparks, lamps: n < frameOf('47.1') ? mix(FIRE.lamps[0], FIRE.lamps[1], close) : 1, cool: mix(1, FIRE.cool, close) }))
}
