// PINBALL SCENE, sequence 1 HIRED, the effects layer: which effect of the effects helper's kit (kit/fx.ts) on which frame. Owner: pin_s01.
// A plain function of the frame; frames are counted from names of the take. Every call stands alone: leave one out and that thing alone is off.
// Every effect here is drawn by the kit today (the ring, the sparks, the door's drum, his glass's ring) or passed through it from the pay-out kit
// (the gold light, the coins).
import { DOORS } from '../../../table/draw'
import { FLIP, FLIP_REACH, floorZ, table, TIER_Y } from '../../../table/layout'
import type { Draw } from '../contract'
import * as fx from '../kit/fx'
import { ballAt } from '../kit/path'
import { doorRate, doorTurn, flipperDeg } from '../kit/table-parts'
import { STREET_FLIPPER } from './hero'
import { ringBefore } from '../switches'
import { again, doorIn, f, g, knocks, launchStruck, rests, since, waits } from './table'

// NAMED NUMBERS (frames).
export const FX = {
  // THE RING ON THE RIGHT STREET FLIPPER (rulings 2, T18): it wakes on the take's name ringStreet (lampPlate + 9, the pinball builder's), flickers
  // this long and dies before lampStreet. His tip is over the flipper 19 frames after lampPlate (measured), the middle of the ring. Flicker only: the
  // flipper does not lift. Behind the scene's switch ringBefore (the lead's ruling, 2:20 AM MT Dec 4).
  streetRing: 20,
  // THE SLINGSHOT'S SPARKS (the director, 2:51 AM MT Dec 4, on planner A's reading): at their fullest on sling1's own frame and the one after,
  // past their peak and thinning by doorStrike, then the second moving thing through the turns, to the throw (T30 point 5). The effects kit's
  // `quick`: in so many frames the burst is past its peak, thins to a third and drifts on.
  slingQuick: 3,
  // The struck wing's sparks (T30 point 3) open this many frames old: the kit's burst carries a flash of its own, three balls wide, for its first
  // 15 frames, and that flash lay over him on the strike's frames (seen on the every-frame strip, 241 to 243). Opened past it, the sparks are seen
  // leaving the wing on the strike's own frame and the wing's flash is the effects kit's one alone (in its doorStreaks). They live this long; this
  // many coins burst from the door on each of its turns.
  wingLead: 15,
  wingSparks: 24,
  coins: 5,
  // The door's coins against the old table's coin (at 1 each was half his glass across and the eye went to them), and none is drawn over him.
  coinSize: 0.5,
  // The blows of the door: how far from his middle the flash stands, in balls, and its size against the kit's (1 is a ball and a half across).
  blowOff: 0.6,
  blowSize: 0.6,
  // THE LANDING IS THE FIRST OF TWO BLOWS (T127 bb): on a take with no wait the cup's seat flashes where he comes down on it, on cupCatch's own
  // frame and the three after, this size; the plunger's blow follows it within a few frames ON THE SAME PLACE (the plunger's tip under him, clear
  // of his arrow), larger: one, two. On a take that waits the plate's light marks the landing.
  landSize: 0.6,
  tipSize: 0.5,
  // THE WIND-UP, HIS LIGHT GATHERING (T72 d, 4:42 AM MT Dec 4): the light on his glass at its fullest, on the frame before the launch, against the
  // door's whole light on it; it rises from the catch as the square of the way through the plunger's draw, so it quickens with the ratchet.
  gather: 0.7,
  // The strike on the door's wing and the plunger's blow, larger (at 0.6 the strike's flash was a pale rim on him, T65 c). No burst of sparks
  // beside it: drawn, a burst born where he meets the wing lay over his glass two frames later, since he goes on through that place.
  strikeSize: 1,
  // The rim of light on his glass in the door: his usual as he is taken, his usual by the last turn (1 is the kit's full, kept for the two blows).
  ringUsual: 0.4,
  ringLast: 0.6,
  // A blow's mark holds on its own frame and so many after, dying (T48 point 6).
  markFrames: 4,
  launchSize: 0.8,
  launchLight: 0.3,
  // THE LAUNCH IS SEEN (T103 a, 6:32 AM MT Dec 4: "no flash at his back rim"; on launch and the two film pictures after, the plunger's tip strikes
  // his back rim with a flash and sparks there): the flare this bright against the kit's usual (up to 2), living this many frames, so it is still
  // in the picture four frames after the blow; a burst of sparks of this size at the same place, past its peak in `launchQuick` frames and gone by
  // `launchSparks`. They stand where the tip struck: he flies on out of them. Its light on what stands by stays small (T75 d).
  // SEEN at 6:36: at the usual `blowOff` the flare lay over his arrow on launch's frame and the next (the lens stands behind him there), so the
  // launch's flare and sparks stand this many balls behind his middle, on the plunger's tip itself, clear of his arrow.
  launchOff: 0.7,
  // THE SPARKS LIE BEHIND OR BESIDE HIM, NEVER OVER HIS GLASS (the director, 6:38 AM MT Dec 4): the burst is born this many balls behind his
  // middle at his back rim, on the frame the tip meets him (T103 h), and he is away from it on the next. (The kit holds a burst's place above the
  // apron's line, 0.59 balls behind him here: it cannot stand farther down the rod.)
  sparksOff: 0.56,
  launchLevel: 1.6,
  launchFrames: 8,
  launchBurst: 0.8,
  launchQuick: 3,
  launchSparks: 12,
  // The lobby's gold light at its fullest, against the kit's full flood, and how deep its doorway's box is, in balls.
  gold: 0.5,
  lobbyDeep: 0.3,
  // The drum of light dies this many frames after the throw (the effects helper's word, 2:57 AM MT Dec 4); the way he leaves by is read off the
  // take over this many frames from the throw.
  drumAfter: 10,
  // THE DRUM IS A COMET, NOT A RING (T127 bf: from above the drum read as a fan of pale rings): its tail is held at this share of the round behind
  // him on every turn; the kit's own tail closes to four fifths of the round by the second turn.
  drumTail: 0.25,
  // MY OWN SWITCH FOR THE BLOWS OF SHOT 1.3 MADE SEEN (T128 p: nothing at rest changes without a switch). OFF AS COMMITTED: the door, the strike's
  // flash and his glass draw as they did at b3b2dcd7 on every take. ON: his rim of light from laneOut, the slingshot's flash, the strike's flash at
  // full on doorStrike's own frame, the drum a comet, his glass's afterimage off (T129 d). It is turned on the director's word only.
  blowsSeen: false as boolean,
  // THE LANE'S KNOCKS (T129 h) hang on the switch laneKnocks in table.ts: off, or on a take that does not name them, the list of knocks is empty.
  // The knock's two flashes, each a share of a blow's (the dead flipper's tip is `tipSize`); each knock's are this much larger than the one
  // before, as the sound's is louder; `knockLevel` is their brightness (1 a blow's own, the launch's is 1.6). How far to each side of his middle they lie, and how high over the lane's floor, in balls. The kit's own
  // numbers of the knocks' flashes begin at `knockId` (1 to 6 are the sequence's other blows).
  knockSize: 0.75,
  knockLevel: 1.6,
  knockGrow: 0.08,
  knockSide: 0.8,
  knockHigh: 0.1,
  knockId: 10,
  // THE BLOWS OF SHOT 1.3 AND THE TIP, READ AT THE CONTACT (the sheet critic's read of 2:50 PM MT Dec 4 on pass 10's sheet; T130 ae). All behind
  // blowsSeen. The slinger's flash: its size and brightness against a blow's own, and how far behind his middle it stands, toward the rubber, in
  // balls (the kit draws no light nearer his middle's line than a hair over his glass, so a flash on his very rim showed as a sliver: SEEN on
  // sling1's frame of pass 10). Its sparks are born `slingLead` frames old on sling1's own frame, so they are seen flown on the contact's frame
  // and not first on the next shown one; they are born `slingOff` balls behind him, at the rubber.
  slingSize: 1,
  slingLevel: 1.6,
  slingAt: 0.7,
  slingLead: 2,
  slingOff: 0.7,
  // The slinger's sparks are a small burst kept by the rubber and gone within four frames of the kick (the sheet critic's read of 3:09 PM MT
  // Dec 4: drifting on through the door they lay as gold flakes over the whole picture and took the eye from the door's strike): the burst's
  // size against the kit's whole one, and the frames it lives, its lead counted in.
  slingBurst: 1,
  slingFrames: 6,
  // The door's two flashes stand bright on the edge of his glass where the wing at his back lies on it: the throw's size, their brightness (the strike's, seen in the widest view, at the kit's most and at `strikeSize`),
  // and how far from his middle toward the wing, in balls (his glass is half a ball; nearer than a hair over it the kit draws no light). His rim's light on a blow's own frame is this, not the
  // kit's full: at full it was a halo all round him and told no side.
  touchSize: 0.6,
  touchLevel: 1.8,
  strikeLevel: 2,
  touchOff: 0.5,
  throwOff: 0.55,
  // The strike's flash stands this many balls from the door's post along the wing at his back: a hair past the wing's end, which lies on the
  // edge of his glass there (out on the floor past it, it was a spark beside him with nothing under it). The throw's stands at the touch
  // itself, `throwOff` balls from his middle: on the edge of his glass, on the wing that throws him. The wing's burst is gone by the second
  // frame after the strike: left longer it stood on bare floor while he rode on.
  touchReach: 0.8,
  // The struck wing's sparks with blowsSeen: a small burst at the flash's place, born this many frames old, this size, gone in this many frames.
  wingLeadSeen: 2,
  wingBurst: 0.5,
  wingFrames: 4,
  // The strike's flash throws this share of a blow's light on what stands by (at the whole of it the red carpet beside him lit up and that was
  // read as the flash: the critic, 3:09 PM). His rim on the strike's own frame, and on the throw's (none: his glass as it is at rest).
  strikeLight: 0.3,
  rimBlow: 0.65,
  rimThrow: 0,
  // The dead flipper's tip: its flash's size and brightness.
  tipSeen: 0.8,
  tipLevel: 1.6,
  // THE WAY BACK TO THE START (T130 bd 1; table.ts, again()). A wall's blow (the lane's mouth, the lane's top): its flash's size and brightness
  // and how far from his middle it stands, on the side the wall is on. THE SECOND STRIKE OF THE PLUNGER READS HARDER than the first: its flash's
  // size (the first's is `launchSize`) and brightness (the kit's most), its burst of sparks (the first's is `launchBurst`). The kit's own numbers
  // of the way back's flashes begin at `againId`, of its bursts at `againSparks`.
  wallSize: 1,
  wallLevel: 1.6,
  wallOff: 0.7,
  // The lane's top (T131 bu 4: it read as a lamp, soft, with no sparks): its flash smaller and at the kit's most, dying from the contact's own
  // frame and not held; a short burst of sparks at the wall, born this many frames old on the contact's frame, this size, gone in this many.
  // Both stand `topOff` balls from his middle, on the wall, clear of his glass.
  topSize: 0.6,
  topOff: 0.85,
  topLevel: 2,
  topLead: 1,
  topBurst: 0.6,
  topFrames: 6,
  hardSize: 1.2,
  hardLevel: 2,
  hardBurst: 1,
  // His leaving the cup after the second strike is seen as a streak of light from where he lay up to his rim (T131 bu 1), on the frames
  // between his leaving and the cut: its level, and its half width at his rim in balls.
  hardStreak: 2,
  hardWide: 0.35,
  againId: 20,
  againSparks: 4,
  wayFrames: 2
}
const DEG = Math.PI / 180
const door = table.holds.find((h) => h.id === 'corporate.revolving')!
const clamp = (v: number): number => Math.max(0, Math.min(1, v))
// A blow's mark: 1 on the blow's own frame, dying over `markFrames`, 0 before it and after (age in frames, whole or not).
const dying = (age: number): number => (age < 0 ? 0 : clamp(1 - age / FX.markFrames))
// The door's rim, in balls a second: the table-parts kit's one door (the take's track, seated on him).
const rimSpeed = (n: number): number => doorRate(n) * door.r

// A place beside him on a frame: `off` balls from his middle along the way he goes on that frame, ahead of him (1) or behind (-1).
const blowAt = (frame: number, side: 1 | -1, off: number = FX.blowOff): { x: number; y: number; z: number } => {
  const b0 = ballAt(frame)
  const b1 = ballAt(frame + 1)
  const d = Math.hypot(b1.x - b0.x, b1.y - b0.y) || 1
  return { x: b0.x + ((b1.x - b0.x) / d) * off * side, y: b0.y + ((b1.y - b0.y) / d) * off * side, z: b0.z + 0.5 }
}
// WHERE A WALL MEETS HIS GLASS on a blow's frame: the wall throws him the way his run turns by the blow, so it lies on the other side of him,
// `off` balls from his middle. His run after the blow is read after the blow's stand (table.ts, rests).
const wallTouch = (k: number, off: number): { x: number; y: number; z: number } => {
  const b = ballAt(k)
  const p = ballAt(k - 1)
  const q0 = ballAt(k + rests(k))
  const q1 = ballAt(k + rests(k) + 1)
  const dx = q1.x - q0.x - (b.x - p.x)
  const dy = q1.y - q0.y - (b.y - p.y)
  const d = Math.hypot(dx, dy) || 1
  return { x: b.x - (dx / d) * off, y: b.y - (dy / d) * off, z: b.z + 0.5 }
}
// WHERE THE WING AT HIS BACK MEETS HIS GLASS (T130 ae: the door's flash on the side the wing is on). The wing is a line from the door's post that
// touches his glass on the side he came from, as the door turns. The place is `off` balls from his middle or more, toward the point of that
// wing's line where it touches his glass, or toward the point `past` balls from the post if that is farther out: past the wing's end, outside
// the round the wings sweep, where the post and the wings do not hide a flash (SEEN on doorStrike's frame in the wide view: at the touch itself
// it was a soft glow under the glass of the wings; on doorThrow's frame, in the near view, it is seen whole at the touch).
const wingTouch = (n: number, off: number, past = 0): { x: number; y: number; z: number } => {
  const b = ballAt(n)
  const dx = b.x - door.c[0]
  const dy = b.y - door.c[1]
  const d = Math.hypot(dx, dy)
  if (d <= 0.5) return { x: b.x, y: b.y, z: b.z + 0.5 }
  const bearing = Math.atan2(dy, dx) - (doorRate(n) < 0 ? -1 : 1) * Math.asin(0.5 / d)
  const reach = Math.max(past, Math.sqrt(d * d - 0.25))
  const tx = door.c[0] + Math.cos(bearing) * reach - b.x
  const ty = door.c[1] + Math.sin(bearing) * reach - b.y
  const t = Math.hypot(tx, ty) || 1
  const far = Math.max(off, t)
  return { x: b.x + (tx / t) * far, y: b.y + (ty / t) * far, z: b.z + 0.5 }
}

export const draw: Draw = (a, out) => {
  const n = a.n
  // The whole part of n: the page calls this layer at the whole n and again at the shutter's part frames (T130 g). What is meant for one frame
  // is asked of `whole`.
  const whole = Math.floor(n)
  // The strike on the door that its turns and its throw hang on (table.ts, doorIn): the take's doorStrike, or his second strike on a take that
  // sends him back to the start.
  const strike = doorIn()
  const ball = ballAt(n)
  // SHOT 1.1: under his passing point the ring flickers on the right Street flipper and dies. He does not notice. Behind the switch ringBefore.
  const street = since('ringStreet', n)
  if (ringBefore && waits() && street >= 0 && street < FX.streetRing) {
    // It stutters on through the first half of its life and dies flickering out through the second: he did not get hold of it.
    const k = street / FX.streetRing
    fx.flipperRing(out, { id: 1, flipper: STREET_FLIPPER, deg: flipperDeg(STREET_FLIPPER.index, n), state: k < 0.5 ? 'flicker' : 'out', k: k < 0.5 ? k * 2 : k * 2 - 1, n, of: 'before' })
  }
  // SHOT 1.3: the left slingshot's kick. Its sparks burst on the blow's own frame and drift, thinning, while he is in the door, to the throw.
  if (since('sling1', n) >= 0 && since('doorThrow', n) < 0) {
    const struck = FX.blowsSeen ? blowAt(f('sling1'), -1, FX.slingOff) : ballAt(f('sling1'))
    if (FX.blowsSeen) fx.sparks(out, { id: 1, at: { x: struck.x, y: struck.y }, age: since('sling1', n) + FX.slingLead, quick: FX.slingQuick, size: FX.slingBurst, frames: FX.slingFrames })
    else fx.sparks(out, { id: 1, at: { x: struck.x, y: struck.y }, age: since('sling1', n), quick: FX.slingQuick })
  }
  // The door is seen to start on the strike's own frame (T30 point 3): sparks leave the struck wing.
  if (FX.blowsSeen) {
    // With blowsSeen: a small burst at the wing's end, where the flash is, gone within four frames (the critic, 3:09 PM: the wide burst lay as
    // flakes over the whole picture on the strike's frames).
    if (n - strike >= 0 && n - strike + FX.wingLeadSeen < FX.wingFrames) {
      const at = wingTouch(strike, FX.touchOff, FX.touchReach)
      fx.sparks(out, { id: 2, at: { x: at.x, y: at.y }, age: FX.wingLeadSeen + (n - strike), quick: FX.slingQuick, size: FX.wingBurst, frames: FX.wingFrames })
    }
  } else if (n - strike >= 0 && n - strike < FX.wingSparks) {
    const struck = ballAt(strike)
    fx.sparks(out, { id: 2, at: { x: struck.x, y: struck.y }, age: FX.wingLead + (n - strike) })
  }
  // SHOT 1.3, THE DOOR (T21, T30, T30 b, the director's mails of 2:51 AM): it stands whole and sharp until he strikes it. From the strike's own
  // frame the effects kit's one call draws the drum of light round the post with its head AT HIM and its tail behind him (a third of the round, two
  // thirds, nearly closed by the turns), his light on the wing at his back and, less, on the wing ahead, the struck wing's flash, and the drum torn
  // open on the side he leaves by, dying `drumAfter` frames after the throw.
  const struck = n - strike
  const thrown = since('doorThrow', n)
  const was = (k: number) => ballAt(n - k)
  if (struck >= 0 && thrown < FX.drumAfter) {
    const at = { x: door.c[0], y: door.c[1], z: floorZ(door.tier) }
    const out0 = ballAt(f('doorThrow'))
    const out1 = ballAt(f('doorThrow') + FX.wayFrames)
    fx.doorStreaks(out, { at, ball, was, ...(FX.blowsSeen ? { tail: FX.drumTail } : { turned: (doorTurn(n) - doorTurn(strike)) / DEG }), rate: rimSpeed(n), n, since: struck,
      ...(thrown >= 0 ? { thrown, way: { x: out1.x - out0.x, y: out1.y - out0.y } } : {}) })
  }
  // THE TWO BLOWS OF THE DOOR (T57 b, the director at 4:06 and 4:08 AM MT Dec 4; the law of two frames): his blow on the wing, on the frame he
  // first touches it (the frame before doorStrike, by the take), and the wing at his back slinging him out on doorThrow. Each is the kit's blow's
  // flash, standing where the wing meets his glass, `blowOff` balls from his middle along the way he goes: AHEAD of him at the strike (he pushes the
  // wing he strikes open ahead of him: the parts kit's doorPushed), BEHIND him at the throw. So it never lies over his arrow.
  // THE STRIKE'S FLASH IS AT FULL ON doorStrike'S OWN FRAME AND RIDES THE WING AHEAD OF HIM (T128 l: a flash at the place of contact on the blow's
  // own frame). He first touches the wing on the frame before the name (read on every take so far) and is on his round on the name's frame, a
  // ball's half further on: a flash left standing where he first touched lay near his middle by then. It is born at full on the frame before
  // the name, is still at full on the name's frame and dies over the three after, each frame `blowOff` ahead of where he is on that frame.
  // With the switch off the flash is as it was: born on the frame before the name and left standing there.
  if (!FX.blowsSeen) fx.blow(out, { id: 1, at: blowAt(strike - 1, 1), age: struck + 1, size: FX.strikeSize })
  // THE FLASH LIES ON THE SIDE THE WING IS ON (T130 ae): from the name's frame the wing at his back is on his glass, and the flash stands tight on
  // that edge and rides with it; on the frame before the name (not a shown one) it is ahead of him, where he first touches.
  else if (whole - strike >= -1 && whole - strike < FX.markFrames)
    fx.blow(out, { id: 1, at: whole < strike ? blowAt(n, 1) : wingTouch(n, FX.touchOff, FX.touchReach), age: Math.max(0, struck), size: FX.strikeSize, level: FX.strikeLevel, light: FX.strikeLight })
  // THE SLINGSHOT'S KICK IS A BLOW WITH ITS FLASH (T128 l): at his back where the rubber met his glass, on sling1 and the three after.
  if (FX.blowsSeen) {
    fx.blow(out, { id: 6, at: blowAt(f('sling1'), -1, FX.slingAt), age: since('sling1', n), size: FX.slingSize, level: FX.slingLevel })
    fx.blow(out, { id: 2, at: wingTouch(f('doorThrow'), FX.throwOff), age: thrown, size: FX.touchSize, level: FX.touchLevel })
  } else fx.blow(out, { id: 2, at: blowAt(f('doorThrow'), -1), age: thrown, size: FX.blowSize })
  // EVERY BLOW'S FLASH HOLDS ON ITS NAME'S FRAME AND THE THREE AFTER, DYING (T48 point 6 made exact, 4:13 AM MT Dec 4): the plunger's blow at the
  // launch, at his back as he goes; the dead flipper's tip he clips, small, on the side the knock came from (against the way it turned him).
  // THE LAUNCH'S BLOW IS ON THE FRAME THE TIP MEETS HIM (T103 h): `launchStruck`, read from the take; the name `launch` is the release.
  const hit = launchStruck()
  const tip = blowAt(hit, -1, FX.launchOff)
  fx.blow(out, { id: 3, at: tip, age: n - hit, size: FX.launchSize, light: FX.launchLight, level: FX.launchLevel, frames: FX.launchFrames })
  if (n - hit >= 0 && n - hit < FX.launchSparks) {
    const back = blowAt(hit, -1, FX.sparksOff)
    fx.sparks(out, { id: 3, at: { x: back.x, y: back.y }, age: n - hit, quick: FX.launchQuick, size: FX.launchBurst, frames: FX.launchSparks })
  }
  const t0 = f('tipTouch')
  if (!waits()) fx.blow(out, { id: 5, at: tip, age: since('cupCatch', n), size: FX.landSize })
  const before = { x: ballAt(t0).x - ballAt(t0 - 1).x, y: ballAt(t0).y - ballAt(t0 - 1).y }
  const after = { x: ballAt(t0 + 1).x - ballAt(t0).x, y: ballAt(t0 + 1).y - ballAt(t0).y }
  const turn = Math.hypot(after.x - before.x, after.y - before.y) || 1
  const touch = ballAt(t0)
  fx.blow(out, { id: 4, at: { x: touch.x - ((after.x - before.x) / turn) * FX.blowOff, y: touch.y - ((after.y - before.y) / turn) * FX.blowOff, z: touch.z + 0.5 }, age: since('tipTouch', n), ...(FX.blowsSeen ? { size: FX.tipSeen, level: FX.tipLevel } : { size: FX.tipSize }) })
  // THE LANE'S KNOCKS (T129 h, T128 l): the lamps of the launch lane lie in the lane's floor and he runs over each he strikes. The place of
  // contact is under his glass, and the lens of the lane stands behind him: a flash at that place is hidden by him or shows through his glass (SEEN
  // on the fourth lay, the scene's 26, 38 and 50). So the lamp's light BURSTS OUT FROM UNDER HIM TO BOTH SIDES: two flashes on the lane's floor,
  // `knockSide` balls to the left and right of his middle across his way, at full on the knock's own frame and dying over the frames after as every
  // blow's does. They RIDE beside him while they die: left standing they would be behind him and small by the next shown frame. Beside him, never
  // over his glass (T86); no burst of sparks, which the lens behind him would see across his glass.
  knocks().forEach((k0, i) => {
    const age = n - k0
    if (age < 0) return
    const here = ballAt(k0)
    const v = { x: ballAt(k0 + 1).x - ballAt(k0 - 1).x, y: ballAt(k0 + 1).y - ballAt(k0 - 1).y }
    const d = Math.hypot(v.x, v.y)
    if (d <= 0) return
    const now = ballAt(n)
    const size = FX.knockSize * (1 + FX.knockGrow * i)
    for (const side of [1, -1]) {
      const place = { x: now.x - (v.y / d) * FX.knockSide * side, y: now.y + (v.x / d) * FX.knockSide * side, z: now.z + FX.knockHigh }
      fx.blow(out, { id: FX.knockId + 2 * i + (side > 0 ? 0 : 1), at: place, age, size, level: FX.knockLevel })
    }
  })
  // THE WAY BACK TO THE START AND UP AGAIN (T130 bd 1; table.ts, again()): every blow of it has its flash at the place of contact, at full on
  // the blow's own frame AND THROUGH ITS STAND (T128 l), dying after it. Each stands where it was struck: none rides across a cut.
  if (again()) {
    const held = (k: number): number => Math.max(0, n - k - rests(k))
    // His first strike on the door: the flash at the end of the wing at his back, riding with it while it dies, as the second's does.
    const first = f('doorStrike')
    if (whole >= first && whole - first < FX.markFrames)
      fx.blow(out, { id: FX.againId, at: wingTouch(n, FX.touchOff, FX.touchReach), age: n - first, size: FX.strikeSize, level: FX.strikeLevel, light: FX.strikeLight })
    // The wall of the lane's mouth: its flash through the stand. The outer wall at the lane's top: a smaller, harder flash that dies from the
    // contact's own frame, and a short burst of sparks at the wall, none of either before that frame.
    if (whole >= g('mouth')) fx.blow(out, { id: FX.againId + 1, at: wallTouch(g('mouth'), FX.wallOff), age: held(g('mouth')), size: FX.wallSize, level: FX.wallLevel })
    if (whole >= g('top')) {
      const wall = wallTouch(g('top'), FX.topOff)
      fx.blow(out, { id: FX.againId + 2, at: wall, age: n - g('top'), size: FX.topSize, level: FX.topLevel })
      if (n - g('top') + FX.topLead < FX.topFrames)
        fx.sparks(out, { id: FX.againSparks + 2, at: wall, age: n - g('top') + FX.topLead, quick: FX.slingQuick, size: FX.topBurst, frames: FX.topFrames })
    }
    // The cup again: the landing's flash on the plunger's tip under him, then the plunger's second blow on the same place, HARDER than the first.
    const left = g('blow') + rests(g('blow'))
    const under = blowAt(left, -1, FX.launchOff)
    fx.blow(out, { id: FX.againId + 3, at: under, age: n - g('catch'), size: FX.landSize })
    // The second strike's flash DIES OVER ITS PICTURES from the blow's own frame (T131 bu 1: not held); it and its sparks stand in the cup and
    // are not drawn past the cut. His leaving is a streak from where he lay up to his rim, behind his glass, till the cut.
    if (whole >= g('blow') && n < g('cut2')) {
      fx.blow(out, { id: FX.againId + 4, at: under, age: n - g('blow'), size: FX.hardSize, light: FX.launchLight, level: FX.hardLevel, frames: FX.launchFrames })
      const back = blowAt(left, -1, FX.sparksOff)
      fx.sparks(out, { id: FX.againSparks, at: { x: back.x, y: back.y }, age: n - g('blow'), quick: FX.launchQuick, size: FX.hardBurst, frames: FX.launchSparks })
      // (The streak is the effects kit's newer call: asked for first, and left out on a kit that has none.)
      const streak = (fx as { streak?: (o: typeof out, a: { id?: number; from: typeof ball; ball: typeof ball; level: number; wide?: number }) => void }).streak
      if (n > left && streak) streak(out, { id: FX.againId, from: ballAt(left), ball, level: FX.hardStreak, wide: FX.hardWide })
    }
    // The slingshot again, as the first time.
    fx.blow(out, { id: FX.againId + 5, at: blowAt(g('sling'), -1, FX.slingAt), age: n - g('sling'), size: FX.slingSize, level: FX.slingLevel })
    if (whole >= g('sling')) {
      const rubber = blowAt(g('sling'), -1, FX.slingOff)
      fx.sparks(out, { id: FX.againSparks + 1, at: { x: rubber.x, y: rubber.y }, age: n - g('sling') + FX.slingLead, quick: FX.slingQuick, size: FX.slingBurst, frames: FX.slingFrames })
    }
  }
  // THE WIND-UP IS READ BY HIS LIGHT GATHERING (T72 d): from the catch to the launch the light on his glass rises, quickening; the launch spends it.
  if (waits() && since('cupCatch', n) >= 0 && n < hit) {
    const u = clamp(since('cupCatch', n) / Math.max(1, f('launch') - f('cupCatch')))
    fx.glassRing(out, { ball, k: FX.gather * u * u })
  }
  // HE IS FOUND AT ONCE IN THE VIEW FROM ABOVE (T127 bf: small and dim in a corner on the first pictures after the cut): from laneOut to the
  // strike his glass carries its usual rim of the door, so he is the brightest thing coming down to the slingshot and the door.
  if (FX.blowsSeen && since('laneOut', n) >= 0 && struck < 0) fx.glassRing(out, { ball, k: FX.ringUsual })
  // HIS GLASS is the one bright thing the eye follows round, and it smears along its round (T30 point 2: a trail, he is not stretched).
  if (struck >= 0 && thrown < 0) {
    const k = clamp(struck / (f('doorThrow') - strike))
    const at = { x: door.c[0], y: door.c[1], z: floorZ(door.tier) }
    // THE STRIKE IS A MARK ON HIM, NOT A STATE (T65 c; the sheet critic, 5:06 AM MT Dec 4: "a white halo that then stays 33 frames"): the rim of his
    // glass is at its full on doorStrike's own frame and the three after, dying to his usual in the door, which rises a little with the turns.
    // With blowsSeen his rim on the blow's frame is `rimBlow`, not the kit's full (T130 ae: at full it was a halo that told no side).
    const usual = FX.ringUsual + (FX.ringLast - FX.ringUsual) * k
    if (FX.blowsSeen) fx.glassRing(out, { ball, k: usual + Math.max(0, FX.rimBlow - usual) * dying(struck) })
    else fx.glassRing(out, { ball, k: FX.ringUsual + (FX.ringLast - FX.ringUsual) * k + (1 - FX.ringUsual - (FX.ringLast - FX.ringUsual) * k) * dying(struck), was })
    // GOLD LIGHT FROM THE LOBBY (shot 1.3's room): it stands in HQ's own doorway BEHIND the whirling door and lies on the floor under it, rising with
    // the turns to `gold` of the kit's full flood. It is not laid on the whirling door itself: there it stood as a wall of light over him (seen on
    // frames 23 and 31 after doorStrike with the pay-out kit's flood drawing for the first time).
    fx.goldFlood(out, { from: { x: DOORS.x, y: TIER_Y[door.tier]! + DOORS.y - FX.lobbyDeep, w: DOORS.w, h: FX.lobbyDeep, z: floorZ(door.tier) }, k: k * FX.gold })
    ;(['doorTurn1', 'doorTurn2', 'doorTurn3'] as const).forEach((turn, i) => {
      if (since(turn, n) >= 0) fx.coins(out, { id: i + 1, at, age: since(turn, n), count: FX.coins, size: FX.coinSize, ball })
    })
  }
  // THE THROW marks him the same way (T48 point 6): his rim full on doorThrow's own frame and the three after, dying, his smear behind him.
  if (thrown >= 0 && dying(thrown) > 0) fx.glassRing(out, { ball, k: FX.blowsSeen ? FX.rimThrow * dying(thrown) : dying(thrown), was })
  // NO RING ON THE LEFT CORPORATE FLIPPER (rulings 3 point 1, T30 c point 3): its tip comes into the frame 3 frames before he clips it, too late
  // for the echo to be lit, so the echo is left out of the shot. The tip is still knocked limp (the table-parts kit).
}
