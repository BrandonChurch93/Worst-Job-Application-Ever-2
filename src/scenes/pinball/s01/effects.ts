// PINBALL SCENE, sequence 1 HIRED, the effects layer: which effect of the effects helper's kit (kit/fx.ts) on which frame. Owner: pin_s01.
// A plain function of the frame; frames are counted from names of the take. Every call stands alone: leave one out and that thing alone is off.
// As the kit stands (25938b76) the ring, the door's streaks, his glass's ring of light, the gold and the coins are stand-ins that draw nothing yet;
// the sparks are real. A call need not change when its effect is built.
import { FLIP, FLIP_REACH, floorZ, table } from '../../../table/layout'
import type { Draw } from '../contract'
import * as fx from '../kit/fx'
import { ballAt } from '../kit/path'
import { doorRate, doorTurn, flipperDeg } from '../kit/table-parts'
import { STREET_FLIPPER } from './hero'
import { ringBefore } from '../switches'
import { f, since } from './table'

// NAMED NUMBERS (frames).
export const FX = {
  // THE RING ON THE RIGHT STREET FLIPPER (rulings 2, T18): it wakes on the take's name ringStreet (lampPlate + 9, the pinball builder's), flickers
  // this long and dies before lampStreet. His tip is over the flipper 19 frames after lampPlate (measured), the middle of the ring. Flicker only: the
  // flipper does not lift. Behind the scene's switch ringBefore (the lead's ruling, 2:20 AM MT Dec 4).
  streetRing: 20,
  // THE SLINGSHOT'S SPARKS (the director, 2:51 AM MT Dec 4, on planner A's reading): at their fullest on sling1's own frame and the one after,
  // past their peak and thinning by doorStrike, then the second moving thing through the turns, to the throw (T30 point 5). The kit's burst opens
  // slowly from a point, so the age given to it runs ahead: it opens `slingLead` frames old, rushes `slingRush` frames on within about `slingSettle`
  // frames, and from there drifts at `slingDrift` of the film's rate, so that its last embers go out at the throw.
  slingLead: 5,
  slingRush: 14,
  slingSettle: 2.5,
  slingDrift: 0.55,
  // The struck wing's sparks open this many frames old, so that they are seen leaving the wing on the strike's own frame (T30 point 3), and live
  // this long; this many coins burst from the door on each of its turns.
  wingLead: 2,
  wingSparks: 24,
  coins: 5,
  // The drum of light dies this many frames after the throw (the effects helper's word, 2:57 AM MT Dec 4); the way he leaves by is read off the
  // take over this many frames from the throw.
  drumAfter: 10,
  wayFrames: 2
}
const DEG = Math.PI / 180
// A flipper's own outline box in balls, as it hangs on this frame (the table-parts kit gives its angle).
const flipperBox = (fl: typeof STREET_FLIPPER, n: number): fx.Box => {
  const a = flipperDeg(fl.index, n) * DEG
  const dir = fl.side === 'left' ? 1 : -1
  const tip = [fl.pivot[0] + dir * FLIP_REACH * Math.cos(a), fl.pivot[1] + FLIP_REACH * Math.sin(a)]
  const wide = FLIP.radius + FLIP.tip
  return { x: (fl.pivot[0] + tip[0]!) / 2 - FLIP_REACH / 2, y: (fl.pivot[1] + tip[1]!) / 2 - wide / 2, w: FLIP_REACH, h: wide, z: floorZ(fl.tier), turn: Math.atan2(tip[1]! - fl.pivot[1], tip[0]! - fl.pivot[0]) }
}
const door = table.holds.find((h) => h.id === 'corporate.revolving')!
const clamp = (v: number): number => Math.max(0, Math.min(1, v))
// The door's rim, in balls a second: the table-parts kit's one door (the take's track, seated on him).
const rimSpeed = (n: number): number => doorRate(n) * door.r

export const draw: Draw = (a, out) => {
  const n = a.n
  const ball = ballAt(n)
  // SHOT 1.1: under his passing point the ring flickers on the right Street flipper and dies. He does not notice. Behind the switch ringBefore.
  const street = since('ringStreet', n)
  if (ringBefore && street >= 0 && street < FX.streetRing) {
    // It stutters on through the first half of its life and dies flickering out through the second: he did not get hold of it.
    const k = street / FX.streetRing
    fx.ring(out, { id: 1, round: flipperBox(STREET_FLIPPER, n), state: k < 0.5 ? 'flicker' : 'out', k: k < 0.5 ? k * 2 : k * 2 - 1, n, of: 'before' })
  }
  // SHOT 1.3: the left slingshot's kick. Its sparks burst on the blow's own frame and drift, thinning, while he is in the door, to the throw.
  if (since('sling1', n) >= 0 && since('doorThrow', n) < 0) {
    const struck = ballAt(f('sling1'))
    const s = since('sling1', n)
    fx.sparks(out, { id: 1, at: { x: struck.x, y: struck.y }, age: FX.slingLead + FX.slingRush * (1 - Math.exp(-s / FX.slingSettle)) + FX.slingDrift * s })
  }
  // The door is seen to start on the strike's own frame (T30 point 3): sparks leave the struck wing.
  if (since('doorStrike', n) >= 0 && since('doorStrike', n) < FX.wingSparks) {
    const struck = ballAt(f('doorStrike'))
    fx.sparks(out, { id: 2, at: { x: struck.x, y: struck.y }, age: FX.wingLead + since('doorStrike', n) })
  }
  // SHOT 1.3, THE DOOR (T21, T30, T30 b, the director's mails of 2:51 AM): it stands whole and sharp until he strikes it. From the strike's own
  // frame the effects kit's one call draws the drum of light round the post with its head AT HIM and its tail behind him (a third of the round, two
  // thirds, nearly closed by the turns), his light on the wing at his back and, less, on the wing ahead, the struck wing's flash, and the drum torn
  // open on the side he leaves by, dying `drumAfter` frames after the throw.
  const struck = since('doorStrike', n)
  const thrown = since('doorThrow', n)
  const was = (k: number) => ballAt(n - k)
  if (struck >= 0 && thrown < FX.drumAfter) {
    const at = { x: door.c[0], y: door.c[1], z: floorZ(door.tier) }
    const out0 = ballAt(f('doorThrow'))
    const out1 = ballAt(f('doorThrow') + FX.wayFrames)
    fx.doorStreaks(out, { at, ball, was, turned: (doorTurn(n) - doorTurn(f('doorStrike'))) / DEG, rate: rimSpeed(n), n, since: struck,
      ...(thrown >= 0 ? { thrown, way: { x: out1.x - out0.x, y: out1.y - out0.y } } : {}) })
  }
  // HIS GLASS is the one bright thing the eye follows round, and it smears along its round (T30 point 2: a trail, he is not stretched).
  if (struck >= 0 && thrown < 0) {
    const k = clamp(struck / (f('doorThrow') - f('doorStrike')))
    const at = { x: door.c[0], y: door.c[1], z: floorZ(door.tier) }
    fx.glassRing(out, { ball, k: 1, was })
    fx.goldFlood(out, { from: { x: door.c[0] - door.r, y: door.c[1] - door.r, w: door.r * 2, h: door.r * 2, z: floorZ(door.tier) }, k })
    ;(['doorTurn1', 'doorTurn2', 'doorTurn3'] as const).forEach((turn, i) => {
      if (since(turn, n) >= 0) fx.coins(out, { id: i + 1, at, age: since(turn, n), count: FX.coins })
    })
  }
  // NO RING ON THE LEFT CORPORATE FLIPPER (rulings 3 point 1, T30 c point 3): its tip comes into the frame 3 frames before he clips it, too late
  // for the echo to be lit, so the echo is left out of the shot. The tip is still knocked limp (the table-parts kit).
}
