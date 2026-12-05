// scratch, unread, drawn in part only: would replace src/scenes/pinball/s05/effects.ts (md5 bbbe5b478963422279689e1dbbe6c130); under this line the trial as it stands in work; its trial words lapBlowsSeen, knockOnBat, gateSparksAfter, puffFarSide, burstHoleWider, tailNoBroaderThanHe, haloOnWingHop and railHoldsHimTo708 are in no committed switch file, so all eight are off
// PINBALL SCENE, THE COMET, the effects layer. The effects are the effects builder's (kit/fx.ts); this cell calls them, at the levels and ages
// ../kit/s05-fx.ts gives for the frame. Each thing that breaks is its own call, so each is off alone by its switch (../kit/s05-shape.ts, Breaks).
// A call the kit has not built yet draws nothing and need not change when it is built. What breaks and what pays (shards, the flash, the gold flood,
// the coins) is the pay-out kit's (kit/fx-pay.ts, pin_fx_pay): each blow's own place and his way on its frame, fixed for the event's whole life.
import { at, has } from '../clock'
import type { Draw } from '../contract'
import * as kit from '../kit/fx'
import * as pay from '../kit/fx-pay'
import { FX, fx, type FxCall } from '../kit/s05-fx'
import { machine } from '../kit/s05-machine'
import { BOUT, EV, FULL, rounds, type BallAt } from '../kit/s05-shape'
import { THROWER, spanTake } from '../kit/s05-standin-take'
import { glassOf } from '../kit/poses-2'
import { flipperDeg } from '../kit/table-parts'
import { SPEND_OVER, spending, spentLean, sub, unit, type V3 } from '../kit/seat'
import { lens } from './lens'
import * as switches from '../switches'
import { COS25, FLIP_REACH, SIN25, floorZ, table, tierAt } from '../../../table/layout'

export const calls = (n: number): FxCall[] => fx(n, spanTake)
// The kit's place of a ball: x and y of its middle, z the height it rests at.
const placeOf = (b: BallAt): kit.Place => ({ x: b.x, y: b.y, z: b.z - 0.5 })
// The event he caught fire on, in sequence 3: the kit counts the age of his fire from it. A take names that frame in one of two ways; the
// earliest of the names the take carries on or before the frame asked is the frame, so a name the take keeps for a later frame never puts
// his fire out or lights it anew. A take with neither name so placed: his fire is as old as the scene.
const LIT = ['steelHit.1', 'houseKick'] as const
const litAge = (n: number): number => { const lit = LIT.filter((name) => has(name) && at(name) <= n).map((name) => at(name)); return lit.length ? n - Math.min(...lit) : n }
// HIS STATE IS ONE ACROSS THE BORDER (the director's ruling of 6:09 AM MT Dec 4): sequence 4 hands him over off the last flip (click3) with his
// glass full of his fire's glow, its rim white-gold and the jet of the flip behind him; this span takes him up so and lets it fall only with a
// cause the viewer sees: the ramp throws him and his fire is let go behind him. `jet`: the frames of the flip's jet, counted from click3;
// `glow`, `rim`: his glass as sequence 4 leaves it; `fall`: the frames from the ramp's throw over which the two fall away in the air.
// The comet counts his frames off the flipper as sequence 4 does while he rolls to the ramp.
const HANDED = { click: 'click3', lit: 'doorLit', jet: 6, glow: 1, rim: 0.8, fall: 8 }
// THE BORDER WITH SEQUENCE 4 (ruling T119 b, f): three things of the last flip (click3) still live on this span's first frames, and they are
// sequence 4's own calls, taken as he gave them and nothing added: the flipper's line, lit, falling to none over `ring` frames from the flip; the
// flipper's blow under him (`blowId`, `size`, `frames`, `light`: his figures, so that the kit's shape is the same on both sides), `top` over the
// Street's floor; the click's glow over his glass (`glowId`), `jab` frames ahead of the flip. `track`: the flipper's track in the take.
const BORDER = { track: 'flipper.5', tier: 2, ring: 3, blowId: 8, size: 0.5, frames: 6, light: 0.3, top: 0.6, glowId: 2, jab: 2 }
const FLIPPER = table.flippers.find((x) => x.tier === BORDER.tier && x.side === 'right')!
// ACROSS THE BORDER THERE IS ONE FIRE, SEQUENCE 4's (ruling T123 o, 10:27 AM MT Dec 4; it stands over the ruling of 6:09 AM, HANDED above): he
// comes over the border as sequence 4 now leaves him, a clear glass with the last of the wind-up's flame over his crown, and that ONE flame
// falls on along its own line and is out; no orange fills his glass, no white rim, no jet of the flip and no fire of this span beside it.
// The flame is sequence 4's own call with his own figures, taken as he gave them: the kit's comet whose way back is laid UP AND BEYOND him
// (`up` parts up to one part along the flip's way on the floor), `level` and `reach` (balls) as on his fullest frame, `lag` balls a step back
// and `slip` more, the body's near end at his glass. His last frame stands at `last` of that; here it is halved on each frame, by the WHOLE
// frame, for `frames` frames, then none. THE COMET'S OWN FIRE THEN HAS A CAUSE THAT IS SEEN: it comes up as the ramp takes him (the ramp's
// name) and is whole on the frame the ramp throws him, never whole on its first frame.
// `span`, `ramp`: the take's names of this span's first frame and of the frame the ramp takes him.
// `word`: the scene's switch for all of this, a word of its own: ON (true in the scene's switches) the one fire across the border and the
// comet's fire lit on the ramp; OFF, or a scene without the word, the handed-over state as before (the fill, the rim, the jet, this span's fire
// from the flip), to the last number.
// `fall`: the carried flame's level on this span's first frames, as shares of its level on sequence 4's last frame; its reach is held as on
// that frame, so the kit seats it on his crown as there and it only shrinks. `struck`: on each frame the ramp has him, sparks are struck off
// the ramp's face behind and under him: `behind` frames back along his way, the first and the last burst's size (shares of the kit's burst),
// `quick` and `gone` as the kit's, `clear` balls round the place no spark is born in.
const CARRY = { word: 'borderFlameCarried', span: 's05', ramp: 'rampOn', level: 0.45, reach: 1.5, last: 0.65, fall: [0.7, 0.45] as const, up: 12, lag: 0.4, slip: 6 / 1e3, dark: 4, rise: [0.35, 0.7] as const, lip: [0.6, 2, 0.5] as const, rim: [0.6, 1, 1, 1] as const, struck: { behind: 0.6, size: [0.3, 0.6] as const, quick: 3, gone: 3, clear: 0.1, id: 11 } }
const handedOn = (): boolean => (switches as Record<string, unknown>)[CARRY.word] !== true
// THE CLIMB SPENDS HIM, AND IT IS SEEN (rulings T125 d, e), a trial behind a word of its own (`word`; a scene without it, or with it off: the
// frames as before). From the blow at HQ's door (the take's name) to the strike under the roof his fire is the kit's comet alone, at the level
// of his pace in the take on that frame (his speed against the full one), so it is halved where the door halves him and beaten low where the
// first glass floor does; no crown of flame is called (its tongues stand on his glass) and no jet at the door.
// In the tower the kit's way he came is laid STRAIGHT DOWN under him (`lag` balls a step, `slip` more), so the fire leans against his way,
// and its body is half a ball (his glass hides that) and `streak` frames of his pace long: a streak as long as he is fast. Before the tower
// the crown is kept, at his pace's level (his tail lies toward the lens there and the kit thins it away).
// EACH GLASS FLOOR IS A BLOW ON ITS OWN NAME (`floor` and its number, from `from` to the one before the roof's): a flare at his crown, where
// his rim meets the floor, sparks out of it, and bright bits thrown DOWN past him at both sides and outward, none over his glass. The first is
// the hardest (`hard`: flare, sparks, bits a side), the others equal and smaller (`drum`). `bit`: a bit's size and level, how far from his
// middle the first is born and how far apart, its fall and its drift outward in balls a frame, the frames it lives. `flash`: the pay-out
// kit's white flash of a step, by its shape's name: not drawn while this is on (one light at the blow, not two).
const CLIMB = { word: 'climbSpends', floor: 'window.', from: 2, level: 2, light: 0.3, quick: 3, clear: 0.2, gone: 4, flares: [[0.42, 0.16, 3], [0.4, -0.14, 2], [0.46, 0, 1], [0.38, 0.1, 2]] as const, up: 0.2, base: 0.8, step: 0.05, less: 0.6, curve: 0.5, streak: 5, lag: 0.2, slip: 6 / 1e3, door: 1, rays: 0.4, raysLife: 4, leaf: { ahead: 0.9, up: 0.7, size: 0.4, light: 0.6, wide: 0.5, dust: 2, frames: 8, back: 1.6, puff: 1.6, puffLife: 4, behind: 0.8 }, begun: 0.5, band: 0.55, shy: 0.06, least: 0.2, short: 1.2, id: 30, flash: '.flash.step' }
const climbOn = (): boolean => (switches as Record<string, unknown>)[CLIMB.word] === true
// THE DOOR'S GREY PUFF ON THE FAR SIDE OF HIM, a trial behind a word of its own (`word`), off unless a scene's switch file sets it true: the puff
// of the door's blow starts `ahead` balls before him on his way in, at the leaf he strikes, and its front runs `far` balls on along that way,
// so it stands between him and the door and none of it lies over his glass as the lens at the foot of the table sees him. Off: the puff
// starts behind him and runs back toward that lens, as before.
const FARPUFF = { word: 'puffFarSide', ahead: 0.9, far: 0.6 }
const farPuffOn = (): boolean => (switches as Record<string, unknown>)[FARPUFF.word] === true
// THE DOOR'S BURST IS KEPT FARTHER OFF HIS GLASS, a trial behind a word of its own (`word`), off unless a scene's switch file sets it true,
// and read only where the kit's flash takes the distance: the flash on the leaf he strikes is kept `to` balls from his middle (the kit's
// own number is a hair over his rim), so none of its orange lies in the upper part of his glass. It is given only while he stands on the
// leaf, to the frame after his last there: once the leaf has flung him the flash keeps the kit's own distance, so the wider hole's edge is never drawn as an arc round
// him where he flies off with the flash still fading at the leaf. Off: the call is as before.
const REACH = { word: 'burstHoleWider', to: 0.7 }
const reachOn = (): boolean => (switches as Record<string, unknown>)[REACH.word] === true
// HIS TAIL IN THE FLIGHT IS NO BROADER THAN HE, a trial behind a word of its own (`word`), off unless a scene's switch file sets it true:
// from the ramp's throw to the door's blow two of the kit's own marks of that frame's fire are written anew after the kit has laid them
// (the kit's calls take neither). In the rough pass's mark the tongues of his fire are no fatter than `slim` times their own breadth (the
// rough pass draws fewer of them and fattens each), so the fire behind him is a tail narrower than his glass and not a cloud wider than
// he. In the mark that cuts his fire away where it comes nearer the lens than he, the cut begins `far[0]` balls nearer the lens than his
// middle and is whole at `far[1]`, so a tail that streams toward the lens is not cut to a stub half a ball behind him. From the cut named
// `after` on, a third mark is written too, the kit's mark of the one body of flame: its half width at his glass is at the most `half`
// balls and its pieces stray at the most `stray` balls aside (a narrower body is a shorter tail there, so it is not capped lower).
// Off: nothing is written.
const TAIL = { word: 'tailNoBroaderThanHe', slim: 1, far: [3, 8] as const, after: EV.cutLow, half: 0.9, stray: 0.1, rough: 'kitfx.cheap', cut: 'kitfx.back', body: 'kitfx.body' }
const tailOn = (): boolean => (switches as Record<string, unknown>)[TAIL.word] === true
// HE IS FOUND ON THE SHORT HOP BETWEEN TWO WINGS, a trial behind a word of its own (`word`), off unless a scene's switch file sets it true,
// and read only with the wings' light and the pale ball on, on a take that carries both of the names here: from the wing's catch named
// `after` to the one named `before`, where one wing bats him and the other takes him a few frames later, a halo goes with him through
// the air, outside his rim, and the wing that takes him begins its own at no less than `level` of it. In the air it is no ring: it lies about the middle of his glass at `size`, softened by `soft` (the kit's own wash: a light that
// rises from his rim outward and dies, with no edge at his rim), so nothing of it and no orange of it comes inside his rim; its level
// comes up to `most` over the hop's first `rise` frames and falls over its last, so nothing of it starts or ends at full. Neither his
// glass nor the floor under him is changed. It is strongest just outside his rim and falls outward (a small `size`, a small `soft`), and
// none of it lies over the bat that strikes him in the hop: two places on the middle line of the nearest bat of his tier, as that bat
// lies on the frame, `aside` balls to either side of the point nearest him and never past its ends, are given to the kit's own option
// that keeps a flash off a ball, each kept clear to `round` balls. So the halo is cut away on the bat's side. Off: no halo in the air.
const HOP = { word: 'haloOnWingHop', after: 'doorCatch.4', before: 'doorCatch.5', level: 0.7, most: 1.5, size: 1.15, soft: 0.05, rise: 2, aside: 0.75, round: 0.65 }
const hopOn = (): boolean => (switches as Record<string, unknown>)[HOP.word] === true
// Whether whole frame `m` lies in that hop: between the two catches, and he on no wing.
const inHop = (m: number): boolean => has(HOP.after) && has(HOP.before) && m > at(HOP.after) && m < at(HOP.before) && spanTake.ballAt(m).st !== 'door'
// How far the halo in the air has grown at frame `n` of that hop, 0 to 1: up from the hop's first whole frame, down to the catch that ends it.
// The two places on the nearest bat that the halo is kept off (see HOP), each as the kit takes a ball's place: its foot half a ball under the
// middle of the bat's height. None when his tier has no bat.
const hopBat = (p: { x: number; y: number }, n: number): { x: number; y: number; z: number }[] => {
  let best: { far: number; at: { x: number; y: number; z: number }[] } | undefined
  for (const f of table.flippers) {
    if (f.tier !== tierAt(p.y)) continue
    // The bat's angle is in degrees: a quarter turn is 90 of them.
    const turn = (flipperDeg(f.index, n) / 90) * (Math.PI / 2)
    const ux = (f.side === 'left' ? 1 : -1) * Math.cos(turn), uy = Math.sin(turn)
    const t = Math.max(0, Math.min(FLIP_REACH, (p.x - f.pivot[0]) * ux + (p.y - f.pivot[1]) * uy))
    const on = (d: number): { x: number; y: number; z: number } => {
      const k = Math.max(0, Math.min(FLIP_REACH, t + d))
      return { x: f.pivot[0] + ux * k, y: f.pivot[1] + uy * k, z: floorZ(f.tier) + KNOCK_BAT.top / 2 - 0.5 }
    }
    const far = Math.hypot(f.pivot[0] + ux * t - p.x, f.pivot[1] + uy * t - p.y)
    if (!best || far < best.far) best = { far, at: [on(-HOP.aside), on(HOP.aside)] }
  }
  return best ? best.at : []
}
const hopShare = (n: number): number => {
  const m = Math.floor(n + 1e-6)
  let first = m
  while (first > m - WINGS.far && inHop(first - 1)) first--
  return Math.max(0, Math.min(1, (n - first + 1) / HOP.rise, (at(HOP.before) - n) / HOP.rise))
}
// HIS FIRE'S ROOT IS NARROW WHERE THE RAIL HOLDS HIM, read behind the word that holds him on the rail to the cut (`word`, off unless a
// scene's switch file sets it true): on the last whole frame before the cut named `cut`, where he hangs under the rail in the drain's
// narrow lane, the body of his fire is at the most `half` balls to a side at his glass (a third of his breadth in all), written into the
// kit's own mark of that frame's fire after the kit has laid it. Off: nothing is written.
const ROOT = { word: 'railHoldsHimTo708', cut: EV.cutRide, half: 0.16, body: 'kitfx.body' }
const rootOn = (n: number): boolean => (switches as Record<string, unknown>)[ROOT.word] === true && has(ROOT.cut) && n >= at(ROOT.cut) - 1 && n < at(ROOT.cut)
// HIS LIGHT WHILE THE PLATE OVER THE DOORS HIDES HIM (ruling T125 ii), a trial behind a word of its own (`word`), read only with the climb's
// trial on: a tongue of his flame upright over `tongue` (levels by frame, from `lead` frames before the first glass floor's name), its
// middle on his crown or `over` balls above the plate's edge,
// `reach` balls at the most, laid
// `lag` balls a step up: it stands over the plate's upper edge, above his glass, never on the plate's face.
const PLATE = { word: 'plateLight', lead: 1, over: 0.3, tongue: [0.25, 0.32, 0.38, 0.42, 0.45] as const, reach: 1, lag: 0.4, slip: 6 / 1e3 }
// THE THROW FINDS HIM FIRST (ruling T125 kk 2), a trial behind a word of its own (`word`), read only with the one fire across the border: his
// streak from the lip to his rim (`rim`: where it ends, in balls from his middle; `gap`: between its flashes; `thin`: a flash's size; gone after
// `frames`), and the ramp's flash at `near` of a frame behind the lip, at its largest on the throw's frame and `glow` of it after.
// With a kit that carries them (ruling T123 jj 3) the two are the kit's own: a ring of light inside his whole rim (`ring`, levels by frame from
// the throw) and the kit's streak from the lip (`ray`, levels by frame; `wide`, its half width at his rim in balls); the row of flashes is
// then not laid.
const TOSS = { word: 'throwLit', glow: [1, 0.6, 0.35, 0.2] as const, near: 0.25, rim: 0.6, gap: 0.05, most: 60, thin: 0.13, bright: 2, frames: 4, rayId: 9, ring: [1.2, 2, 2, 1.6, 1.1, 0.6] as const, ray: [1.2, 2.6, 2.2, 1.4, 0.6] as const, wide: 0.3 }
// The kit's streak, where the kit in the tree has one.
const kitStreak = (kit as unknown as Record<string, unknown>)['streak'] as undefined | ((out: Parameters<typeof kit.glow>[0], a: { id?: number; from: kit.Place; ball: kit.Place; level: number; wide?: number; tip?: number }) => void)
const unbrokenOn = (): boolean => !handedOn() && (switches as Record<string, unknown>)[UNBROKEN.word] === true
const tossOn = (): boolean => !handedOn() && (switches as Record<string, unknown>)[TOSS.word] === true
const plateOn = (): boolean => climbOn() && (switches as Record<string, unknown>)[PLATE.word] === true
// The first of the kit's ids for this span's blows.
const BLOW_ID = 50
// THE RAMP'S THROW (rulings T60 E, T73 a): the frames his fire is let go behind him as a jet (out with the burst: see `gone`); how large the sparks at the ramp's lip are (a share of
// the kit's burst) and in how many frames they are past their peak; the level of the puff of dust at the ramp's foot.
// `gone`: the frames after which the burst at the lip (its flash and its sparks) is out (ruling of 9:41 AM MT Dec 4: on the throw's own frame and
// gone two frames later). `puff`: the level of the dust at the ramp's foot: small and low, so that the ramp's foot is seen under it.
const THROW = { jet: 2, sparks: 0.6, quick: 3, dust: 0.6, puff: 0.25, flash: 1.5, light: 0.2, gone: 2 }
// hqStrike's flare round him: its size against the kit's flare, and the share of its light on what stands by (the scene's largest lift).
const STRIKE = { size: 1.8, light: 3 }
// In the pipe his fire streaks the whole length of the frame (ruling T66 l): the most his fire's body is long there, in balls.
// `piece`: how long one piece of that body is, in balls: short, so the fire follows the tube round its bends. `flash`, `light`: the flare of the lid's blow against the kit's, and
// the share of its light on what stands by.
// `down`: the frames from the lid's blow over which ALL his fire goes down, the fire behind him with the glow, evenly to none (ruling T118 Q3: one
// event, no relighting); `thread`, `smoke`: the coal's least glow, which leaves only its thread of smoke, and the frames that thread stands after
// the fire is down; `out`: the frames after the blow at which his rim comes out from under the cap, the thread with it. `sparks`, `quick`, `dust`: what flies off the cap's inside at his crown on that blow, as the ramp's throw has them.
// `wall`: how far from his middle the last bend's flare lies, on the bend's outer wall, in balls; `knock`, `dim`: that flare's size against the kit's
// and the share of its light on what stands by. `flash` and `light` are the lid's alone: he is under the cap there.
const PIPE = { long: 16, piece: 0.7, flash: 2, light: 0.6, down: 4, out: 2, thread: 0.02, smoke: 4, sparks: 0.6, quick: 3, dust: 1, wall: 0.5, knock: 0.4, dim: 0.15 }
// THE DOOR BATS HIM BACK OUT (ruling T127 y 9, the split of T127 bb). A take that carries the sling's name (EV.sling) is the way on which he
// never goes in: nothing of the lobby, the lift, the tower's inside or the roof is drawn by this cell; the tower's pay-out is the pay-out
// kit's own, hung on the take's names by itself. This cell's: the bat seen as its cause. On the sling's frame a flash on the door's leaf
// where it lets him go, behind him on his new way (`behind` balls from his middle, `size` against the kit's flare, `level`, `light` the share
// of its light on what stands by), sparks out of it (`sparks`, `quick`, `clear`, `gone`), a puff of dust thrown the way he is thrown (`puff`,
// `far`, `life`). No jet is laid: round the door his path behind him is a curve and the jet stood as long lines across the picture. `pay`: whether the pay-out kit's file in the tree
// knows this way (its calls are made only then). The flash is cut clear of his glass, seen round him. `lid`, `bend`: the size of the sparks
// off the pipe's cap and off its last bend on this way, the bend's the larger and living `bendLife` frames: the scene's last blow.
const SLING = { behind: 0.6, size: 1.5, level: 2, light: 0.3, lid: 1, bend: 1.4, bendLife: 6, bendDust: 2, ember: 0.6, tail: 2.5, sparks: 0.7, quick: 3, clear: 0.2, gone: 4, puff: 0.8, far: 0.6, life: 5, pay: true }
const slung = (): boolean => has(EV.sling) || has(EV.meet)
// HE IS FOUND INSIDE THE DOOR'S WINGS (ruling T130 aq 1, point 1), a trial behind a word of its own: on the frames the take has the door
// carry him, his fire's glow fills his glass and lights his rim, light only. Off: nothing of it.
const WINGS = { word: 'glowThroughWings', glow: 1, rim: 1, rise: [0.5, 0.8] as const, far: 16 }
const wingsOn = (): boolean => (switches as Record<string, unknown>)[WINGS.word] === true
// THE DOOR'S FIRST BLOW LARGER (the same ruling, point 2), behind its own word: `strike` and `sparks` stand in for the plain sizes.
// THE RAMP IS SEEN TO THROW HIM (ruling T130 aq 1, point 5), a trial behind a word of its own: the flash on the ramp's lip is larger by
// `size` and kept off his glass, the lip's sparks larger by `sparks`, and a second burst (`burst`, a share of the kit's) leaves the ramp's
// face under him where it struck him. Off: the throw as before.
const KICK = { word: 'rampKickSeen', size: 2, sparks: 1.8, burst: 0.9 }
const kickOn = (): boolean => (switches as Record<string, unknown>)[KICK.word] === true
// THE CARRIED FLAME LIES BACK ALONG HIS WAY (the critic's read of the throw: an upright flame on a ball that runs), a trial behind a word
// of its own: from this span's first frame the flame sequence 4 hands over leans back against his way, more each frame over `over` frames
// and by his pace, to `most` of its length laid back for each length it stands up. Off: upright as it is handed over.
const LEAN = { word: 'flameLeansBack', over: 6, most: 2.5 }
const leanOn = (): boolean => (switches as Record<string, unknown>)[LEAN.word] === true
// IN THE FLIGHT THE FAINT OUTER LIGHT OF HIS FIRE IS LEFT OUT (the effects kit's field for the dim folds round him in the dark), a trial
// behind a word of its own, from the throw to the door's blow. Off: the kit's fire as before.
const SKIRT = { word: 'flightSkirtOff' }
// The warm fire of the flight (the effects kit's field), behind a word of its own: off where the word is absent.
const WARM = { word: 'flightWarm' }
const warmOn = (): boolean => (switches as Record<string, unknown>)[WARM.word] === true
const skirtOff = (): boolean => (switches as Record<string, unknown>)[SKIRT.word] === true
const HARD = { word: 'doorBlowLarger', strike: 1.6, sparks: 1.2 }
const hardOn = (): boolean => (switches as Record<string, unknown>)[HARD.word] === true
// The door's last throw of him, at the drain: the sling's frame, or the last hurl of a take that names its hurls; none on a take with neither.
const lastThrow = (): number => { const h = rounds(BOUT.hurl, has); return has(EV.sling) ? at(EV.sling) : h.length ? Math.max(...h.map(at)) : -1 }
// THE BLOWS AT THE DOOR ON THAT WAY, each a flash and sparks AT THE PLACE OF CONTACT and nowhere else, the flash cut clear of his glass and held
// whole through the frames the take stands him on the blow (at the most `most`), then dying. `ahead`: the striker is before him on the way he
// came (the slingshot, the wing that meets him); else it is behind him on the way he leaves (the wing that slings or flings him). `size`,
// `sparks`: against the kit's flare and burst. A take without a name has no such blow.
// Every round of the bout and of the save has them (the families of BOUT): the wing that flings him, the slingshot that kicks him back, the wing
// that catches him, the wing that hurls him at the drain, the flipper that bats him back. `low`: the contact lies so many balls under his
// middle (the flipper strikes him at the floor, and its flash is seen under his glass, not across it).
const DOOR_BLOWS = [
  { family: BOUT.fling, size: 0.6, sparks: 0.5, low: 0 },
  { family: BOUT.kick, size: 1, sparks: 0.8, low: 0 },
  { family: BOUT.catch, size: 0.9, sparks: 0.8, low: 0 },
  { family: BOUT.hurl, size: 1, sparks: 0.8, low: 0 },
  { family: BOUT.bat, size: 0.5, sparks: 0.6, low: 0.5 }
] as const
const BOUT_ID = 60
// THE BLOWS OF THE DOOR'S LAPS AND OF ITS END THAT NO FAMILY ABOVE NAMES, a trial behind a word of its own (`word`): each name of `blows` the
// take carries before its last frame gets the same flash and sparks as a blow of the bout, on its own frame, at his rim and smaller than he.
// The place: where the struck thing is, read off his own way, the side his way is turned FROM (his way in less his way out); a blow that only
// slows him has it before him on the way he came (`turn`: the least such turn, as a length between the two ways' unit arrows, that counts).
// `size`, `sparks`: as DOOR_BLOWS; a hard blow the larger, a glance the smaller. `thrown`: the striker throws him and is behind him on the
// way he leaves. NOTHING OVER HIS GLASS: the flash is cut clear of his ball by the kit; the sparks are a burst round their place, so they are
// laid only where the place of contact lies at his side as the lens sees it (`side`: the most of the contact's arrow that may lie along the
// line from the lens to him); before him or beyond him they would fly across his glass and are left out.
// `level`: the flash's brightness, under the bout's own blows; `light`, `reach`: the share of its light thrown on what stands round it and how
// far in balls. `off`: the flare's middle in balls from his middle, a little beyond his rim, so the light stands between him and the thing
// struck and outside his own halo. `sparkOff`: a row's sparks are born that far from his middle, on the thing struck, small, so none flies
// back over his glass (a burst born at his rim crossed his glass on the pictures drawn).
// A CONTACT HIS GLASS HIDES GETS NOTHING: where the contact lies beyond him from the lens (`beyond`: the least of the contact's arrow that
// lies along the line from the lens through him) no flare and no spark is drawn; a lamp on the thing struck was drawn there and read as a
// pale wash wider than he, not as a contact.
// `lit`: the row is drawn. Only the rows whose light was seen at the contact on drawn pictures are lit; the others stay in the list, unlit,
// so each row keeps its own number among the kit's lights.
// `part`: the table's own name of the thing struck, where it has one that stands still: the light then sits on his rim toward the nearest
// point of that part, on the plate and on the wire themselves; an empty name: the place is read off his way as above.
const LAPS = { word: 'lapBlowsSeen', turn: 0.2, side: 0.5, level: 2, light: 0.5, reach: 2, beyond: 0.4, off: 0.75, sparkOff: 1, blows: [
  { name: 'plateFall', size: 0.45, sparks: 0.3, thrown: false, lit: true, part: 'corporate.boardroom.drop' },
  { name: 'plateWire', size: 0.4, sparks: 0, thrown: false, lit: false, part: 'corporate.top.guide.left' },
  { name: 'jarKick', size: 0.45, sparks: 0.3, thrown: false, lit: false, part: '' },
  { name: 'jarCorner', size: 0.45, sparks: 0.3, thrown: false, lit: true, part: '' },
  { name: 'jarPane', size: 0.4, sparks: 0, thrown: false, lit: false, part: '' },
  { name: 'jarPalm', size: 0.4, sparks: 0.3, thrown: false, lit: false, part: '' },
  { name: 'jarGuide', size: 0.4, sparks: 0, thrown: false, lit: false, part: '' },
  { name: 'goldStrike', size: 0.45, sparks: 0, thrown: false, lit: false, part: '' },
  { name: 'doorBat', size: 0.45, sparks: 0, thrown: true, lit: false, part: '' }
] } as const
// The point of a named part of the table nearest to a place on the floor: the table's drop plates whose name begins with `part` and its walls
// and wires of that name. Nothing so named: nothing.
const nearestOn = (part: string, p: { x: number; y: number }): { x: number; y: number } | undefined => {
  if (part === '') return undefined
  const pin = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v))
  const found: { x: number; y: number }[] = []
  for (const t of table.targets) if (t.id.startsWith(part)) found.push({ x: pin(p.x, t.box[0], t.box[0] + t.box[2]), y: pin(p.y, t.box[1], t.box[1] + t.box[3]) })
  for (const w of table.segs) if (w.id === part) {
    const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], t = pin(((p.x - w.a[0]) * dx + (p.y - w.a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1)
    found.push({ x: w.a[0] + dx * t, y: w.a[1] + dy * t })
  }
  return found.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]
}
const lapsOn = (): boolean => (switches as Record<string, unknown>)[LAPS.word] === true
// EVERY FLASH OF THE BOUT ON ITS CONTACT AND SMALLER THAN HE (ruling T131 i), a trial behind a word of its own (`word`). `off`: the place of contact
// in balls from his middle, at his rim; `most`: the largest flash against the kit's. A striker that stops or turns him (`before`) is before him on
// the way he came, whatever way he is carried on after it; one that throws him is behind him on the way he leaves.
const CONTACT = { word: 'flashOnContact', off: 0.55, most: 0.55, before: [BOUT.kick, BOUT.catch, BOUT.bat] as readonly string[] }
const contactOn = (): boolean => (switches as Record<string, unknown>)[CONTACT.word] === true
// A CONTACT THE LENS CANNOT SEE IS SHOWN OVER HIS CROWN, a trial behind a word of its own (`word`): where the place of contact lies beyond him
// from the lens (a wing that takes him as he comes up the table), his own glass hides the flash; the striker stands as high as he, so the
// flash is laid `lift` of a ball higher, at the height of his crown, and stands over his rim in the picture. Off: at his middle's height.
const OVER = { word: 'flashOverCrown', lift: 0.5 }
const overOn = (): boolean => (switches as Record<string, unknown>)[OVER.word] === true
// THE TWO KNOCKS OF THE END (the take's names `name`; a take without one draws nothing of it), each a trial behind a word of its own (`word`):
// the dead flipper he drops on and the globe lamp he strikes. Each is a flash at his rim on the striker's side, smaller than he (`size` against
// the kit's flare, `level` its brightness), `low` of a ball under his middle; `sparks` their size (none at nought); `dust` the level of a pale
// puff off the struck thing (none at nought), `wide` its half width in balls, `life` its frames. The flipper's is dull: dust and no sparks.
// `ahead`: the share of the contact's reach before him on his way at which it is laid.
// THE FLIPPER's KNOCK ON THE BAT ITSELF, a trial behind a word of its own (KNOCK_BAT's `word`): the light sits where his rim meets the dead
// bat: on his rim toward the nearest point of the nearest flipper's bat as it lies at rest, at the height of the bat's top (`top`, balls over
// the floor), not before him on his way. `size`, `level`: as in the table. No puff of dust with it: at the bat's end the puff lay across his
// glass and hid the light. Off, or a scene without the word: the knock stands as in the table.
const KNOCKS = [
  { word: 'flipperThudSeen', name: 'flipperThud', size: 0.45, level: 1.6, low: 0.4, ahead: 1, sparks: 0, dust: 2, wide: 0.6, life: 8 },
  { word: 'globeKnockSeen', name: 'globeKnock', size: 0.5, level: 2, low: 0, ahead: 1, sparks: 0.5, dust: 0, wide: 0, life: 0 }
] as const
const KNOCK_BAT = { word: 'knockOnBat', name: 'flipperThud', size: 0.55, level: 2, top: 0.46 }
// The point of the nearest flipper's bat, at rest, nearest to a place on the floor: on the bat's middle line from its pivot to its far end.
const nearestBat = (p: { x: number; y: number }): { x: number; y: number } | undefined => {
  const found: { x: number; y: number }[] = []
  for (const f of table.flippers) {
    const dx = (f.side === 'left' ? 1 : -1) * FLIP_REACH * COS25, dy = FLIP_REACH * SIN25
    const t = Math.max(0, Math.min(1, ((p.x - f.pivot[0]) * dx + (p.y - f.pivot[1]) * dy) / (dx * dx + dy * dy)))
    found.push({ x: f.pivot[0] + dx * t, y: f.pivot[1] + dy * t })
  }
  return found.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]
}
const KNOCK_ID = 28
// THE SMOKE COMES OUT OF THE CHUTE HE WENT DOWN, a trial behind a word of its own (`word`): on a take whose drain's gate stands well above the
// chute, the puff laid at the gate hangs between the flippers, far from where he was last seen. On: it leaves the place of his last frame on
// the table and is thrown `far` balls back up his way. Off: at the gate as before.
const CHUTE = { word: 'smokeFromChute', far: 0.3 }
const chuteOn = (): boolean => (switches as Record<string, unknown>)[CHUTE.word] === true
// HIS BALL STAYS PALE (ruling T131 ee 2), behind a word of its own (`word`): no glow of mine fills his glass. On the door's wing carries the
// fill is left out and a rim of light round him, outside his glass, finds him through the wing (the kit's flare as a halo, `halo` its size,
// `level` its brightness, none of its light on what stands by); at the hand-over from sequence 4 the glow lies along the inside of his rim only (the
// kit's own field), the middle of his glass clear; in the pipe nothing is laid in his glass.
const PALE = { word: 'paleBall', halo: 0.9, level: 1, id: 23 }
const paleOn = (): boolean => (switches as Record<string, unknown>)[PALE.word] === true
// HIS FIRE ENDS AT HIS RIM (ruling T131 hd; the effects kit's field of that name, given in every fire call of mine on a frame), a trial behind
// a word of its own (`word`), `share` the field's value: every piece of his fire, its pool on the floor behind his glass, its lamp and the coal
// in his glass are kept off the inside of his ball by the kit. Off, or a scene without the word: the field is not given and nothing changes.
const RIM = { word: 'fireEndsAtRim', share: 1 }
const rimFire = (): { pale?: number } => ((switches as Record<string, unknown>)[RIM.word] === true ? { pale: RIM.share } : {})
// IN THE PIPE HIS BALL IS PALE AND HIS FIRE IS BEHIND HIM (ruling T131 ee 2: no orange inside his rim), a trial behind a word of its own
// (`word`), for a take with the pipe's two blows whose lens does not show the cap's: nothing has been seen to put his fire out, so from the
// frame he is clear of the cap it burns on behind him, a short body along the tube (`long` balls at the most, never longer than his way
// out of the cap less `cap` balls, and not drawn under `least`, so none of it lies back over the cap), and the last bend's blow, which is
// seen, puts it down over the frames the cap's took. The cap's own sparks then fly at the cap's height, not at the table's. With it on no glow is laid inside his glass in the pipe: the orange that finds him on the pale board is outside his rim.
const BURNS = { word: 'pipeBurns', long: 2.5, cap: 0.9, least: 0.3 }
const pipeBurns = (): boolean => (switches as Record<string, unknown>)[BURNS.word] === true
// THE SMOKE OF THE PIPE'S FIRST KNOCK (ruling T131 dr), a trial behind a word of its own (`word`): the cap's blow puts his fire out, and its
// smoke is left in the pipe behind him. It leaves his place `after` frames past the blow, when the cap's own dust is done, `far` balls behind
// him on the way he came (`wide` its half width in balls, `level` its strength) and thins to nothing in `life` frames. Nothing follows it before the last bend. A take without the blow's name
// draws none of it; it is for a pass whose lens shows the blow itself, for it has no cause to show without that.
const WAKE = { word: 'pipeKnockSmoke', after: 4, far: 0.8, wide: 0.3, level: 2, life: 8, id: 25 }
const wakeOn = (): boolean => (switches as Record<string, unknown>)[WAKE.word] === true
// The frames of every blow of the bout and the save, the door's first among them.
const boutFrames = (): number[] => [spanTake.frameOf(EV.blow), ...DOOR_BLOWS.flatMap((B) => rounds(B.family, has).map(at))]
// `off`: the place of contact lies so many balls from his middle, clear of his rim as the lens sees it.
const STAND = { most: 4, near: 1e-6, strike: 1, off: 0.9 }
// The frames after `f` on which he keeps the place he has on `f`: the take's stand on a blow.
const standOf = (f: number): number => {
  const p = spanTake.ballAt(f)
  let s = 0
  while (s < STAND.most && Math.hypot(spanTake.ballAt(f + s + 1).x - p.x, spanTake.ballAt(f + s + 1).y - p.y, spanTake.ballAt(f + s + 1).z - p.z) < STAND.near) s++
  return s
}
// A blow's age for the kit with its stand taken out: it is on its own frame until the stand is over.
const heldAge = (n: number, f: number): number => (n < f ? n - f : Math.max(0, n - f - standOf(f)))
// HIS FIRE BURNS WITHOUT A BREAK FROM THE BORDER TO THE DOOR (ruling T127 bf, order 1), a trial behind a word of its own (`word`), read only
// with the one fire across the border: the carried flame does not die out on this span's first frames; it stands small on his crown at its last
// share until his own fire has come up after the throw, and gives way to it as that rises.
const UNBROKEN = { word: 'fireUnbroken' }
// THE LAST BEND GIVES UNDER HIM (ruling T127 hh), a trial behind a word of its own (`word`): the scene's last and hardest knock in the pipe.
// `knock`, `light`: its flare's size against the kit's and the share of its light on what stands by; `sparks`, `quick`, `clear`, `gone`: the
// sparks out of the wall, as the other blows have them; `dust`, `wide`: the pale puff off the wall, its level and its half width in balls.
const GIVE = { word: 'pipeGives', knock: 0.8, light: 0.3, sparks: 0.7, quick: 3, clear: 0.2, gone: 4, dust: 1, wide: 0.3 }
const giveOn = (): boolean => (switches as Record<string, unknown>)[GIVE.word] === true
// HE CLIMBING HQ (rulings T85 b 4, T93 a, T117 B 4). The floors' white flashes and their gold are the pay-out kit's and the light kit's (T85 b 2).
// THE TOP OF HQ IN THREE BEATS (rulings T121 Q, R, by the take). No frame is typed: each is told from the take.
// 1. THE STRIKE: on the take's last window (`name`; a take without it: the first frame he no longer rises) his crown is at the roof's underside.
// A small flash on the underside at his crown and sparks out of it: a true touch, small, not the picture's largest thing. `flash` its size against
// the kit's flare, `level` its brightness, `light` the share of its light on what stands by, `touch` how far over his crown its middle lies (it
// lies from his crown up onto the roof), `sparks`, `quick`, none born within `clear` balls of the place, all gone in `gone` frames; `fore`: the
// sparks are born so far before the front's face (behind the front they are hidden by the house).
// 2. HE DROPS: the strike's flash stays on the roof, above him, and dies there.
const TOP = { name: 'window.6', flash: 0.5, level: 2, light: 0.3, touch: -0.1, fore: 0.3, sparks: 0.4, quick: 3, clear: 0.2, gone: 4 }
// 3. THE ROOF'S BURST, on the roof's own name: the largest and brightest thing of the top of HQ, ABOVE AND BEHIND HIM at the roof's back, and he
// leaves it downward and to the front. `size`, `level`, `light`: the kit's flare there; `back`: how far up the table from the front's face it
// lies, as a share of the house's depth, `over` balls over the roof's top; `sparks`, `quick`: the kit's largest burst of sparks out of it. The coins, the gold flash and the hole in
// the front are the pay-out kit's, on the same frame.
const BURST = { size: 1.6, level: 2, light: 2, back: 0.7, over: 0.5, sparks: 1, quick: 3 }
const HQ = table.models.find((x) => x.id === 'corporate.hq')!
// The lens's eye on a frame in the table's own balls (z a middle's height), read back through the pose kit's glass: none of its figures is typed.
const eyeAt = (a: Parameters<Draw>[0]): kit.Place | undefined => {
  const e = lens(a)?.eye as V3 | undefined
  if (!e) return undefined
  const w = (x: number, y: number, z: number): V3 => glassOf({ x, y, z: z - 0.5, vx: 0, vy: 0, vz: 0 }).at
  const o = w(0, 0, 0), i = w(1, 0, 0), j = w(0, 1, 0), k = w(0, 0, 1)
  return { x: (e[0] - o[0]) / (i[0] - o[0]), y: (e[1] - o[1]) / (j[1] - o[1]), z: (e[2] - o[2]) / (k[2] - o[2]) }
}
// A place inside the house as the lens sees it, brought forward along the line of sight to the page's row `y` (before the house's front, where
// the house does not hide it): it stands on the same spot of the picture.
const before = (p: kit.Place, eye: kit.Place | undefined, y: number): kit.Place => {
  if (!eye || !(eye.y > y) || !(y > p.y)) return p
  const t = (y - p.y) / (eye.y - p.y)
  return { x: p.x + (eye.x - p.x) * t, y, z: p.z + (eye.z - p.z) * t }
}
// The last frame before the roof's name on which he still rises, and the frame of the strike.
const roofStruck = (): number => { let f = spanTake.frameOf(EV.roof); const low = spanTake.frameOf(EV.window); while (f > low && !(spanTake.ballAt(f).vz > 0)) f--; return f }
const strikeAt = (): number => (has(TOP.name) ? spanTake.frameOf(TOP.name) : roofStruck() + 1)
// IN THE RISER (rulings T118 beside, T120 R2): on the pipe's first frames he is under the old page's riser cap, unseen, and what stands is that cap
// with HIS LIGHT COMING UP IN IT: a small flare at his own place, whole on each frame, rising to the lid's blow. `size` against the kit's flare,
// `from` and `to` its level on the cut's frame and on the last before the blow, `light` the share of its light on the cap round it.
const RISER = { size: 0.6, from: 0.4, to: 0.8, light: 0.6 }
// The gate of Corporate's drain: the sparks of his blow on it, as the ramp's throw has them; none born within `clear` balls of his middle (none on his glass's rim); all gone in `gone` frames.
const GATE = { sparks: 0.6, quick: 3, clear: 0.9, gone: 4 }
// THE GATE's SPARKS COME AFTER HE IS GONE, a trial behind a word of its own (`word`): on the frames he is seen going down nothing of the burst
// lies over him; the sparks are born on the frame he is in the pipe. Off, or a scene without the word: on the gate's own frame as before.
const GATE_AFTER = { word: 'gateSparksAfter' }
// The puff out of the drain's mouth after he has gone in: `puff` its level, `far` how far it is thrown in balls, `life` its frames.
const MOUTH = { puff: 1, far: 0.8, life: 6 }
// THE MOUTH IS NOT EMPTY AFTER HIM (the critic's read of pass 10's drop: a burst, then an empty chute), a trial behind a word of its own:
// the puff stays over the mouth (`far`), and his light is seen down in it from the frame he is in the pipe, dying over `glow` (its levels
// by frame; `size` against the kit's flare, `deep` balls under the gate, `light` its share on the chute round it). Off: the puff as before.
const HOLE = { word: 'mouthGlows', far: 0.15, glow: [0.6, 1, 0.8, 0.55, 0.35, 0.2] as const, size: 0.5, deep: 0.5, light: 0.4 }
const holeOn = (): boolean => (switches as Record<string, unknown>)[HOLE.word] === true
// The join with Thursday's film: his glass's glow holds until `hold` frames before the span's end and falls evenly over them to none on the last frame, with his fire.
const JOIN = { hold: 4 }
// THE WAY DOWN (ruling T121 B 3): he rolls at the lens, so a long fire behind him stands far up the table over HQ's door, loose from him. From
// the landing his fire's body is no longer than `long` balls: it stands at his back, over his glass.
const DOWN = { long: 2.5 }
// WAY 1 (rulings T91 C 19, C 24 (2), C 30; the scene's switch `pipeSpent`, read through the pose kit's `spentLean`: on where the word is not there):
// he spends himself from the lid's blow, and the orange in his glass falls with that same share (the pose kit's `spending`), none left when he is
// wholly spent. `rise`: the frames over which it comes up as he comes out from under the cap, so that it does not stand whole on its first frame.
// `seen`: the kit's glow is not seen under about this level (SEEN on the drawn frames: a fifth of it left no orange), so what is left of it is laid
// over the levels that are seen and it steps down frame by frame to the last. With the switch off nothing of it is drawn.
const SPENT = { rise: 2, seen: 0.2 }
const spentOn = (): boolean => spentLean() > 0
const wayOf = (f: number): { x: number; y: number; z: number } => { const p = spanTake.ballAt(f - 1), q = spanTake.ballAt(f); return { x: q.x - p.x, y: q.y - p.y, z: q.z - p.z } }

export const draw: Draw = (a, out) => {
  const n = a.n
  const list = calls(n)
  const level = (name: string): number => list.find((c) => c.name === name)?.level ?? 0
  const age = (name: string): number => list.find((c) => c.name === name)?.age ?? -1
  const b = spanTake.ballAt(n)
  const ball = placeOf(b)
  // Where he was `back` frames ago. Over the cut into the pipe (the one leap of the span) his way is carried back from where he is, so that no fire
  // and no coin is drawn across the leap.
  const ride = spanTake.frameOf(EV.cutRide)
  const lapse = (back: number): number => spanTake.timeAt(n) - spanTake.timeAt(n - back)
  // On the way on which the door bats him his fire's track does not reach back before the blow at the door: he came at the door through the
  // air past the lens, and a track laid back there drew his flames as long straight lines from the lens to the door's foot.
  // No flame is laid along a road he flew before a blow (ruling T130 b): his fire's track reaches back no further than the latest blow on him.
  const struck = slung() ? Math.max(-1, ...boutFrames().filter((f) => f <= n)) : -1
  const heldBack = (back: number): number => (struck >= 0 ? Math.max(n - back, struck) : n - back)
  const was = (back: number): kit.Place => (n >= ride && n - back < ride ? { x: ball.x - b.vx * lapse(back), y: ball.y - b.vy * lapse(back), z: ball.z - b.vz * lapse(back) } : placeOf(spanTake.ballAt(heldBack(back))))
  const m = machine(n, spanTake)
  // The lamps and the dark are the light kit's (the table cell's one call); this cell draws only what burns and breaks.
  // Frames since the last flip (sequence 4's click3), by the take's name.
  const flip = has(HANDED.click) ? n - at(HANDED.click) : HANDED.jet
  // The lid's blow puts all his fire down (ruling T118 Q3): whole on the blow's own frame, none `PIPE.down` frames after it and never again.
  // IN THE RISER AND UNDER ITS CAP HE IS UNSEEN, AND SO IS HIS FIRE (the critic's read of sheet be29a560: a flame on the cap before anything
  // strikes it reads as a cap that burns, and his fire over the cap's wall makes the steel see-through): from the cut no fire of his is drawn
  // over the cap; the blow is told by the flash and the sparks out of the cap, and he comes out with his fire down.
  // (With the trial of BURNS on: from the frame he is out from under the cap he burns on behind him to the last bend's blow, see BURNS.)
  // How far he is from the cap's mouth, his own half and the cap's reach (`cap`) taken off: the body of fire is never longer than that, so
  // none of it lies back over the cap's steel, and it is not drawn before it is `least` long.
  const lidB = has(EV.turn1) ? spanTake.ballAt(at(EV.turn1)) : b
  const clearOf = Math.hypot(b.x - lidB.x, b.y - lidB.y, b.z - lidB.z) - BURNS.cap
  const burnsOn = pipeBurns() && has(EV.turn1) && has(EV.turn2) && n >= at(EV.turn1) + PIPE.out && clearOf >= BURNS.least
  const put = has(EV.turn1) ? (n >= ride ? (burnsOn ? Math.max(0, Math.min(1, 1 - (n - at(EV.turn2)) / PIPE.down)) : 0) : 1) : 1
  // With the one fire across the border (see CARRY) this span's own fire is not there before the ramp takes him and comes up over the ramp.
  const handed = handedOn()
  const throwAt = spanTake.frameOf(EV.throw), rampAt = has(CARRY.ramp) ? at(CARRY.ramp) : throwAt
  // The comet's own fire is whole from the frame the ramp throws him; before it, over the ramp, sparks alone (below).
  // The climb's trial (see CLIMB): from the door's blow to the strike his fire is as large as his pace.
  const climb = climbOn() && !slung() && n >= spanTake.frameOf(EV.blow) && n < strikeAt()
  const tower = climb && n >= spanTake.frameOf(EV.window)
  const streak = 0.5 + (b.speed / FULL) * (FULL / 60) * CLIMB.streak
  const down = (back: number): kit.Place => ({ x: ball.x, y: ball.y, z: ball.z - Math.min(reach, CLIMB.lag * back) - CLIMB.slip * back })
  // With the one fire across the border his own fire is not there on the ramp nor over the throw, while the lens looks along his way (the
  // kit's fire stands over his crown in that view): sparks and their trail until then, and the fire comes up over `rise` once the lens is round.
  const flown = Math.floor(n + 1e-6) - throwAt
  // THE BAND OVER THE DOORS STANDS BEFORE HIM (the table's part, at rest): his fire is no light on its face. By the lens's own eye: `under` the band
  // (seen in the doorway) his fire is whole; while its root would lie on the band's face it is not drawn; over the band it is as long as the room
  // between his underside and the band's upper edge as the lens sees it, and no larger than that room lets it be.
  const lensEye = eyeAt(a), frontY = pay.hqPanes.at.y, firstFloor = CLIMB.floor + CLIMB.from
  const bandTop = has(firstFloor) ? spanTake.ballAt(at(firstFloor) - 1).z + 0.5 : 0
  const sightAt = (z: number): number => (lensEye && lensEye.y > frontY ? lensEye.z + ((z - lensEye.z) * (lensEye.y - b.y)) / (lensEye.y - frontY) : z)
  const foot = b.z - 0.5, inDoor = foot <= sightAt(bandTop - CLIMB.band) + CLIMB.shy
  const reach = !tower || !has(firstFloor) || inDoor ? streak : Math.max(0, Math.min(streak, foot - sightAt(bandTop) - CLIMB.shy))
  const pace = Math.min(1, tower ? CLIMB.base + (1 - CLIMB.base) * (b.speed / FULL) ** CLIMB.curve : b.speed / FULL)
  const fire = climb ? (reach < CLIMB.least ? 0 : Math.min(pace, reach / CLIMB.short)) * put : level(FX.comet) * put * (handed ? 1 : flown < CARRY.dark ? 0 : CARRY.rise[flown - CARRY.dark] ?? 1)
  // Sequence 4's flame, carried on over this span's first frames and out.
  const over = has(CARRY.span) ? Math.floor(n + 1e-6) - at(CARRY.span) : -1
  const risen = flown < CARRY.dark ? 0 : CARRY.rise[flown - CARRY.dark] ?? 1
  const kept = unbrokenOn() && risen < 1
  if (!handed && over >= 0 && (over < CARRY.fall.length || kept)) {
    const share = CARRY.last * (unbrokenOn() ? 1 - risen : CARRY.fall[over]!), reach = CARRY.reach * CARRY.last
    const t3 = spanTake.frameOf(HANDED.click), p0 = spanTake.ballAt(t3), p1 = spanTake.ballAt(t3 + 3)
    const fl = Math.hypot(p1.x - p0.x, p1.y - p0.y), wl = Math.hypot(CARRY.up, 1)
    const up = { x: (p1.x - p0.x) / fl / wl, y: (p1.y - p0.y) / fl / wl, z: CARRY.up / wl }
    const flat = Math.hypot(b.vx, b.vy), back = leanOn() && flat > 0 ? LEAN.most * Math.min(1, over / LEAN.over) * Math.min(1, b.speed / FULL) : 0
    const lw = Math.hypot(up.x - (b.vx / (flat || 1)) * back, up.y - (b.vy / (flat || 1)) * back, up.z)
    const w = { x: (up.x - (b.vx / (flat || 1)) * back) / lw, y: (up.y - (b.vy / (flat || 1)) * back) / lw, z: up.z / lw }
    const behind = (back: number): kit.Place => { const d = Math.min(reach, CARRY.lag * back) + CARRY.slip * back; return { x: ball.x + w.x * d, y: ball.y + w.y * d, z: ball.z + w.z * d } }
    kit.comet(out, { n, ball, ...rimFire(), was: behind, lit: litAge(n), level: CARRY.level * share, long: CARRY.reach / CARRY.level, near: [0, 0] })
  }
  // THE RAMP STRIKES HIS FIRE: on each frame it has him, sparks leave its face behind and under him, each burst larger than the last, the older
  // ones left behind him on his trail.
  if (!handed) for (let f = rampAt; f <= throwAt; f++) {
    const k = throwAt - rampAt > 1 ? Math.min(1, (f - rampAt) / (throwAt - rampAt - 1)) : 1, S = CARRY.struck
    kit.sparks(out, { id: BLOW_ID + S.id + (f - rampAt), at: placeOf(spanTake.ballAt(f - S.behind)), age: n - f, quick: S.quick, size: S.size[0] + (S.size[1] - S.size[0]) * k, frames: S.gone, clear: S.clear })
  }
  if (fire > 0) {
    kit.comet(out, { n, ball, ...rimFire(), was: tower ? down : was, ...(tower ? { long: reach / fire, near: [0, 0] as const } : {}), lit: has(HANDED.lit) ? n - at(HANDED.lit) : litAge(n), air: climb ? n - spanTake.frameOf(EV.blow) + 1 : b.st === 'air' ? n - spanTake.frameOf(!slung() && n >= spanTake.frameOf(EV.roof) ? EV.roof : EV.throw) : b.st === 'roll' && n < spanTake.frameOf(EV.throw) ? Math.max(0, flip) : 0, level: fire, ...(slung() && n >= spanTake.frameOf(EV.blow) && n < lastThrow() ? { long: SLING.tail } : {}), ...(tossOn() && warmOn() && kitStreak && flown >= 0 && n < spanTake.frameOf(EV.blow) ? { warm: 1 } : {}), ...(skirtOff() && flown >= 0 && n < spanTake.frameOf(EV.blow) ? { skirt: 0 } : {}), ...(n >= spanTake.frameOf(EV.winLand) && n < ride ? { under: true, long: DOWN.long } : {}), ...(n >= ride ? { long: burnsOn ? Math.min(BURNS.long, clearOf) : PIPE.long, piece: PIPE.piece, near: [0, 0] as const } : {}) })
    // The crown burns at his fire's own level (the kit writes his fire anew on this call: one level for both).
    if (!tower) kit.crown(out, { n, ball, ...rimFire(), was, k: Math.min(1, b.speed / FULL), level: fire })
    // The tail no broader than he (see TAIL): in the flight alone, written into the kit's own marks of this frame.
    if (tailOn() && !tower && flown >= 0 && n < spanTake.frameOf(EV.blow)) for (const it of out) {
      const v = (it as { v?: number[] }).v
      if (v && it.id === TAIL.rough && v.length > 5) v[5] = Math.min(v[5]!, TAIL.slim)
      if (v && it.id === TAIL.cut && v.length > 4) { v[3] = TAIL.far[0]; v[4] = TAIL.far[1] }
      if (v && it.id === TAIL.body && v.length > 6 && has(TAIL.after) && n >= at(TAIL.after)) { v[2] = Math.min(v[2]!, TAIL.half); v[6] = Math.min(v[6]!, TAIL.stray) }
    }
    // His fire's root narrow where the rail holds him (see ROOT).
    if (rootOn(n)) for (const it of out) {
      const v = (it as { v?: number[] }).v
      if (v && it.id === ROOT.body) v[2] = Math.min(v[2]!, ROOT.half)
    }
  }
  // His light while the plate hides him (see PLATE): the tongue is rooted on his crown, or at the plate's upper edge as the lens sees it on
  // his line while his crown is still under that edge, so that none of it lies on the plate's face.
  if (plateOn() && has(firstFloor)) {
    const t = Math.floor(n + 1e-6) - at(firstFloor) + PLATE.lead
    if (fire <= 0 && t >= 0 && t < PLATE.tongue.length && b.z + 0.5 < sightAt(bandTop) + PLATE.over) {
      const root = { x: ball.x, y: ball.y, z: Math.max(b.z + 0.5, sightAt(bandTop) + PLATE.over) - 0.5 }
      const up = (back: number): kit.Place => ({ x: root.x, y: root.y, z: root.z + Math.min(PLATE.reach, PLATE.lag * back) + PLATE.slip * back })
      kit.comet(out, { n, ball: root, ...rimFire(), was: up, lit: has(HANDED.lit) ? n - at(HANDED.lit) : litAge(n), level: PLATE.tongue[t]!, long: PLATE.reach / PLATE.tongue[t]!, near: [0, 0] })
    }
  }
  // WAY 1: in the pipe, from the frame his rim comes out from under the cap, the orange of his fire stands in his glass and falls with his spending.
  // The fire behind him stays down from the lid's blow (ruling T118 Q3: one event, no relighting): the kit's shortest body of fire is longer than
  // his way out of the cap until he is nearly spent, so it would lie on the cap's steel or light anew.
  const lidAt = has(EV.turn1) ? at(EV.turn1) : n + 1
  const left = spentOn() && n >= lidAt + PIPE.out ? (1 - spending(n, lidAt)) * Math.min(1, (n - lidAt - PIPE.out + 1) / SPENT.rise) : 0
  // On the way on which the door bats him (ruling T127 bg 3): pale glass on the pale page was not found, so the orange of his fire stays in his
  // glass at `ember` or more from the frame he is out from under the cap, and falls evenly to none over the span's last frames, where
  // Thursday's film takes over his arrow in clear glass. Light only: nothing of him is redrawn.
  const ember = slung() && n >= lidAt + PIPE.out ? SLING.ember * Math.max(0, Math.min(1, (spanTake.frameOf(EV.cutPage) - 1 - n) / (JOIN.hold - 1))) : 0
  const inGlass = pipeBurns() || paleOn() ? 0 : Math.max(left > 0 ? SPENT.seen + (1 - SPENT.seen) * left : 0, ember)
  if (inGlass > 0) kit.glow(out, { n, ball, level: inGlass })
  // The flip's jet runs out behind him, and his glass is held as sequence 4 hands it over, until the ramp throws him.
  if (handed && flip >= 0 && flip < HANDED.jet) kit.jet(out, { n, ball, ...rimFire(), was, age: flip, frames: HANDED.jet })
  if (handed && flip >= 0 && flip < BORDER.frames) {
    const deg = spanTake.trackAt(BORDER.track, n)
    if (flip < BORDER.ring) kit.flipperRing(out, { flipper: FLIPPER, deg, n, state: 'lit', k: 1 - flip / BORDER.ring })
    // The way the flipper lies from its pivot on this frame, and the place on its middle line nearest him, on its top.
    // The track is in degrees: a quarter turn is 90 of them.
    const turn = (deg / 90) * (Math.PI / 2)
    const ux = -Math.cos(turn), uy = Math.sin(turn)
    const along = (b.x - FLIPPER.pivot[0]) * ux + (b.y - FLIPPER.pivot[1]) * uy
    kit.blow(out, { id: BORDER.blowId, at: { x: FLIPPER.pivot[0] + ux * along, y: FLIPPER.pivot[1] + uy * along, z: floorZ(BORDER.tier) + BORDER.top }, age: flip, size: BORDER.size, frames: BORDER.frames, light: BORDER.light })
    if (flip + BORDER.jab < BORDER.frames) kit.clickLight(out, { id: BORDER.glowId, at: { x: b.x, y: b.y, z: b.z + 0.5 }, age: flip + BORDER.jab })
  }
  const held = Math.max(0, Math.min(1, 1 - (n - spanTake.frameOf(EV.throw)) / HANDED.fall))
  if (handed && held > 0) {
    kit.glow(out, { n, ball, level: HANDED.glow * held, ...(paleOn() ? { rim: true } : {}) })
    kit.glassRing(out, { ball, k: HANDED.rim * held })
  }
  if (level(FX.jetFlare) > 0 && !climbOn()) kit.jet(out, { n, ball, ...rimFire(), was, age: age(FX.jetFlare), frames: spanTake.frameOf(EV.torn) - spanTake.frameOf(EV.blow) })
  if (!slung() && level(FX.doorWreck) > 0) pay.shards(out, { id: 1, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.torn))), way: wayOf(spanTake.frameOf(EV.torn)), age: age(FX.doorWreck), ball })
  const gold = list.find((c) => c.name === FX.goldFlood)
  if (!slung() && gold?.at) pay.goldFlood(out, { from: { x: gold.at[0] - 1, y: gold.at[1], w: 2, h: 0.1, z: gold.at[2] }, k: gold.level, ball })
  // No ring of his glass stands in the doorway once HQ has him (ruling T76 a): inside he is told by his light climbing behind the panes, below.
  // The pay-out is paid to him (ruling T47): the floors pay as he climbs, the roof's burst throws him out and he flies and rolls on its coins to the pipe.
  // His place on every frame of the climb is handed to the pay-out (ruling T85 b): the gold is open round him, each floor's white flash stands round
  // him, and no coin leaves from his column.
  // (He is still behind the front on the roof's own frame: his place is handed on it too, so the gold panes are open round him there.)
  const climbs = !slung() && n >= spanTake.frameOf(EV.window) && n < spanTake.frameOf(EV.roof) + 1
  // On the way on which the door bats him out the pay-out kit hangs its own things on the take's names; they are called once its file knows that way.
  const paid = !slung() || SLING.pay
  if (paid) pay.jackpotCoins(out, { n, ball, ...(climbs ? { column: ball } : {}) })
  if (climbOn()) for (let i = out.length - 1; i >= 0; i--) if (out[i]!.id.includes(CLIMB.flash)) out.splice(i, 1)
  // His column of HQ's front breaks one floor ahead of him (ruling T95): its small shards are the pay-out kit's, by the take's names.
  if (paid) pay.columnShards(out, { n, ball })
  if (paid) pay.streamCoins(out, { n, ball, was: was(1) })
  // Shot 5.6 alone: the coins that go into the pipe behind him, gone before its last six frames (the pay-out kit reads the names itself).
  if (paid) pay.pipeCoins(out, { n, ball, was: was(1) })
  // THE BLOWS OF THE SPAN, each held on its name's frame and the three after, dying (ruling T48, point 6, made exact 4:13 AM): the ramp's throw, the
  // revolving door, the roof's burst, the gate of Corporate's drain. The kit's blow is full on its own frame; its height is the floor and half a ball.
  const blowAt = (name: string): kit.Place => { const p = spanTake.ballAt(spanTake.frameOf(name)); return { x: p.x, y: p.y, z: p.z } }
  // hqStrike, the scene's largest (rulings T66 e, T67 a): the pay-out's gold flash at the door, and the kit's flare as a halo BEHIND AND ROUND his
  // glass, nothing of it over him, its light on all that stands by.
  pay.flash(out, { at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.blow))), age: n - spanTake.frameOf(EV.blow), gold: true, ball, ...(climbOn() ? { size: CLIMB.rays, life: slung() ? Math.min(CLIMB.raysLife, Math.min(...boutFrames().filter((f) => f > spanTake.frameOf(EV.blow)), lastThrow()) - spanTake.frameOf(EV.blow)) : CLIMB.raysLife } : {}) })
  // The flash lies over the whole frame on the name's own frame and dies on the three after, open round his glass (ruling T66 e).
  // (With the climb's trial on the door's blow is a thing at the door's leaf and his rim: no flash over the whole frame, the halo's light `door`.)
  if (!climbOn()) pay.flash(out, { at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.blow))), age: n - spanTake.frameOf(EV.blow), gold: true, ball, fill: 0, life: 1, fade: 3 })
  // On the way on which the door bats him the halo itself is not drawn (its light on what stands by stays): the flash sits at the place of contact.
  kit.blow(out, { id: BLOW_ID, at: blowAt(EV.blow), age: n - spanTake.frameOf(EV.blow), size: STRIKE.size, around: true, light: climbOn() ? CLIMB.door : STRIKE.light, ...(slung() ? { flare: false } : {}) })
  // The leaf he strikes, on the blow's own frame (the climb's trial): its edge lit beside him, ahead on his way and over his middle, and dust off it.
  if (climbOn()) {
    const f = spanTake.frameOf(EV.blow), p = spanTake.ballAt(f), w = wayOf(f), L = CLIMB.leaf, wl = Math.hypot(w.x, w.y) || 1
    // On the batted way the flash is ON the contact: the leaf's face before him on his way, at his middle's height (not up at the leaf's top).
    const edge = slung() ? { x: p.x + (w.x / wl) * STAND.off, y: p.y + (w.y / wl) * STAND.off, z: p.z } : { x: p.x + (w.x / wl) * L.ahead, y: p.y + (w.y / wl) * L.ahead, z: p.z + L.up }
    kit.blow(out, { id: BLOW_ID + CLIMB.id + 2, at: edge, age: slung() ? heldAge(n, f) : n - f, size: slung() ? (hardOn() ? HARD.strike : STAND.strike) : L.size, level: CLIMB.level, light: L.light, ...(slung() ? { clear: [b], ...(reachOn() && n < f + standOf(f) + 1 ? { clearTo: REACH.to } : {}) } : {}) })
    // On the way on which the door bats him: sparks out of that place too, on the strike's frame and the frames after.
    if (slung()) kit.sparks(out, { id: BLOW_ID + 22, at: edge, age: n - f, quick: SLING.quick, size: hardOn() ? HARD.sparks : SLING.sparks, clear: SLING.clear, frames: SLING.gone + standOf(f) })
    kit.dust(out, { id: BLOW_ID + CLIMB.id + 3, from: { x0: edge.x - L.wide, x1: edge.x + L.wide, y: edge.y, z: edge.z }, age: n - f, level: L.dust, grit: true, frames: L.frames, drop: L.up + 0.5 })
    // Dust off the place his rim meets the leaf, flung back along his way in (ruling T125 kk 3).
    if (farPuffOn()) kit.snuff(out, { id: BLOW_ID + CLIMB.id + 4, at: { x: p.x + (w.x / wl) * FARPUFF.ahead, y: p.y + (w.y / wl) * FARPUFF.ahead, z: p.z - 0.5 }, way: { x: w.x, y: w.y }, age: n - f, far: FARPUFF.far, level: L.puff, frames: L.puffLife })
    else kit.snuff(out, { id: BLOW_ID + CLIMB.id + 4, at: { x: p.x - (w.x / wl) * L.behind, y: p.y - (w.y / wl) * L.behind, z: p.z - 0.5 }, way: { x: -w.x, y: -w.y }, age: n - f, far: L.back, level: L.puff, frames: L.puffLife })
  }
  // The ramp's throw (rulings T73 a, T76 b): a flash at the ramp's lip, a thing there and no lift of the whole picture's light.
  // It stands round his glass as a halo and goes with him, nothing of it over him (he is at the lip on that frame: his arrow is read in it), and is
  // out with the sparks.
  if (handed && n - spanTake.frameOf(EV.throw) < THROW.gone) kit.blow(out, { id: BLOW_ID + 1, at: { x: b.x, y: b.y, z: b.z }, age: n - spanTake.frameOf(EV.throw), size: 1, level: THROW.flash, light: THROW.light, around: true })
  // The top of HQ (see TOP, BURST). The strike: a small flash on the roof's underside at his crown, sparks out of it; it stays there as he drops.
  // Each is laid before the house's front on the line of sight, so that the house does not hide it.
  const top = strikeAt(), crown = spanTake.ballAt(top), hit = n - top, eye = eyeAt(a), face = pay.hqPanes.at.y + TOP.fore
  const touch = before({ x: crown.x, y: crown.y, z: crown.z + 0.5 + TOP.touch }, eye, face)
  if (!slung()) kit.blow(out, { id: BLOW_ID + 10, at: touch, age: hit, size: TOP.flash, level: TOP.level, light: TOP.light })
  if (!slung()) kit.sparks(out, { id: BLOW_ID + 7, at: touch, age: hit, quick: TOP.quick, size: TOP.sparks, clear: TOP.clear, frames: TOP.gone })
  // The glass floors he bores through (see CLIMB), each a blow on its own name.
  if (climbOn() && !slung()) for (let i = CLIMB.from; has(CLIMB.floor + i) && at(CLIMB.floor + i) < top; i++) {
    const f = at(CLIMB.floor + i), t = Math.floor(n + 1e-6) - f, edgeZ = sightAt(bandTop), F = CLIMB.flares[(i - CLIMB.from) % CLIMB.flares.length]!
    // Begun on the name's frame, largest on the frame after it (the take's crown is a fifth of a ball through the floor there), then gone.
    const share = t === 0 ? CLIMB.begun : t === 1 ? 1 : 0
    if (share > 0) for (let j = 0; j < F[2]; j++) {
      const spot = before({ x: b.x + F[1] * j, y: b.y, z: Math.max(b.z + 0.5, edgeZ) + CLIMB.up + CLIMB.step * j }, eye, face)
      kit.blow(out, { id: BLOW_ID + CLIMB.id + i * 4 + j, at: spot, age: 0, size: F[0] * share * CLIMB.less ** j, level: CLIMB.level * share, light: j === 0 ? CLIMB.light : 0 })
    }
  }
  // The roof's burst, above and behind him at the roof's back.
  const burst = n - spanTake.frameOf(EV.roof)
  const back = before({ x: crown.x, y: HQ.box[1] + HQ.box[3] * (1 - BURST.back), z: floorZ(HQ.tier) + (HQ.base ?? 0) + HQ.h + BURST.over }, eye, face)
  if (!slung()) kit.blow(out, { id: BLOW_ID + 2, at: back, age: burst, size: BURST.size, level: BURST.level, light: BURST.light })
  if (!slung()) kit.sparks(out, { id: BLOW_ID + 8, at: back, age: burst, quick: BURST.quick, size: BURST.sparks })
  // The blows of the backhand (see DOOR_BLOWS).
  if (slung()) for (const [k, B] of DOOR_BLOWS.entries()) for (const [r, name] of rounds(B.family, has).entries()) {
    const id = BLOW_ID + BOUT_ID + (k * (BOUT.most + 1) + r) * 2
    // Where the striker is: before him on the way he came if he turns on this frame; behind him on the way he leaves if he has turned already.
    const f = at(name), p = spanTake.ballAt(f), stand = standOf(f), came = wayOf(f), goes = wayOf(f + stand + 1), ahead = contactOn() ? CONTACT.before.includes(B.family) : came.x * goes.x + came.y * goes.y < 0
    const w = ahead ? came : goes, wl = Math.hypot(w.x, w.y) || 1, side = ahead ? 1 : -1, off = contactOn() ? CONTACT.off : STAND.off
    const flat = { x: p.x + side * (w.x / wl) * off, y: p.y + side * (w.y / wl) * off, z: p.z - B.low }
    const hid = overOn() && eye !== undefined && (flat.x - p.x) * (p.x - eye.x) + (flat.y - p.y) * (p.y - eye.y) > 0
    const touch = hid ? { ...flat, z: flat.z + OVER.lift } : flat
    kit.blow(out, { id, at: touch, age: heldAge(n, f), size: contactOn() ? Math.min(B.size, CONTACT.most) : B.size, level: SLING.level, light: SLING.light, clear: [b] })
    kit.sparks(out, { id: id + 1, at: touch, age: n - f, quick: SLING.quick, size: B.sparks, clear: SLING.clear, frames: SLING.gone + stand })
  }
  // The blows of the laps and of the end (see LAPS).
  if (slung() && lapsOn()) for (const [i, B] of LAPS.blows.entries()) {
    if (!B.lit || !has(B.name) || at(B.name) >= at(EV.cutPage)) continue
    const id = BLOW_ID + BOUT_ID + (DOOR_BLOWS.length * (BOUT.most + 1) + i) * 2
    const f = at(B.name), p = spanTake.ballAt(f), stand = standOf(f), came = wayOf(f), goes = wayOf(f + stand + 1)
    const cl = Math.hypot(came.x, came.y) || 1, gl = Math.hypot(goes.x, goes.y) || 1
    const turn = { x: came.x / cl - goes.x / gl, y: came.y / cl - goes.y / gl }, tl = Math.hypot(turn.x, turn.y)
    const on = nearestOn(B.part, p), ol = on ? Math.hypot(on.x - p.x, on.y - p.y) : 0
    const to = on && ol > 0 ? { x: (on.x - p.x) / ol, y: (on.y - p.y) / ol } : B.thrown ? { x: -goes.x / gl, y: -goes.y / gl } : tl >= LAPS.turn ? { x: turn.x / tl, y: turn.y / tl } : { x: came.x / cl, y: came.y / cl }
    const touch = { x: p.x + to.x * LAPS.off, y: p.y + to.y * LAPS.off, z: p.z }, born = { x: p.x + to.x * LAPS.sparkOff, y: p.y + to.y * LAPS.sparkOff, z: p.z }
    const el = eye ? Math.hypot(eye.x - p.x, eye.y - p.y) || 1 : 1
    const toLens = eye ? (to.x * (eye.x - p.x) + to.y * (eye.y - p.y)) / el : 1, along = Math.abs(toLens)
    if (-toLens >= LAPS.beyond) continue
    kit.blow(out, { id, at: touch, age: heldAge(n, f), size: Math.min(B.size, CONTACT.most), level: LAPS.level, light: LAPS.light, reach: LAPS.reach, clear: [b] })
    if (B.sparks > 0 && along <= LAPS.side) kit.sparks(out, { id: id + 1, at: born, age: n - f, quick: SLING.quick, size: B.sparks, clear: SLING.clear, frames: SLING.gone + stand })
  }
  // The two knocks of the end (see KNOCKS): the striker is before him on the way he came.
  for (const [k, row] of KNOCKS.entries()) {
    if ((switches as Record<string, unknown>)[row.word] !== true || !has(row.name)) continue
    const onBat = row.name === KNOCK_BAT.name && (switches as Record<string, unknown>)[KNOCK_BAT.word] === true
    const K = onBat ? { ...row, size: KNOCK_BAT.size, level: KNOCK_BAT.level, dust: 0 } : row
    const f = at(K.name), p = spanTake.ballAt(f), w = wayOf(f), wl = Math.hypot(w.x, w.y) || 1, id = BLOW_ID + KNOCK_ID + k * 3
    const bat = onBat ? nearestBat(p) : undefined, bl = bat ? Math.hypot(bat.x - p.x, bat.y - p.y) : 0
    const flat = bat && bl > 0
      ? { x: p.x + ((bat.x - p.x) / bl) * CONTACT.off, y: p.y + ((bat.y - p.y) / bl) * CONTACT.off, z: floorZ(tierAt(p.y)) + KNOCK_BAT.top }
      : { x: p.x + (w.x / wl) * CONTACT.off * K.ahead, y: p.y + (w.y / wl) * CONTACT.off * K.ahead, z: p.z - K.low }
    // Beyond him from the lens his glass would hide it and only a ring would stand round him: there it is laid at his crown's height (see OVER).
    const hid = eye !== undefined && (flat.x - p.x) * (p.x - eye.x) + (flat.y - p.y) * (p.y - eye.y) > 0
    const touch = hid ? { ...flat, z: p.z + OVER.lift } : flat
    kit.blow(out, { id, at: touch, age: heldAge(n, f), size: K.size, level: K.level, light: SLING.light, clear: [b] })
    if (K.sparks > 0) kit.sparks(out, { id: id + 1, at: touch, age: n - f, quick: SLING.quick, size: K.sparks, clear: SLING.clear, frames: SLING.gone + standOf(f) })
    if (K.dust > 0) kit.dust(out, { id: id + 2, from: { x0: touch.x - K.wide, x1: touch.x + K.wide, y: touch.y, z: touch.z }, age: n - f, level: K.dust, puff: true, frames: K.life })
  }
  // THE BAT (see SLING): the door lets him go on the sling's frame, a blow whose cause is the leaf behind him.
  // HE IS FOUND INSIDE THE WINGS (ruling T130 aq 1, point 1), behind its own word: on every frame a wing carries him his glass is full of
  // his fire's glow and its rim is bright, his own light on the wings that hold him. It comes up over the carry's first frames (`rise`,
  // counted from the frame the wing takes him) and is gone on the frame the wing lets him go.
  if (slung() && wingsOn() && b.st === 'door') {
    const m = Math.floor(n + 1e-6)
    let from = m
    while (from > m - WINGS.far && spanTake.ballAt(from - 1).st === 'door') from--
    const k = WINGS.rise[m - from] ?? 1
    if (!paleOn()) kit.glow(out, { n, ball, level: WINGS.glow * k })
    else kit.blow(out, { id: BLOW_ID + PALE.id, at: { x: b.x, y: b.y, z: b.z + 0.5 }, age: 0, size: PALE.halo, level: PALE.level * (hopOn() && inHop(from - 1) ? Math.max(k, HOP.level) : k), light: 0, around: true })
    kit.glassRing(out, { ball, k: WINGS.rim * k })
  }
  // The halo goes with him through a short hop between two wings (see HOP).
  if (slung() && wingsOn() && paleOn() && hopOn() && b.st !== 'door' && inHop(Math.floor(n + 1e-6))) {
    const k = hopShare(n)
    const bat = hopBat(b, n)
    kit.blow(out, { id: BLOW_ID + PALE.id, at: { x: b.x, y: b.y, z: b.z }, age: 0, size: HOP.size, level: PALE.level * HOP.most * k, light: 0, around: true, wash: HOP.soft, ...(bat.length > 0 ? { clear: bat, clearTo: HOP.round } : {}) })
  }
  if (slung() && lastThrow() >= 0) {
    const f = lastThrow(), p = spanTake.ballAt(f), w = wayOf(f + 1), wl = Math.hypot(w.x, w.y) || 1, t = n - f
    const leaf = { x: p.x - (w.x / wl) * SLING.behind, y: p.y - (w.y / wl) * SLING.behind, z: p.z }
    if (has(EV.sling)) kit.blow(out, { id: BLOW_ID + 19, at: leaf, age: t, size: SLING.size, level: SLING.level, light: SLING.light, clear: [b] })
    if (has(EV.sling)) kit.sparks(out, { id: BLOW_ID + 20, at: leaf, age: t, quick: SLING.quick, size: SLING.sparks, clear: SLING.clear, frames: SLING.gone })
    kit.snuff(out, { id: BLOW_ID + 21, at: { x: leaf.x, y: leaf.y, z: leaf.z - 0.5 }, way: { x: w.x, y: w.y }, age: t, far: SLING.far, level: SLING.puff, frames: SLING.life })
  }
  // The gate's blow (rulings T91 C 29 and the critic's read of sheet 8e644086: even rounds on him read as rings): sparks broken off the gate where
  // his glass strikes it, thrown outward, none born over his glass, gone in the blow's four frames. No flare and no halo: his glass is seen at the mouth.
  kit.sparks(out, { id: BLOW_ID + 16, at: { ...blowAt(EV.drain) }, age: n - ((switches as Record<string, unknown>)[GATE_AFTER.word] === true && has(EV.cutRide) ? at(EV.cutRide) : spanTake.frameOf(EV.drain)), quick: GATE.quick, size: GATE.sparks, clear: GATE.clear, frames: GATE.gone })
  // HE IS GONE UNDER THE FLOOR AND THE MOUTH SAYS SO (ruling T130 a, 5): on a take of the batted way the picture stays on the table for the
  // frames after he has gone in; a puff of his fire's smoke comes back out of the mouth, thrown up the way he came, from the frame he is in the pipe.
  if (slung() && has(EV.cutRide)) {
    const m = spanTake.ballAt(spanTake.frameOf(EV.drain)), w = wayOf(spanTake.frameOf(EV.drain))
    // The smoke out of the chute (see CHUTE): from the place he had on his last frame on the table, back up the way he went down.
    const g = at(EV.cutRide), last = chuteOn() ? spanTake.ballAt(g - 1) : m, back = chuteOn() ? wayOf(g - 1) : w
    kit.snuff(out, { id: BLOW_ID + 24, at: { x: last.x, y: last.y, z: last.z }, way: { x: -back.x, y: -back.y }, age: n - g, far: chuteOn() ? CHUTE.far : holeOn() ? HOLE.far : MOUTH.far, level: MOUTH.puff, frames: MOUTH.life })
    const lit = holeOn() ? HOLE.glow[Math.floor(n - at(EV.cutRide) + 1e-6)] ?? 0 : 0
    if (lit > 0) kit.blow(out, { id: BLOW_ID + 27, at: { x: m.x, y: m.y, z: m.z - HOLE.deep }, age: 0, size: HOLE.size, level: lit, light: HOLE.light })
  }
  // NOTHING BRIGHT LIES OVER THE MOUTH (ruling T91 C 29): on drainIn and the frame after, the mouth he goes into and his glass are seen; the
  // drain's burst of light that stood over them is out. The gate's own blow, above, is all that is drawn there.
  // IN THE PIPE HIS GLASS IS FULL OF HIS FIRE'S GLOW (ruling T79 d): his arrow white on the orange of his own glass, from the cut on. It holds until
  // `JOIN.hold` frames before the span's end and falls evenly to none on the last frame, with his fire (the director's ruling of 6:29 AM MT Dec 4): the
  // white arrow in clear glass is what Thursday's film takes over.
  // ON A TAKE WITH THE PIPE'S TWO BLOWS (rulings T116 e, T118 Q3): the glow stands at half its level from the cut to the lid's blow and goes down
  // from that blow with his fire: the lid puts it down, a cause seen, and from there his arrow is read in clear glass.
  const embers = Math.max(0, Math.min(1, (spanTake.frameOf(EV.cutPage) - 1 - n) / (JOIN.hold - 1)))
  const lit = has(EV.turn1) ? 0 : embers
  if (n >= ride && lit > 0) kit.glow(out, { n, ball, level: lit })
  // THE PIPE'S TWO BLOWS ARE SEEN (ruling T106 h): a flash where he strikes the lid, and one where he strikes the last bend's wall, each on its
  // name's frame and the three after, a thing at his rim and no lift of the whole picture.
  if (has(EV.turn1)) kit.blow(out, { id: BLOW_ID + 11, at: blowAt(EV.turn1), age: n - at(EV.turn1), size: PIPE.flash, light: PIPE.light })
  if (has(EV.turn2)) {
    // THE LAST BEND'S BLOW LIGHTS THE PIPE, NOT HIS FACE (ruling T91 C 24 (1)): its flare lies on the bend's outer wall, on the side his way turns
    // away from on that frame, clear of his glass, small and with little light on what stands by.
    const t = at(EV.turn2), p = spanTake.ballAt(t), a = spanTake.ballAt(t - 1), c = spanTake.ballAt(t + 1)
    const inward = unit([c.vx - a.vx, c.vy - a.vy, c.vz - a.vz])
    const wall = { x: p.x - inward[0] * PIPE.wall, y: p.y - inward[1] * PIPE.wall, z: p.z - inward[2] * PIPE.wall }
    kit.blow(out, { id: BLOW_ID + 12, at: wall, age: n - t, size: giveOn() ? GIVE.knock : PIPE.knock, light: giveOn() ? GIVE.light : PIPE.dim })
    // The bend gives under him: sparks out of its wall and a puff of pale dust off it, on the wall's side of him, none over his glass.
    if (giveOn()) {
      kit.sparks(out, { id: BLOW_ID + 17, at: wall, age: n - t, quick: GIVE.quick, size: slung() ? SLING.bend : GIVE.sparks, clear: GIVE.clear, frames: slung() ? SLING.bendLife : GIVE.gone })
      kit.dust(out, { id: BLOW_ID + 18, from: { x0: wall.x - GIVE.wide, x1: wall.x + GIVE.wide, y: wall.y, z: wall.z }, age: n - t, level: slung() ? SLING.bendDust : GIVE.dust, puff: true, frames: slung() ? SLING.bendLife : GIVE.gone })
    }
  }
  // His light comes up in the riser from the cut to the lid's blow (ruling T120 R2): the flare stands at his place, whole on each frame.
  if (has(EV.turn1) && n >= ride && n < at(EV.turn1)) {
    const up = at(EV.turn1) - ride > 1 ? (n - ride) / (at(EV.turn1) - ride - 1) : 1
    kit.blow(out, { id: BLOW_ID + 15, at: { x: b.x, y: b.y, z: b.z }, age: 0, size: RISER.size, level: RISER.from + (RISER.to - RISER.from) * up, light: RISER.light })
  }
  // The lid's blow is seen while the cap still covers him (ruling T118, beside): sparks and dust off the cap at his crown, and after his fire is
  // down its one thread of smoke.
  if (has(EV.turn1)) {
    const lid = blowAt(EV.turn1)
    const struck = n - at(EV.turn1)
    // With the trial of BURNS: the sparks leave the cap's mouth, `cap` balls on from the blow along the way he goes out, at the tube's height.
    const go = wayOf(at(EV.turn1) + 1), gl = Math.hypot(go.x, go.y) || 1
    const capMouth = { x: lid.x + (go.x / gl) * BURNS.cap, y: lid.y + (go.y / gl) * BURNS.cap, z: lid.z }
    kit.sparks(out, { id: BLOW_ID + 13, at: pipeBurns() ? capMouth : { x: lid.x, y: lid.y }, age: struck, quick: PIPE.quick, size: slung() ? SLING.lid : PIPE.sparks, frames: PIPE.down })
    kit.dust(out, { id: BLOW_ID + 14, from: { x0: lid.x, x1: lid.x, y: lid.y, z: lid.z }, age: struck, level: PIPE.dust, puff: true })
    if (wakeOn()) {
      const g = at(EV.turn1) + WAKE.after, from = spanTake.ballAt(g), back = wayOf(g)
      // The kit's pale puff is not seen on the pale board under the table; its dust is, so the smoke is the kit's dust, left where he was.
      const bl = Math.hypot(back.x, back.y) || 1, x = from.x - (back.x / bl) * WAKE.far, y = from.y - (back.y / bl) * WAKE.far
      kit.dust(out, { id: BLOW_ID + WAKE.id, from: { x0: x - WAKE.wide, x1: x + WAKE.wide, y, z: from.z }, age: n - g, level: WAKE.level, puff: true, frames: WAKE.life })
    }
    // With way 1 the thread stands after his spending is whole; without it, after the lid has put his fire down.
    const smokes = spentOn() ? struck >= SPEND_OVER && struck < SPEND_OVER + PIPE.smoke : struck >= PIPE.out && struck < PIPE.down + PIPE.smoke
    if (smokes && !pipeBurns()) kit.coal(out, { n, ball, ...rimFire(), was, glow: PIPE.thread })
  }
  // THE RAMP THROWS HIM (ruling T73 a): on the throw's frame and the three after his fire is let go behind him as a jet, sparks leave the ramp's lip
  // and a puff of dust its foot. The ramp's own snap is the parts builder's.
  const thrown = n - spanTake.frameOf(EV.throw)
  if (handed) kit.jet(out, { n, ball, ...rimFire(), was, age: thrown, frames: THROW.jet })
  // Thrown and bare until the lens is at his side, his rim is lit, more each frame, so that he is found in the wide dark picture.
  const ringed: { ring?: number } = tossOn() && kitStreak && flown >= 0 ? { ring: TOSS.ring[flown] ?? 0 } : {}
  if (!handed && flown >= 0 && flown < Math.max(CARRY.rim.length, ringed.ring ? TOSS.ring.length : 0)) kit.glow(out, { n, ball, level: CARRY.rim[flown] ?? 0, rim: true, ...ringed })
  if (tossOn() && kitStreak && (TOSS.ray[flown] ?? 0) > 0) kitStreak(out, { id: TOSS.rayId, from: placeOf(spanTake.ballAt(throwAt)), ball, level: TOSS.ray[flown]!, wide: TOSS.wide })
  // A streak of light from the ramp's lip up to the rim of his glass on the side he came from, behind him and none of it on his glass: a row
  // of the kit's small flashes with no light of their own on the table, full on the throw's frame and dying over the next three.
  if (tossOn() && !kitStreak && flown >= 0 && flown < TOSS.frames) {
    const lip = placeOf(spanTake.ballAt(throwAt - TOSS.near)), mid = { x: ball.x, y: ball.y, z: ball.z + 0.5 }
    const far = Math.hypot(mid.x - lip.x, mid.y - lip.y, mid.z - lip.z) - TOSS.rim, count = Math.min(TOSS.most, Math.floor(far / TOSS.gap) + 1)
    for (let i = 0; far > 0 && i < count; i++) {
      const k = (far - i * TOSS.gap) / (far + TOSS.rim)
      kit.blow(out, { id: BLOW_ID * TOSS.rayId + i, at: { x: lip.x + (mid.x - lip.x) * k, y: lip.y + (mid.y - lip.y) * k, z: lip.z + (mid.z - lip.z) * k }, age: flown, size: TOSS.thin, frames: TOSS.frames, level: TOSS.bright, light: 0 })
    }
  }
  // With the one fire across the border the throw's cause is a flash on the ramp's face at its lip, under and behind him where he left it, and not on his glass.
  if (!handed && !tossOn()) kit.blow(out, { id: BLOW_ID + CARRY.struck.id + 9, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.throw) - CARRY.struck.behind)), age: thrown, size: CARRY.lip[0], level: CARRY.lip[1], light: CARRY.lip[2] })
  const lipShare = tossOn() && thrown >= 0 ? TOSS.glow[Math.floor(thrown + 1e-6)] ?? 0 : 0
  if (lipShare > 0) kit.blow(out, { id: BLOW_ID + CARRY.struck.id + 9, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.throw) - TOSS.near)), age: thrown, size: CARRY.lip[0] * lipShare * (kickOn() ? KICK.size : 1), level: CARRY.lip[1], light: CARRY.lip[2], ...(kickOn() ? { clear: [b] } : {}) })
  kit.sparks(out, { id: BLOW_ID + 4, at: { x: THROWER.lip[0], y: THROWER.lip[1] }, age: thrown, quick: THROW.quick, size: THROW.sparks * (kickOn() ? KICK.sparks : 1), frames: THROW.gone })
  if (kickOn()) kit.sparks(out, { id: BLOW_ID + 26, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.throw) - TOSS.near)), age: thrown, quick: THROW.quick, size: KICK.burst, frames: THROW.gone + 2 })
  if (handed) kit.dust(out, { id: BLOW_ID + 5, from: { x0: THROWER.foot[0], x1: THROWER.foot[0], y: THROWER.foot[1], z: THROWER.foot[2] - 0.5 }, age: thrown, level: THROW.puff, puff: true })
  // He comes down on the red carpet (winLand): a puff of dust where he lands, the cause of what the landing costs him.
  const land = spanTake.ballAt(spanTake.frameOf(EV.winLand))
  if (!slung()) kit.dust(out, { id: BLOW_ID + 6, from: { x0: land.x, x1: land.x, y: land.y, z: land.z - 0.5 }, age: n - spanTake.frameOf(EV.winLand), level: THROW.dust, puff: true })
  // WHERE HE IS ON EVERY PICTURE OF THE TOWER (rulings T85 b 4, T93 a): he is drawn, his glass and his arrow, behind HQ's front, his arrow white
  // in clear glass. No halo and no glow is drawn round him (rulings T117 B 4, T121 B 1: each read as a drawn disc, a badge on the building).
  // The glass of HQ's front flies ahead of him as the roof's burst throws him out through it (rulings T75 h, T80 c; the pay-out kit's, behind its switch).
  const outAt = spanTake.frameOf(EV.roof)
  if (!slung()) pay.shards(out, { id: 3, at: pay.hqPanes.at, way: wayOf(outAt + 2), age: n - outAt, ball })
  if (!slung()) pay.shards(out, { id: 2, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.doorsIn))), way: wayOf(spanTake.frameOf(EV.doorsIn)), age: n - spanTake.frameOf(EV.doorsIn), ball })
  if (!slung()) pay.coins(out, { id: 20, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.torn))), age: n - spanTake.frameOf(EV.torn), count: 6, size: 0.45, life: 9, ball })
  if (level(FX.works) > 0) for (const id of [0, 1, 2]) kit.fireworks(out, { id, at: { x: 6 + id * 4, y: spanTake.ballAt(spanTake.frameOf(EV.blow)).y + id }, age: age(FX.works) - id * 8, colour: id })
}
