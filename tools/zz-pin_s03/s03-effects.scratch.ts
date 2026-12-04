// SCRATCH, UNREAD (orders 715 and 716, December 4, 2026). It would replace src/scenes/pinball/s03/effects.ts (md5 20de281cc7ad56d5a07a938263efaf65). It is imported by nothing and lies outside src. Below this line the file is the fifth firehouse trial as drawn in scratch (md5 38e349f48a81e752b523ae815f462648 on my machine) with eight older comments shortened, the code equal: the star at his point small and steady, each thump lit by small bursts over the leaf's lower edge on its frame and the next, the flare at the kit's full level (T112 mm). It needs the hero trial beside it, the parts kit handing the same push, and the lens file with the lift (T112 nn, oo).
// PINBALL SCENE, FIRED (shots 3.1 to 3.3), the effects layer, by pin_s03: which effect of the kit is called on which frame, and how far. The effects are the
// effects helper's; this file says which, when and with what. A plain function of n; no memory. Everything of the world (steam, fire, embers, the
// scorch) is handed the take's true seconds, so it slows with the film; the pointer's ring and the click's ring of light are his and run on n.
import { FPS } from '../clock'
import { BALL, FLIP, FLIP_REACH, TIER_Y, floorZ, table } from '../../../table/layout'
import type { Draw } from '../contract'
import * as fx from '../kit/fx'
import { at, fall, leafLandAt, named, since, within, ballAt, rateAt, timeAt, trackAt } from '../kit/s03-names'
import { houseGrit, ringBefore, ringSign } from '../switches'
import { FLIPPER_ID, FLIPPER_INDEX, jabAt, joltAt, pointSeen, shovesAt, tipOnAt } from './hero'
import * as parts from '../kit/table-parts'
import { flipperDeg } from '../kit/table-parts'

const GLOW = 0.6 // balls over the floor the click's glow sits at: on the flipper's top
// The leaf's blows on him, in order, and the lintel the dust falls from (balls: across the bay's mouth, down the Street, above the floor).
const HAMMER = ['slam', 'thump1', 'thump2', 'squeeze'] as const
const LINTEL = { x0: 4.4, x1: 5.7, y: 3.7, up: 1.5 }
const JAMB = { x: 4.45, up: 0.5 } // the plate's face at the left jamb, across in balls, and how high over the floor the flash stands
const CROWN = { back: 0.3, fore: 0.1, up: 1.02, grind: 0.35, low: 0.9, rim: 0.6, near: 0.35, sink: 0.3 } // where the leaf meets his crown: balls before his middle (toward the lens) and over his glass's foot; `back`: the landing's sparks on the floor behind him
// EACH BLOW'S LIGHT DIES OVER ALL THE FRAMES TO THE NEXT BLOW (rulings T112 j 2, n 3): the share of the blow's own light left on each frame since
// it; set so that two pictures six frames apart are never lit alike between two blows (the thumps lie eight apart). The kit's flare dies by the
// square (KIT: its share on the frame after its own, the most its `light` takes, the life it is asked for the tail); the tail asks the kit's
// full light and takes the flare itself down, so that the flash is a flash on its own frame and the three after and a dying ember after that.
const TAIL = [1, 0.92, 0.84, 0.76, 0.64, 0.48, 0.32, 0.16] as const
const KIT = { next: 0.7, most: 4, life: 24 }
// THE GLOW OF THE TWO THUMPS: the power of the light the house's front takes on the blow's own frame (the kit's `light` times its flare's level);
// thump 2 more than thump 1. By measure (8:50 AM MT December 4, the lens's view 07, every frame): one of power lifts the picture's mean by 7 of
// 255, and between two blows the picture six frames on differs by 17 and over only if the light has fallen by 1.7 of power in two frames.
const THUMP_GLOW = [0, 0, 0, 0] as const
// The tail's ember is a light BEHIND AND ROUND HIM, nothing of it over his glass (ruling T112 o 4: the blow's wash does not go over his glass; the
// kit's `around` with `wash`), wide enough that the house's front takes its light (the kit's reach goes with the size).
// SPARKS WHERE LEAF AND CROWN GRIND WHILE HE SHOVES (ruling T112 n 3): a burst for each shove, born on its first frame, larger with each shove.
const GRIND = [0.2, 0.2, 0.2] as const
const GRIND_LIFE = 2
const EMBER = 2.2 // the size of the tail's light round him
// GRIT SHAKEN OUT OF THE DOORWAY'S HEAD BY EACH BLOW (ruling T112 q 2, brief 704), falling through the mouth for all the frames to the next blow:
// the wall's face before the wall's middle and the head's height over the floor, in balls; how far a grain falls (short of his arrow: none across
// it); how much each blow shakes loose (the later the more: ruling T112 n 3). ITS OWN SWITCH, houseGrit (../switches, wiring's): off, nothing of it.
const HEAD = { fore: 0.35, up: 1.12, drop: 0.5, half: 0.42, level: [1, 1.4, 2, 2] } // `half`: half the width it is shaken from, about his middle: inside the doorway's posts, so that none falls outside them
// The effects' kit 0666759f and later (it brought the flipper's streak, a burst's height and the glow's wash together with `snuff`).
const KIT_NEW = 'snuff' in fx
// The house's ladder (rulings T75 d, T94 h 3): the leaf's landing, the two thumps, houseOut: each larger, houseOut's the largest of the firehouse.
// Set by measure in the low view under the leaf (the lens's view 07; 8:12 AM MT December 4, every frame drawn, the lift of the picture's mean on
// the blow's own frame): the slam 5.1, the landing 9.5, thump 1 12.1, thump 2 15.2, houseOut 18.5, the kick 26.5. As it stood (lights 1, 1, 1, 1.3,
// the flash 0.85 of a ball up and hidden in the low view) thump 1 showed no flash at all.
// The bursts over the leaf's lower edge on a thump (T112 mm 2): each burst's place across the table in balls, its size (a share of the kit's burst)
// and the frames it lives: all are there on the blow's own frame, the ones of two frames on the next too, so the second frame has less than the
// first and the frame after that has none (a burst carries its own warm light on what stands by it: the jambs, the stone round the mouth).
// `mid`: the doorway's middle, about which the leaf lies skewed; `back`, `up`: the leaf's foot behind his middle and over his glass's foot, balls;
// `clear`: the sparks are born that far round the place, so they lie ragged along the edge; `more`: how much larger with each blow.
const EDGE = { at: [[4.5, 0.16, 2], [4.74, 0.1, 1], [5.0, 0.12, 2], [5.33, 0.1, 1], [5.6, 0.14, 2]] as const, mid: 5.05, back: 0.18, up: 0.97, clear: 0.14, more: [0, 0.8, 1, 1.25] as const }
// How the leaf lies skewed on a frame, radians (the parts kit's own reckoning; a kit without the word: level).
const leafSkew = (n: number): number => (parts as { houseDoor?: (n: number) => { skew: number } }).houseDoor?.(n).skew ?? 0
// How bright a thump's flare itself is, of the kit's 1: all of it (T112 mm 2 lets the flare's pale middle stand on a blow).
const FLARE = 1
const BLOWS = [{ size: 0.5, light: 0.1, rim: 0.15 }, { size: 0.6, light: 0.3, rim: 0.2 }, { size: 0.7, light: 0.3, rim: 0.28 }, { size: 0.8, light: 0.3, rim: 0.36 }] as const
// HOW LONG EACH BLOW'S LIGHT LIVES: to the next blow's own frame and no shorter (ruling T112 j 2: the leaf's colour changes only with a cause seen).
// The film joins lights when there are too many, so a light of mine that is born or dies between two blows turns the leaf on his crown from
// orange-red to pale tan in one frame (SEEN 7:58 AM MT December 4: with my lights out it is tan on every frame). Each light now dies on the next blow.
const blowLife = (i: number): number => { const e = HAMMER[i]!, next = HAMMER[i + 1]; const from = e === 'slam' ? leafLandAt() : at(e); return Math.max(4, (next ? at(next) : at('kick')) - from) }
const SLAM_LIGHT = 0.05 // the slam's flash lifts the picture least of the house's blows: each blow after it is harder by measure (ruling T94 h 3)
const BANK = { size: 0.5, frames: 6 } // the left slingshot's kick: a slingshot's crack, as sequence 4 calls it on (its E.crack and E.blow)
const STREAK = 4 // frames the click's streak along the flipper's flank lives (the effects kit's own life for it)
const SIGN_RING = 8 // frames the ring on the sign flickers on from the click before it is held (sequence 4's E.flicker)
// Sequence 4's kit, asked softly: the sign's place is its measure; a tree without the file draws no ring on the sign.
const firedSign = Object.values(import.meta.glob<{ firedSign?: () => { c: [number, number, number]; w: number; h: number } }>('../kit/standin-s04.ts', { eager: true }))[0]?.firedSign
const SPARK = 14 // frames a blow's sparks are called for
const FULL_SPEED = 36 // balls a second: his speed at 10 of 10
const LEAN = 0.3 // of a true frame between two places of his fire's tail

export const FX = {
  steamClear: 6, // frames the steam takes to clear after the kick
  coalUnder: 0.15, // HIS FIRE FOLLOWS HIS SPEED as the picture shows it (ruling T67 c), in shares of his full speed: under this he is a coal no larger than he is,
  flameFrom: 0.6, // from this his fire stands whole; between the two it rises with his speed
  clickRing: 8, // frames of the click's burst and of its glow on the flipper (the effects kit's own life for both): done before the next sequence
  shake: 6, // frames a thump shakes the lens (for the lens builder: the shake rides on the two thumps only)
  flash: 8, // frames a red flash of the firehouse's windows and lamps takes to die: on the slam and on each thump (rulings 4, N)
  flickerTo: 0.9, // it is lit more often and brighter as the click nears, and solid only on the click's own frame (rulings T66 i, T67 b; SEEN at 0.5 throughout: dark 8 frames running)
  flicker: 0.35 // how far the pointer's ring is lit while it only flickers on the flipper, before his point is on it (ruling T34, point 2)
}
// The four things of the scene that break or burn can each be switched off alone (order 679, point 5). Sequence 3 has none of the four: the sign
// You're Fired does not burn here (it catches fire in shot 4.3); the fire of this sequence is on the ball.
export interface FxCalls {
  steam: { level: number; seconds: number } // from the firehouse's eaves, rising through the hold, cleared at the kick
  fire: { on: boolean; level: number; seconds: number; lean: [number, number]; speed: number } // the burning ball: true seconds since it caught, the way the flames lean (against his way), his speed
  scorch: { on: boolean; from: number; to: number; left: number } // the scorch trail on the floor: his way from the frame `from` to the frame `to`; `left` 1 to 0 as it dies away
  embers: { on: boolean; seconds: number } // embers off him in shots 3.2 and 3.3; they hang as the film slows
  rate: number // the film's rate: 1, down to a tenth in the one slow motion
  // The pointer's ring round the flipper, the orange outline of the active Email field, 0 to 1. It FLICKERS on the flipper from the first picture of the
  // one view (the kick) until his point is on the flipper: those flickers sit behind the switch ringBefore (rulings 4, M). From the frame his point is
  // on the flipper it is the first click's own ring, behind no switch: lit, and bursting outward at the click.
  ring: { id: string; level: number; state: 'off' | 'flicker' | 'lit' | 'burst' }
  clickRing: { on: boolean; k: number; from: [number, number, number] } // the ring of light over the glass from his tip: k 0 to 1 as it runs out
  shake: number // 0 to 1, for the lens: on the two thumps only
  flash: number // 0 to 1, the red flash of the firehouse's windows and lamps: on the slam's own frame and on each thump; the house's body does not move
}
/** The frame the pointer's ring begins to flicker on the dead right flipper: the top wall's own frame, so the place he is falling to is marked through
 *  the whole fall (ruling T92 c); never later than his point is on it. */
export const ringOnAt = (): number => Math.min(tipOnAt(), at('wall'))
/** The effects called on frame n of the scene. */
export function fxAt(n: number): FxCalls {
  const b = ballAt(n), kick = at('kick'), click = at('click')
  const lit = n >= kick, held = within(n, 'slam', 'kick')
  const c = ballAt(click), jab = jabAt()
  // CAUSE BEFORE EFFECT (rulings T66 i, j, T67 b): the flipper is dark until his point is on it; the ring flickers under his tip while he holds it
  // there; he jabs and the light over his glass snaps on; on the click's own frame the flipper's ring goes solid and bursts.
  const state = n >= click ? 'burst' : n >= ringOnAt() && ringBefore ? 'flicker' : 'off'
  const shown = (b.speed * rateAt(n)) / FULL_SPEED
  return {
    steam: { level: held ? (since(n, 'slam') + 1) / (kick - at('slam')) : fall(since(n, 'kick'), FX.steamClear), seconds: Math.max(0, timeAt(n) - timeAt(at('slam'))) },
    fire: { on: lit, level: Math.min(1, Math.max(0, (shown - FX.coalUnder) / (FX.flameFrom - FX.coalUnder))), seconds: lit ? timeAt(n) - timeAt(kick) : 0, lean: b.speed > 0 ? [-b.vx / b.speed, -b.vy / b.speed] : [0, 0], speed: b.speed },
    // THE TRAIL ENDS AT try3Land, where his fire falls with his speed, and begins again with his fire on click1 (ruling T101 a): to his landing it is
    // his way from the kick; from his landing it grows no more and dies away over the frames of his roll; from the click it is his way from the click
    // (sequence 4 goes on with that same call).
    scorch: n >= click ? { on: true, from: click, to: n, left: 1 } : { on: lit, from: kick, to: Math.min(n, at('land')), left: n < at('land') ? 1 : Math.max(0, 1 - (n - at('land')) / Math.max(1, click - at('land'))) },
    embers: { on: n >= at('sling'), seconds: Math.max(0, timeAt(n) - timeAt(at('sling'))) },
    rate: rateAt(n),
    ring: { id: FLIPPER_ID, state, level: state === 'burst' ? fall(since(n, 'click'), FX.clickRing) : state === 'flicker' ? FX.flicker + (FX.flickerTo - FX.flicker) * Math.min(1, (n - ringOnAt()) / Math.max(1, click - ringOnAt())) : 0 },
    clickRing: { on: n >= jab && n < jab + FX.clickRing, k: Math.min(1, Math.max(0, (n - jab) / FX.clickRing)), from: [c.x, c.y, c.z] },
    shake: held ? Math.max(fall(since(n, 'thump1'), FX.shake), fall(since(n, 'thump2'), FX.shake)) : 0,
    flash: held ? Math.max(fall(since(n, 'slam'), FX.flash), fall(since(n, 'thump1'), FX.flash), fall(since(n, 'thump2'), FX.flash)) : 0
  }
}

// THE CALLS, MADE: each effect of the kit (kit/fx.ts, the effects helper's) with what this sequence hands it. The kit draws; this file only calls.
// A call the kit has as a stand-in (the ring, the click's light) draws nothing today and need not change when it is built.
// The right Street flipper's own outline box, in balls, a hair wider than the flipper, flat on its top face, turned about its middle as the flipper
// hangs on frame n (the box the kit's ring is laid round).
const PAD = 0.1
const flipperBox = (n: number): fx.Box => {
  const f = table.flippers[FLIPPER_INDEX]!, a = (trackAt(`flipper.${FLIPPER_INDEX}`, n) * Math.PI) / 180
  const tip = [f.pivot[0] - FLIP_REACH * Math.cos(a), f.pivot[1] + FLIP_REACH * Math.sin(a)], mid = [(f.pivot[0] + tip[0]!) / 2, (f.pivot[1] + tip[1]!) / 2]
  const w = FLIP_REACH + 2 * FLIP.radius + 2 * PAD, h = 2 * FLIP.radius + 2 * PAD
  return { x: mid[0]! - w / 2, y: mid[1]! - h / 2, w, h, z: floorZ(2), turn: Math.atan2(tip[1]! - f.pivot[1], tip[0]! - f.pivot[0]) }
}
// The film frame (not whole) on which the take's true seconds read `t`, searched between the scene's start and frame n (the true seconds only grow).
const frameAtTime = (t: number, n: number): number => {
  let lo = n - 4 * FPS, hi = n
  if (timeAt(lo) >= t) return lo
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (timeAt(mid) < t) lo = mid; else hi = mid }
  return (lo + hi) / 2
}
export const draw: Draw = (c, out) => {
  const n = c.n, f = fxAt(n), ball = ballAt(n), click = at('click')
  // Where he was `back` TRUE frames ago: through the slowed stretch the film's frames pile up on one place, and a fire told where he was by the film's
  // frames stays burning there after he has left. On the take's true seconds his flames lean back along the way he came, at the world's speed.
  // The kit lays his fire along the places `was` gives; a whole frame apart at his speed they lie 0.6 balls apart and the fire's tail stands where he
  // has left. `LEAN` of a true frame apart they lie close behind him: the fire rides on him and leans back along his way.
  const wasAt = (m: number): fx.Was => (back) => ballAt(frameAtTime(timeAt(m) - (back * LEAN) / FPS, m))
  const was = wasAt(n)
  const clock = timeAt(n) * FPS // the take's slowed clock, in frames: flames, steam and lamps run on it (ruling R8)
  // NO STEAM at the eaves (struck: nothing pale is laid on the brick without a
  // cause the eye sees). `steam` stays in fxAt for the sound's hiss alone; nothing of it is drawn.
  // The red flash of windows and lamps on the slam and the thumps is the table-lights kit's (all, called in the table cell): no lamp call here.
  // He burns from the bang on, and his fire draws the scorch trail where he rolls.
  // HIS FIRE FOLLOWS HIS SPEED (ruling T67 c): the kit's own doing inside fx.burn (a coal no larger than he while he is slow in the picture, the
  // whole fire when he flies; the burst of catching whole from houseKick's own frame, T75 e). `fire.level` says the same for the tests and the sound.
  if (f.fire.on) fx.burn(out, { n, clock, ball, was, lit: f.fire.seconds * FPS })
  if (f.scorch.on) fx.scorch(out, { was: wasAt(f.scorch.to), frames: f.scorch.to - f.scorch.from, left: f.scorch.left })
  // The pointer's ring round the flipper: flickering from the kick, lit while his point is on the flipper, bursting outward at the click. The click's
  // ring of light over the glass.
  // ON THE CLICK: A STREAK ALONG THE FLIPPER'S FLANK, four frames, dying (ruling T112 e: the burst's
  // ring lay over his arrow on click1 and the frame after): no loop that can cross him.
  // (On a base whose kit has no streak the burst stands as it stood: KIT_NEW.)
  if (f.ring.state === 'burst' && KIT_NEW) { if (since(n, 'click') < STREAK) fx.flipperRing(out, { flipper: FLIPPER_INDEX, deg: flipperDeg(FLIPPER_INDEX, n), state: 'streak' as 'burst', k: since(n, 'click') / STREAK, n, of: 'click' }) }
  else if (f.ring.state !== 'off' && f.ring.level > 0) fx.flipperRing(out, { flipper: FLIPPER_INDEX, deg: flipperDeg(FLIPPER_INDEX, n), state: f.ring.state, k: f.ring.state === 'burst' ? since(n, 'click') / FX.clickRing : f.ring.level, n, of: f.ring.state === 'flicker' ? 'before' : 'click' })
  // The click's glow, on the flipper at the place under him where he strikes it.
  if (f.clickRing.on) fx.clickLight(out, { at: { x: f.clickRing.from[0], y: f.clickRing.from[1], z: floorZ(2) + GLOW }, age: n - jabAt() })
  // Sparks where the leaf's foot meets his crown on the leaf's landing (there only, no flame on the floor)
  // and where he strikes the top wall (ruling T40): each a blow, fullest on its own frame.
  const door = ballAt(at('slam')), wall = ballAt(at('wall')), sling = ballAt(at('sling'))
  if (n - leafLandAt() >= 0 && n - leafLandAt() < blowLife(0)) fx.sparks(out, { id: 0, at: { x: door.x, y: door.y - CROWN.back }, age: n - leafLandAt(), size: 0.3, frames: blowLife(0), clear: 0.5 })
  if (since(n, 'wall') >= 0 && since(n, 'wall') < SPARK) fx.sparks(out, { id: 1, at: { x: wall.x, y: wall.y - 0.5 }, age: since(n, 'wall'), quick: 3 })
  // A blow's flash (in the picture on its own frame and the next: the law of two frames): the right slingshot's crack and the top wall's blow.
  fx.blow(out, { id: 0, at: { x: sling.x + 0.5, y: sling.y, z: floorZ(2) + GLOW }, age: since(n, 'sling') })
  fx.blow(out, { id: 1, at: { x: wall.x, y: wall.y - 0.5, z: floorZ(2) + GLOW }, age: since(n, 'wall') })
  // On the slam he strikes the Student Loans plate at the bay's left jamb (ruling T59 f): the blow's flash and the dust there too, laid to rise over
  // his far rim (the touch itself is on his far side from the lens).
  // ONE flash, a thing at his left rim on the plate and no lift of the whole picture (rulings T70 c, T75 d: the kit's `light` 0.3).
  // It holds four frames and more, so a picture of the film carries it, and its sparks are born where he hits, at his left rim (ruling T88 D 2).
  fx.blow(out, { id: 7, at: { x: door.x - 0.5, y: door.y, z: floorZ(2) + JAMB.up }, age: since(n, 'slam'), size: 0.7, level: 1.2, light: SLAM_LIGHT, frames: 8 })
  if (since(n, 'slam') >= 0 && since(n, 'slam') < 8) fx.sparks(out, { id: 2, at: { x: door.x - 0.5, y: door.y }, age: since(n, 'slam'), size: 0.5, frames: 8, clear: 0.1 })
  // The leaf's landing, each thump and the last blow: a flash where its foot strikes him, larger with each (ruling T41 e); the kick's own flash.
  // EACH BLOW SHOWS AT THE PLACE IT LANDS (ruling T112 b): a bright rim on his glass on the blow's own frame and the three after, dying, more with
  // each blow; its light lives on, all but out, to the next blow (blowLife).
  // AT HIS CROWN, not over it: the flash, the rim and the sparks are
  // laid where his glass is drawn on this frame (the take's place with the jolt and his shove), on its top.
  const j = joltAt(n), glass = { x: ball.x + j[0] / BALL, y: ball.y - j[1] / BALL, z: ball.z + j[2] / BALL }
  const crown = { x: glass.x, y: glass.y + CROWN.fore, z: glass.z + CROWN.up }
  // (Handed by name, not written in the call: the height of a burst and the glow's `wash` are words of the effects' kit 0666759f; a kit without
  // them takes the rest.)
  // THE STAR IS WHERE HIS POINT IS (T112 gg 2; the critic's read of the third draw, 11:02: on four frames his point was aimed aside of it): on his
  // glass's rim along his point as the lens sees it on this frame, so a thump that throws his point round carries the star with it. Outside the
  // hold: his crown.
  const way = pointSeen(c, CROWN.rim, CROWN.near, CROWN.sink)
  const grind = way ? { x: glass.x + way[0], y: glass.y - way[1], z: glass.z + 0.5 + way[2] } : { x: glass.x, y: glass.y + CROWN.grind, z: glass.z + CROWN.low }
  HAMMER.forEach((e, i) => {
    const from = e === 'slam' ? leafLandAt() : at(e), age = n - from, life = blowLife(i)
    if (age < 0 || age >= life) return
    fx.glassRing(out, { ball: glass, k: BLOWS[i]!.rim * Math.max(0.02, 1 - age / 4) })
    // The shove that follows this blow: its sparks from the frame he first rises.
    let start = -1
    for (let m = from + 1; m < from + life && start < 0; m++) if (shovesAt(m)) start = m
    // (one burst died before the shove's top) a new burst every second frame of the shove, each four frames long,
    // so that they fly as long as he grinds, to his top.
    if (start >= 0) for (let b = 0; start + 2 * b < from + life; b++) {
      const born = start + 2 * b
      if (n >= born && n < born + GRIND_LIFE) fx.sparks(out, { id: 10 + 4 * i + b, at: grind, age: n - born, size: GRIND[Math.min(i, GRIND.length - 1)]!, frames: GRIND_LIFE, clear: 0 })
    }
    // THE THUMP'S LIGHT (T112 mm 2): small bursts spread over the leaf's lower edge where it sits on him, uneven in size and spacing,
    // larger from thump to thump, each warming the jambs; they live on the thump's frame and the one after, fewer on the second.
    // None starts over his arrow: all start on the leaf's edge, behind the top of his glass.
    if (i > 0) {
      const skew = Math.tan(leafSkew(n))
      EDGE.at.forEach(([x, size, life], k) => { if (age < life) fx.sparks(out, { id: 40 + 8 * i + k, at: { x, y: glass.y - EDGE.back, z: glass.z + EDGE.up - (x - EDGE.mid) * skew }, age, size: size * EDGE.more[i]!, frames: life, clear: EDGE.clear }) })
    }
    const whole = Math.floor(age + 1e-6)
    if (houseGrit) fx.dust(out, { id: 30 + i, from: { x0: ball.x - HEAD.half, x1: ball.x + HEAD.half, y: ball.y - 0.2, z: floorZ(2) + HEAD.up }, age, grit: true, level: HEAD.level[i]!, drop: HEAD.drop, frames: life })
    // The landing (its light is small) and a blow with under eight frames to the next: the kit's own dying.
    if (i === 0 || life < TAIL.length) { fx.blow(out, { id: 2 + i, at: crown, age, size: BLOWS[i]!.size, light: BLOWS[i]!.light, level: FLARE, frames: life }); return }
    // A thump: the flash at his crown, with no light of its own, and the glow round him that carries the light down to the next blow.
    fx.blow(out, { id: 2 + i, at: crown, age, size: BLOWS[i]!.size, light: THUMP_GLOW[i]! > 0 ? 0 : BLOWS[i]!.light, level: FLARE, frames: life })
    if (!(THUMP_GLOW[i]! > 0)) return
    const kit = whole < 1 ? 1 : KIT.next * Math.pow((1 - age / KIT.life) / (1 - 1 / KIT.life), 2)
    const glow = { id: 20 + i, at: { x: glass.x, y: glass.y, z: glass.z + 0.5 }, age, size: EMBER, around: true, wash: 1, light: KIT.most, level: (THUMP_GLOW[i]! * TAIL[Math.min(whole, TAIL.length - 1)]!) / (KIT.most * kit), frames: KIT.life }
    fx.blow(out, glow)
  })
  // The kick's flash stands BEHIND him, at the door's foot (ruling T88 D 3): on houseKick's own picture he is the whitest thing before it.
  fx.blow(out, { id: 6, at: { x: ballAt(at('kick')).x, y: TIER_Y[2]! + LINTEL.y, z: floorZ(2) + GLOW }, age: since(n, 'kick'), size: 1.2 })
  // NO DUST on the brick (SEEN on the firehouse's every frame at 5:48 AM MT December 4: the lintel's dust stood as a pale smudge on the wall over the
  // mouth, the fault the steam was struck for): the leaf itself, leaning out over his crown, is the thing that is seen to strike.
  // THE FLIPPER'S BAT and the left slingshot's kick (rulings T92 c, T94 c, g): the click's flash stands on the click's frame and the next; the kick's
  // flash at his rim on the side he strikes with, on the take's own frame (the frames after it are sequence 4's).
  // The kick's flash is sequence 4's own call, begun here on its first frame (the same place, size and life, so the
  // three dying frames after the border are the same flash).
  if (named('bank')) { const k = ballAt(at('bank')); fx.blow(out, { id: 0, at: { x: k.x, y: k.y, z: k.z + 0.5 }, age: since(n, 'bank'), size: BANK.size, frames: BANK.frames }) }
  // HE CALLS HIS SHOT (ruling T91 A 4): the pointer's ring stands on the sign You're Fired from the click's own frame, flickering on, then held; it
  // goes on in sequence 4 by the same call. The sign's box is sequence 4's (kit/standin-s04.ts): read where the tree holds that file, else no ring.
  if (ringSign && firedSign && n >= click) {
    const g = firedSign(), d = n - click
    fx.ring(out, { round: { x: g.c[0] - g.w, y: g.c[1] - g.h, w: g.w * 2, h: g.h * 2, z: g.c[2] }, state: d < SIGN_RING ? 'flicker' : 'lit', k: d < SIGN_RING ? d / SIGN_RING : 1, n })
  }
}
