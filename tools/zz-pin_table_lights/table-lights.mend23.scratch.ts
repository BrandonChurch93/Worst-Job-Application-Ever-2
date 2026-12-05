// SCRATCH, UNREAD: would replace src/scenes/pinball/kit/table-lights.ts (that file's md5 at this branch's head: 934a53542f0dcb91b37603d4e5c2a451). Imported by nothing. It is table-lights.mend22.scratch.ts with a fifth switch, clickOneOnItsFrame: the light of click1, the sheet on its bat's top and the press held after it start on the frame the take names the click on and not a frame after it, their shapes as they were; no other click is touched. Its five switches are each read alone and each off. With its own top line taken off its md5 is ed6a56c968dcb72eafc0d1cdd2d62915.
// THE TABLE'S LIGHT in the pinball scene (pin_table_lights's file; the one home of the light: the lamp banks, the plate's light, the lamp over HQ's
// door, the firehouse's red, the drain's chase, the blackout, the bursts under the flight, HQ's windows and the jackpot's strobe).
//
// HOW A CELL USES IT. A table cell draws the table (the old table's shapes, every board lit, as src/table/draw.ts gives them) and then calls ONE line:
//
//     all(out, a.n)
//
// and the light of the whole scene is right for that frame, whichever sequence it lies in. Every behaviour can also be called alone by its name
// (the list is `CALLS` at the foot of this file); a behaviour called alone does only its own share and does nothing outside its own stretch.
// The state itself can be read without drawing: lightsAt(n).
//
// THE LAWS IT KEEPS. A plain function of the scene's frame n: no memory, the same frame asked twice gives the same light. No frame is typed here:
// every moment is read from the take by its event's name, and what runs in the slowed stretch runs on the take's slowed clock (timeAt).
// It is built ON the effects kit's two calls (fx.lamps, fx.dark) and copies neither: the lamps and inserts go out and come on through fx.lamps, the
// dark's mark through fx.dark; what they do not give is here: a level for each board's general light (fx gives one for the whole table), the red of
// the firehouse, and the lights that have no lamp on the old table (the plate, the lamp over HQ's door, HQ's gold, the windows floor by floor).
// It edits no old file and puts no new thing on the table at rest: the new lights are true lights of the frame with no body (the part
// `pinball-lights`, made at the foot of this file), so with every one of them out the table is the approved table.
import * as THREE from 'three'
import type { PartMaker } from '../../../real/types'
import type { DrawList, Shape } from '../../../stage/types'
import { DOORS, anchorId } from '../../../table/draw'
import { APRON_Y, BALL, TIER_Y, floorZ, table, tierAt } from '../../../table/layout'
import { CORPORATE_GLOBE, CORPORATE_GOLD, CORPORATE_WHITE, CORPORATE_WINDOW, STREET_RED, STREET_SODIUM, type RGB } from '../../../table/real/lights/colours'
import { NAMES, at, has } from '../clock'
import * as fx from './fx'
import { ballAt, take, timeAt } from './path'
import { lampsRunDown } from '../switches'
import * as SWITCH from '../switches'

// ───────────────────────────── the take, by name ─────────────────────────────
// A name the take does not carry never happens (its frame is after every frame), and is listed in MISSING, so one lost name darkens one behaviour
// and not the whole scene.
export const MISSING: string[] = []
const f = (name: string): number => {
  if (name === 'lampsOut' && DARK_ON_CLICK2 && has('lampsOut') && has('click2')) return Math.max(at('lampsOut'), at('click2'))
  if (has(name)) return at(name)
  if (!MISSING.includes(name)) MISSING.push(name)
  return Infinity
}
// TWO SWITCHES OF THE KIT'S OWN, read by name from the scene's switches (../switches.ts); where that file does not carry a name the
// switch is OFF and every number of the kit is as it was.
const scene = SWITCH as unknown as Record<string, unknown>
/** `streetStaysLit`: THE STREET DOES NOT GO DARK. For a take with no catch in the dark: no wave out on the Street on `lampsOut` and no burst back
 *  on `burstStreet`; the plate's light stays with the Street, the room stays lit, his own light of the dark is not lit. The Office and Corporate
 *  go out on `lampsOut` behind him and come back with their own bursts under the flight, as before. With a NUMBER from 0 to 1 in place of
 *  `true` the Street is held at that share between its dark and its lit level (a third: the Street read, the blackout kept), and its
 *  burst, the door's far reach and his own light of the dark keep the rest. */
/** `darkOnClick2`: THE LAMPS GO OUT ON `click2`. For a take whose `lampsOut` stands before `click2` (the eighth lay: the steel ball's
 *  return lies between the two and is not meant dark): every read of `lampsOut` in this kit takes the later of the two frames, so the room
 *  stays lit through the return and falls dark on the click, as on the lays where the two names stand on one frame. Off: as laid. */
const DARK_ON_CLICK2 = scene['darkOnClick2'] === true
/** `firstSlingLit`: THE FIRST SLINGSHOT'S BLOW IS LIT (he stood dark on `sling1`). The blow `sling1` gets the light every lit blow
 *  has: the struck plate's glow and one light on the blow, dying over the blow's frames. Off: as laid, no light of its own. */
const FIRST_SLING_LIT = scene['firstSlingLit'] === true
/** `globeFlickers`: THE RIGHT GLOBE AT HQ'S DOORS FLICKERS WHEN HE KNOCKS IT. From `globeKnock` the globe flares in beats that
 *  die away, with its rest look between them: light only, added to the lamp as it stands; the globe's glass and post are not touched and
 *  nothing cracks. Off, and in a take without that name: nothing. */
const GLOBE_FLICKERS = scene['globeFlickers'] === true
/** `globeDarkOnJarCorner`: THE GLOBE HE STRIKES BESIDE AT HQ'S DOORS IS DARK FOR THE BLOW. From `jarCorner` until `jarPane` (four frames at
 *  the most) the globe lamp nearest him on `jarCorner` shows a dark core of this kit's own make over its white core, under its own glass, so the
 *  flare of his rim is seen before it; the lamp is whole and lit again after. The old lamp's own light on the floor about it is not touched. */
const GLOBE_DARK_ON_JAR_CORNER = scene['globeDarkOnJarCorner'] === true
/** `globeDarkBehindHim`: THE LEFT GLOBE AT HQ'S DOORS IS DARK WHILE HE FLIES ACROSS IT ON HIS WAY TO THE GOLD STRIKE. From `wingGone` until
 *  `goldStrike`, on every frame where his middle is within `near` balls of the left globe lamp's post, that globe and no other shows the same
 *  dark core over its white core, under its own glass, so the lamp's white is not seen through his glass; it is whole and lit again after. */
const GLOBE_DARK_BEHIND_HIM = scene['globeDarkBehindHim'] === true
const LEFT_GLOBE = 'corporate.globe.left'
/** `darkAtOnce`: THE BLACKOUT FALLS ON ALL THREE BOARDS TOGETHER (keyed to a click, the wave's last board came three frames late and
 *  the dark read as the next click's). The boards fall on `lampsOut`'s own frame, half on that frame and out from the next, and not one after
 *  the other down the table. Off: the wave as it was. */
const DARK_AT_ONCE = scene['darkAtOnce'] === true
/** `blowLitOnItsFrame`: A STRUCK SLINGSHOT'S PLATE IS LIT ON THE BLOW'S OWN FRAME. The old
 *  Street plate hops a few pixels of its own on a blow, by the old table's law; the glow's sheet lay closer over the plate than that hop, so the
 *  plate stood through the sheet on the blow's frame and the glow was first seen one frame late. On: the sheet rides that hop too, and it is
 *  shoved along with the jolting plate (it lay beside the plate by the shove's own pixels). Off: as it was. */
const BLOW_LIT_ON_ITS_FRAME = scene['blowLitOnItsFrame'] === true
/** `darkHeld`: THE STREET'S DARK IS HELD THROUGH THE BLOWS AFTER THE CLICK (the Street's rise from the flipper's blow is set aside inside this trial). The Street's lamps
 *  do not rise from the flipper's blow: they stay out until `burstStreet` and rise from there as every bank does, and the ramp ahead of him is lit
 *  from there too. The lit blows are untouched. Off: the rise from the flipper's blow, as it was. */
const DARK_HELD = scene['darkHeld'] === true
/** `goldFlashOnCatch`: A GOLD FLASH ON THE HALL'S FLOOR AND DOOR GLASS ON EACH CATCH AT THE DOOR. On every `doorCatch`'s own
 *  frame the floor before the doors (the carpet with it) and the door glass flash gold and die away, each catch a step stronger than the one
 *  before. A glow and no light: it lights nothing but itself, so none of it falls on his glass. Off, and in a take with no catch: nothing. */
const GOLD_FLASH_ON_CATCH = scene['goldFlashOnCatch'] === true
/** `darkBlowsLit`: THE BLOWS THAT FALL IN THE DARK ARE LIT AS THE STREET'S LIT BLOWS ARE.
 *  Every blow of the stems in DARK_BLOWS whose frame lies after `lampsOut` and before `burstStreet` gets the light every lit blow has: one light
 *  on the blow, and the struck plate's glow where a slingshot is struck. Off: only the blows of BLOWS_LIT, as it was. */
const DARK_BLOWS_LIT = scene['darkBlowsLit'] === true
/** `himLightSmall`: HIS OWN WHITE LIGHT IN THE DARK REACHES LESS FAR: he and his arrow are found, the floor round him stays dark.
 *  Off: the reach as it was. */
const HIM_LIGHT_SMALL = scene['himLightSmall'] === true
/** `clickLitOnItsBat`: THE CLICK'S LIGHT IS ON THE BAT THE TAKE PUTS THE CLICK ON (on the twelfth take the
 *  right Street bat was lit pale on a click that is the left bat's). The bat is asked of the take: the thing the take names on the click's own name,
 *  where that is a Street bat. A click on which the take names none is on the right Street bat, as every click was. Off: every click lights
 *  the right Street bat. */
const CLICK_LIT_ON_ITS_BAT = scene['clickLitOnItsBat'] === true
const STREET_LIT: number = scene['streetStaysLit'] === true ? 1 : typeof scene['streetStaysLit'] === 'number' ? Math.min(1, Math.max(0, scene['streetStaysLit'])) : 0
/** How lit a thing of the Street's stands through the blackout, given how lit it would stand in the dark: the dark's own level with the switch
 *  off, 1 with it on, and between the two by the switch's number where it carries one (the Street read, the room still fallen dark). */
const streetLit = (dark: number): number => (STREET_LIT >= 1 ? 1 : STREET_LIT <= 0 ? dark : dark + (1 - dark) * STREET_LIT)
/** `doorGoldInDarkOnly`: THE LAMP OVER HQ'S DOOR IS LIT ALONE ONLY IN A DARK. It goes warm and alone on `doorLit` only where the take has
 *  `doorLit` after `lampsOut`; where it does not, the lamp keeps the look it had, goes out with Corporate on `lampsOut` and comes back with
 *  Corporate's burst, and its light does not reach down the table. */
const DOOR_GOLD_IN_DARK_ONLY = scene['doorGoldInDarkOnly'] === true
/** `laneLampsKnockedOut`: A LAMP OF THE LAUNCH LANE HE CLIPS GOES OUT AND STAYS OUT. On each numbered `laneKnock` of the take the
 *  lane's lamp nearest him on that frame is dark from the frame after, to the scene's last frame on the table. */
const LANE_LAMPS_KNOCKED_OUT = scene['laneLampsKnockedOut'] === true
/** `goldFloodBySteps`: IN A BOUT AT THE DOOR HQ'S GROUND FLOOR TURNS GOLD A STEP WITH EVERY CATCH. Where the take numbers its catches
 *  (`doorCatch`, `doorCatch.2`, ...) the hall behind the ground floor's glass grows gold in three sheets of light: the one behind the door's
 *  own glass by an equal step on every catch but the last two, the one behind the left side pane on the catch before the last, the one behind
 *  the right side pane on the last. The gold light on HQ's front is not touched by the word: it floods whole from the first catch, on or off, so
 *  nothing is darker with the word on than with it off. Nothing of it lies on the floor or on the carpet. With one catch, or the switch off,
 *  no sheet is laid. */
const GOLD_FLOOD_BY_STEPS = scene['goldFloodBySteps'] === true
/** `corporateFlipperWakes`: THE DEAD RIGHT CORPORATE FLIPPER'S LAMP COMES ON WHEN IT WAKES AND GOES OUT WHEN IT DIES. Lit from
 *  `flipperWake` and steady from there, out from `flipperDead`. On a take without `flipperWake` nothing is lit. */
const CORPORATE_FLIPPER_WAKES = scene['corporateFlipperWakes'] === true
/** `jackpotOnGoldStrike`: THE JACKPOT'S STROBE STARTS ON THE GOLD'S STRIKE. In a take that names `goldStrike` every lamp strobes from that frame
 *  to the pipe. Off, and in a take that does not name it: from `windowFirst`, as it was (a take that carries neither has no strobe). */
const JACKPOT_ON_GOLD_STRIKE = scene['jackpotOnGoldStrike'] === true
/** `doorFlareOffHim`: THE DOOR'S LIGHTS KEEP OFF HIM WHILE THE DOOR HOLDS HIM. The door's light and HQ's gold come down to the
 *  doorway with the flood; in a take that holds him AT the door they came down onto him, at his own height and inside a ball's width of
 *  his middle, and he was lost in their glare. With this on, in a take that has `doorCatch`, they do not come down at all: they stand
 *  where they stand before the flood, over the door and over him, and every flare of theirs is thrown from there. Off: as laid. */
const DOOR_FLARE_OFF_HIM = scene['doorFlareOffHim'] === true
/** Whether the lamp over HQ's door is lit alone on `doorLit`: always with the switch off; with it on, only where `doorLit` is after `lampsOut`. */
const doorAlone = (): boolean => !DOOR_GOLD_IN_DARK_ONLY || f('doorLit') > f('lampsOut')
/** The frame HQ's gold floods from: `doorCatch`, the frame the pay runs from, where the take has it; `hqStrike` where it has not. */
const floodFrom = (): number => (has('doorCatch') ? Math.max(at('doorCatch'), f('hqStrike')) : f('hqStrike'))
/** The frames the flood rises on: the one frame of floodFrom, or with `goldFloodBySteps` every catch of the take from that frame on, in order. */
const floodSteps = (): number[] => {
  const from = floodFrom()
  if (!GOLD_FLOOD_BY_STEPS || !has('doorCatch')) return [from]
  const more = NAMES.filter((x) => x.name.startsWith('doorCatch.') && x.frame > from).map((x) => x.frame)
  return [from, ...more]
}
/** How far the gold light's flood has risen on a frame, 0 to 1: whole from the one frame of floodFrom, eased in over `frames` frames (`lead`
 *  frames sooner where asked). The catches after the first do not step it. */
const floodAt = (n: number, frames: number, lead = 0): number => ease((n - floodFrom() + lead) / frames)
/** The same for the hall's floor: the steps numbered in `more` (the first catch is step 1) each give `by` times an equal share. */
const hallFloorAt = (n: number, frames: number): number => {
  const steps = floodSteps(), h = LIGHT.hall
  return steps.reduce((v, t, i) => v + (i < h.hold ? ((h.more.includes(i + 1) ? h.by : 1) * ease((n - t) / frames)) / steps.length : 0), 0)
}
// The frames of a numbered run of names (`steelDrain.1`, `.2`, `.3`), from the take's list of frames.
/** The stem of the names of the pay's steps as he climbs HQ: `window.1` is `windowFirst` (the doorway), `window.2` to
 *  `window.5` the tower's four floors from the street up, `window.6` the band of glass under the roof where the take sets it before `windowsRoof` (the roof's burst). */
export const FLOOR_NAME = 'window'
/** The blow on the band of glass under the roof, the top floor's own top: after the fourth floor's, before the roof's. */
export const TOP_BAND = `${FLOOR_NAME}.6`
const many = (stem: string): number[] => NAMES.filter((x) => x.name.startsWith(stem + '.')).map((x) => x.frame)

// ───────────────────────────── the measures (frames at 60 a second, levels 0 to 1) ─────────────────────────────
export const LIGHT = {
  // The room's own light on the table (the website's light of the old table's anchors): `dark` while every board is out, so the dark is a place and
  // never black (the cup, the lane and the plate are found), `lit` once the boards are lit; between the two by how lit the table is.
  room: { dark: 0.2, lit: 0.05 },
  // The dark at the cup: a low cool light with no body over the plunger cup while the table is dark, so the cup he sits in is found.
  // `shade`: in the opening the pale apron stands in SHADE, never brighter than he: this share of its white from the waking to `launch`,
  // back to its own white over the frames to `laneOut` (or `back` frames where the take has no such name), when the lens has left it.
  apron: { dark: 0.07, shade: 0.04, back: 40 },
  // `tie`: on `lampPlate` the cup's light is thrown up with the plate's own, on the same frame and with the same burst, so he and the plate are tied
  // by light across the frame.
  cup: { power: 1.2, reach: 3.5, lift: 1.6, colour: [0.55, 0.66, 0.9] as RGB, tie: 1.4 },
  // HIS OWN LIGHT IN THE DARK HOLD (way b; his face is the old lamp's; no light without a thing seen to give it): HE
  // SHINES. From `lampsOut` until the Street bursts on, ONE white light with no body rides on him, `lift` balls over his middle and `near` balls
  // down the page from it (the side the lens stands on), reaching `reach` balls: his glow on the floor, the flipper and the rails round him: the
  // light the dark table is found by. His own face stays the old ball's inner lamp's (see `general`). The room stays at `room.dark`. Up over `rise`
  // frames after `lampsOut`, down over as many from `burstStreet`, where the Street's own light takes the floor again.
  // `small`: the reach with `himLightSmall`.
  him: { power: 5, reach: 6, small: 2, lift: 1.2, near: 1, rise: 3, colour: [1, 1, 1] as RGB },
  // A bank waking: it comes up over `rise` frames and throws a burst that dies over `burst` frames.
  // THE WAKING IS A WAVE UP THE TABLE, LAMP BY LAMP: it starts where he lands (`lampPlate`, else `cupCatch`) and each board's
  // lamps come on one after another from the board's foot to its head, the last of them on the board's own name (`lampStreet`, `lampOffice`,
  // `lampCorporate`); a lamp comes up over `each` frames, the board's general light with how many of its lamps are lit. HQ's gold and the lamp
  // over its door begin on `lampCorporate`: the last and the warmest. `flash` is small, so no board jumps. `curve`: a board's general light comes
  // up as this power of how far the wave has come (MEASURED in my trial view: at a fifth of its level a board already reads as lit, so a straight
  // line was one jump on the wave's second frame). `plate`: the share of the old burst the plate and the cup's light keep on his landing.
  wake: { rise: 5, burst: 14, flash: 0.2, each: 3, curve: 2.5, plate: 0.5 },
  // The Office in the storm: each frame its lamps stand between `low` and `top`; one frame in `dip` they fall to `deep`. After the storm they are left at `left`.
  // `top` and `low` stand low over `deep` (they were 1 and 0.62): a flash of the storm lifted the picture more than HQ's own blow (MEASURED:
  // 59.8 of the picture's mean at 0.90 against 0.18, still 41.6 at 0.54, for the bright cups clip), and no flash before
  // `hqStrike` may: the picture's lift is to be half the old one.
  storm: { low: 0.3, top: 0.42, deep: 0.18, dip: 7, left: 0.8 },
  // The Office's bank bursts on a blow of a cup (`cupHit.N`) and dies in `fall` frames; brighter while the storm blows. A blow less than `gap` frames
  // after the last burst does not burst (the thunder's own rule), so the rattle is flashes with dark between and he stays the brightest thing.
  cups: { fall: 6, gap: 10, calm: 0.4, storm: 0.75 },
  // The firehouse's bay while it holds him: its red stands at `held` from the leaf's landing and is thrown up on each thump (the first at `first` of
  // the last) and on the kick, dying over `fall` frames. The light stands `in` balls inside the mouth and `low` balls over the floor. `lamps`: how
  // much of it the old table's own red lamps take (the beacon, the lamp before the mouth): none, for that lamp stands before the house's face and
  // paints the stone beside the mouth; they keep their look at rest.
  // THE NEIGHBOUR TAKES NONE OF IT: the table's lights cast no shadow, so the red must END before the bank that stands at the mouth's left
  // with the Student Loans plates on its wall. The light stands `right` balls right of the mouth's middle, just inside the front (`in`), and its
  // reach is cut to end `aside` balls short of the plates' faces: he, the floor under him and the leaf's foot are inside it, the plates and the
  // bank outside. `leaf`: the frames after `houseSlam` (he strikes
  // the plate) on which the leaf lands on his crown: the red comes up with the LEAF, not with the strike, until the take names the landing.
  house: { held: 0.45, fall: 9, power: 4.2, reach: 1.45, in: 0.05, low: 0.2, first: 0.7, lamps: 0, right: 0.45, aside: 0.03, leaf: 3, blows: 3 },
  // The drain's chase: a step every `step` seconds of the take's own clock, three steps inward (outer lamps, inner lamps, the plate); the lamps that are not lit stand at `rest`.
  chase: { step: 0.1, rest: 0.22 },
  // The plate Unemployment Office: its light, and the flash at each plunk dying over `fall` frames.
  plate: { power: 1.5, reach: 2.6, lift: 0.7, flash: 2.4, fall: 14 },
  // The lamp over HQ's revolving door: its light, the spike on the frame it changes (red at the strike, lit alone, gold at the blow) dying over `fall` frames.
  // It flashes again on the throw's own frame. Off until the strike (`white` 0): the old table has no lamp there.
  // From the blow it comes down with HQ's gold to `low` balls over the floor with the reach `short`, off HQ's sign.
  // `far`: from `doorLit` the door's light REACHES DOWN THE TABLE toward him in the dark: a light of the door's own colour before the door,
  // `out` balls before it and `high` balls up, reaching `far` balls, rising over `rise` frames; it is out again when the Street bursts on.
  // `down`: the same light again further down the table (balls before the door, share of `farPower`): NONE now. In the hold before `click3` the
  // table stays DARK and HQ's door ALONE lights, warm (`lit`), far up; no red over the table (this wins over the pools down the table). The far
  // light reaches `far` balls: HQ's front and the carpet before it, not the boards below.
  // `wake`: the door's light is the LAST to wake and the only gold of the waking: gold from `lampCorporate` at this level, its waking
  // thrown up by `wakeSpike` dying over the wake's burst; red from the strike as before.
  door: { wake: 1, wakeSpike: 1.6, power: 3.2, white: 0, reach: 2.4, lift: 1.7, spike: 0.8, fall: 10, gold: 1.2, thrown: 0.8, low: 0.5, short: 1.9, far: 12, farPower: 9, out: 5, high: 4.5, rise: 10, down: [] as [number, number][], lit: CORPORATE_GOLD },
  // HQ's gold: the light on its front. From the blow it floods, and it comes DOWN to the doorway's height (`low` balls over the floor, `near` balls
  // before the front) over `drop` frames, so the flood falls on the door and the carpet and not on HQ's sign over them, which then stands under the
  // coins. At rest and until the blow it stands where it stood.
  gold: { power: 1.4, reach: 3.4, lift: 2.6, flood: 2.6, roof: 3, wake: 1.5, low: 0.7, out: 0.9, near: 0.45, short: 2.2, drop: 8 },
  // The blackout: the boards go out one after the other down the table, `step` frames apart, each over `fade` frames.
  out: { step: 1, fade: 2 },
  // A bank bursting on under the flight: its lamps come UP over `rise` frames from the burst's name (never in one frame: no burst of the
  // flight lifts the picture in one frame by more than half of HQ's own blow), its burst rises with them to `flash` and dies over `fall` frames.
  burst: { flash: 0.5, rise: 6, fall: 20, clear: 2 },
  // THE STREET'S RISE: the Street's lamps do not come on at the border `burstStreet` but from `from`, the flipper's blow the viewer sees
  // (where the take has that name before the burst; else as every bank), and are full on the frame they were full on before. The picture's grey
  // is not straight in light (MEASURED on one frame, table alone: 3 in 100 of the bank's light give 3.1 of grey, 10 in 100 give 8.2, 30 in 100
  // give 18.2, the whole 40.4: a sixth of it gave near half of the picture's lift in one frame), so the bank comes up as the `curve` power of how
  // far the rise has come: even steps in the PICTURE. His own riding light is left as it was (down from `burstStreet`). `ramp`: THE RAMP AHEAD OF HIM (the rail
  // `rail` of the old table, the way he is about to take) is LIT WHOLE ON THE RISE'S FIRST FRAME (found a frame late when it came with
  // the bank; its cause is the blow, and it is a small thing that lifts no picture), so it is read before he leaves the flipper: a light with no
  // body `lift` balls over the Street's floor, `near` balls toward him from the ramp's middle, `power` strong at the
  // full rise, reaching `reach` balls, in the Street's own lamp colour; it dies with the Street's burst from `rampThrow`.
  street: { from: 'click3', curve: 1.5, ramp: { rail: 'chute.office', power: 6, reach: 2, lift: 1.1, near: 0.5 } },
  // HIS OWN LIGHT ON THE TABLE IN THE FLIGHT: a light with no body. From `before` frames before `rampThrow` it rides on him, up over
  // `up` frames, so the ramp under him is lit and seen before it throws him; from the throw it stays DOWN on the table under him (`lift` balls over
  // the board's floor, let down over `let` frames) and as he climbs it shrinks and dims (half its power at `high` balls over the floor), and comes
  // back to him as he falls; out on `hqStrike`. His shadow's part, by light only.
  flight: { power: 2.6, reach: 2.4, lift: 0.5, high: 1.6, before: 8, up: 3, let: 4, small: 0.5, colour: [1, 0.74, 0.46] as RGB },
  // HQ's windows: floors, lit one after the other from the street to the roof.
  // `first`: where the tower's first floor begins over Corporate's floor, in balls (the old model's band over the doors); `under`: the roof's
  // slab under HQ's top; `behind`: how far behind the front glass the light stands, inside the room; `flash`: the spike on the frame a floor lights.
  // `steps`: the pay's own count: step 0 the doorway on `windowFirst`, steps 1 to `floors` the tower's floors, the
  // last step the roof on `windowsRoof`, evenly between. `pane`: the glow behind a lit floor's glass (its level, the pixels it stands inside the
  // tower's sides and front, the pixels its top stays under the next floor); the glow is by light only, `foot` of its level at the floor's foot and
  // `head` at its top, so a room reads behind the glass. `roof`: how far the roof's burst on `windowsRoof` throws every lit floor up, dying
  // over `burst` frames: the largest light of the pay-out.
  windows: { floors: 4, steps: 5, power: 1.8, reach: 1.9, first: 2.15, under: 0.0625, behind: 0.2, flash: 0.9, fall: 8, pane: 0.34, foot: 0.22, head: 1.25, side: 9, front: 7, slab: 5, roof: 3.4, burst: 14, after: 2 },
  // HIS LIGHT CLIMBING INSIDE HQ: a white-gold round of light BEHIND him, `wide` balls across, where he is: from `windowFirst` to the roof
  // on `windowsRoof`, gone `out` frames after. He is drawn in the tower now, so the light is a RING: nothing of it lies over his glass
  // (the round core on his middle read as a white blot). It stands `behind` balls behind his
  // middle, is empty out to `hole` balls from it (his glass and a hair more), full within `rim` of the way out from there and dies to its edge.
  // OUT: with the rooms behind his column broken away the ring lay on the plain shaft's
  // back wall as a white slab with an upright streak (its second sheet seen on edge). He is drawn there himself now: `level` 0, nothing is put.
  core: { level: 0, wide: 2.4, out: 4, white: 0.6, behind: 0.65, hole: 0.56, rim: 0.2 },
  // A board's burst also throws light onto the NEXT board's near edge while it lives, so a view looking ahead of him sees
  // the light coming: `in` balls into that board, `lift` over its floor.
  spill: { power: 3, reach: 6, in: 1.4, lift: 1.3 },
  // THE RUN DOWN TO THE MOUTH: the win is shown where it goes by LIGHT. From `windowsRoof` the table's own lights between
  // HQ and the Corporate board's mouth come on in a run that goes AHEAD OF HIM AT HIS SPEED: the run's front stands `ahead` balls down the page from
  // where the take has him on the frame; a thing is lit over the `span` balls after the front has passed it and STAYS lit to the pipe. In the run's
  // order: the three inserts, each in its own colour (to `insert` of its own level); the two Corporate flippers' tops (lit, never moved: a sheet
  // of light on each, `flipper`, and a light `power` strong `lift` balls over it reaching `reach` balls); and THE MOUTH LAST AND WARMEST: A LIT WARM RIM ROUND A
  // DARK THROAT (a lit panel is a floor, an opening is dark inside): strips of light `rim` balls wide on the mouth's far lip and
  // its two sides (`sill`), nothing laid over the hole, and a light `in` balls BEFORE it over the floor (`mouth`, reaching `wide` balls), in `warm`. `rise`: no thing of the run comes
  // up faster than over this many frames from `windowsRoof`. `on`: the run's own switch, the scene's `lampsRunDown` (../switches.ts); off, nothing of it is laid.
  down: { on: lampsRunDown as boolean, ahead: 2, span: 1, rise: 2, insert: 1.4, flipper: 0.6, power: 2.5, reach: 2.2, lift: 0.7, colour: [1, 0.86, 0.6] as RGB, sill: 3, rim: 0.22, mouth: 8, wide: 3, in: 0.5, warm: [1, 0.45, 0.1] as RGB },
  // The jackpot: every lamp strobes, one round every `period` frames (3 a second), each board a third of a round after the one above. The strobe
  // only ADDS: no lamp and no light goes under its lit level in it (`low` 1; the table does not blink darker).
  jackpot: { period: 20, low: 1, flash: 0.5 },
  // The flipper lit at a click: from `before` frames before the click to `after` frames after it.
  // `glow`: the flipper's own top going light on the click's frame and dying over `click` frames; `top`: the pixels the
  // bat's moulded top stands over its floor.
  // `held`: the level the top and its light STAY at while the click's press is held: from the click to the frame the flipper drops, and out
  // over `drop` frames as it drops (two pictures of the film). The press is held to the name in FLIPPER_HELD and `after` frames more, until the
  // take names the drop itself.
  // `last`: the share of the flare on `click2` and `click3`, where the flipper's top is never brighter than he (on `click2` the flash stands
  // under and beside him and does not wash him pale).
  // Nothing of the flipper is lit before the click: its light and its top's flare come from the click's frame + `late` (the ring goes
  // solid on the click's frame, the flipper flares after his jab, never before).
  flipper: { late: 1, after: 12, power: 4, lit: 2.6, reach: 1.8, lift: 0.9, colour: [1, 0.93, 0.8] as RGB, glow: 0.5, click: 6, inset: 0.78, top: 63, held: 0.5, drop: 4, last: 0.5 },
  // In the dark of the feed tube he lights what he passes: a light with no body AT him from the scene's first frame, so the tube's ribs take
  // his light as he goes by; it dies over `fall` frames from the cup's catch, where the cup's own light has him.
  // It rides `lift` balls over his middle so his arrow's face takes it too.
  tube: { power: 1.8, reach: 2, fall: 8, lift: 0.7, colour: [1, 0.74, 0.46] as RGB },
  // A blow read by what it leaves behind: the thing he struck stays lit for `frames` frames after he has gone.
  // `sign`: a slingshot struck has its own plate going light for the blow's frames; `plate`: the pixels the plate's top stands over
  // the floor; `near`: the balls from the blow within which a slingshot counts as the thing struck; `on`: the reach of a light that stands on a
  // struck thing he is not at, kept short so it lights the thing and not the house beside it.
  // `dark`: the share a blow on a slingshot's plate, lit in the dark with `darkBlowsLit`, keeps of the plate's glow (`sign`) and of the light
  // (`power`): with the Street's lamps out the picture stands lower, and the full glow took the struck plate's stripes to white. A blow in the
  // dark that is on no plate keeps the whole light.
  blow: { frames: 12, power: 4.5, reach: 2, lift: 0.6, sign: 0.8, plate: 50, near: 2.2, on: 1.1, dark: { sign: 0.12, power: 0.5 } },
  // A lamp of the launch lane clipped (`laneKnock.N`): `near`: the balls from him within which a lane's lamp counts as the one he clipped. The
  // kit lays no flash of its own there: the flash of a knock is span 1's, beside him; the lamp going dark is the kit's.
  // `die`: the frames the struck lamp takes to go dark from its knock (two shown pictures, not one).
  knock: { near: 2.5, die: 4 },
  // The hall behind HQ's doors through a bout at the door (`goldFloodBySteps`): a glow behind the door glass, `glow` when the flood is full, up a
  // step on each catch over `rise` frames. A glow and no light: it lights nothing but itself, so none of it falls on his glass.
  // Its colour is `pane`, a deep gold, so that the glass goes gold and not white as it climbs; `shade`: its level at the foot and at the head
  // of the pane and the curve between them (nothing at the floor, most under the ceiling: the glass behind him stays as it is). `side`: the share of that added light a side
  // pane has, and `tint`: what a side pane's sheet multiplies the glass and the room behind it by when it is full (a gold lit from within: red
  // raised, blue cut), so that the pane's bars and its shine stay seen in the gold where added light alone washed them flat. `jamb`: how
  // far outside the doorway's own width the door's sheet ends and a side pane's begins, in pixels (inside the brass of the portal, where
  // the seam is not seen). `hold`: the count of catches that lift the floor's pool (more than any take has).
  // And the hall's FLOOR before the doors, laid only where `floor` is over 0 (it is 0: a pool of light took the floor's blue to cream): a pool
  // of gold lying on Corporate's floor, `wide` by `deep` balls, its middle `out` balls before the house's front, `lift` pixels over the floor,
  // full at its middle and nothing at its rim (`soft`: how fast it falls off), `floor` when the flood is full, in the gold `colour`.
  // The gold flash on a catch (`goldFlashOnCatch`): `floor` and `glass` the strength of the floor's pool and of the door glass on the first and on
  // the last catch (the catches between step evenly), dying over `frames` frames; the pool `wide` by `deep` balls, its middle `out` balls before
  // the house's front, `lift` pixels over the carpet's top so that the carpet takes it.
  flash: { floor: [1.6, 3.2], glass: [0.7, 1.4], frames: 7, wide: 11, deep: 8, out: 2.6, lift: 1, colour: [1, 0.62, 0.2] as RGB },
  hall: { glow: 3.6, rise: 2, jamb: 8, side: 0.25, tint: [1.3, 0.88, 0.3] as RGB, pane: [1, 0.42, 0.06] as RGB, shade: [0, 1.25, 3] as [number, number, number], floor: 0, more: [2], by: 4 / 3, hold: 99, colour: [1, 0.5, 0.13] as RGB, wide: 10, deep: 7, out: 2.4, lift: 1, soft: 1.6 },
  // The right Corporate flipper awake in the save (`flipperWake` to `flipperDead`): its whole top lit, up over `rise` frames from the wake and
  // STEADY from there (no flare on a bat: the blow's flash is the effects' and is white and pale gold at the floor under him), out
  // over `drop` frames from the death. `glow`: the strip's level; `colour`: a clear blue, no colour of a blow. One small light stands at the
  // flipper's pivot end, away from where he is struck (`back`, `side` balls from the pivot; `power`, `reach` and `lift` balls).
  // `long`, `wide`: the strip's share of the body's length and breadth; `top`: pixels over the body's foot, the crest of this flipper.
  save: { rise: 2, drop: 3, glow: 3.4, colour: [0.3, 0.62, 1] as RGB, power: 1.5, reach: 1.0, lift: 0.5, back: 0.25, side: 0.1, long: 0.82, wide: 0.7, top: 59 },
  // The right globe's flicker on `globeKnock` (`globeFlickers`): `beats`: the level of each flare in turn, each `on` frames long with `off`
  // frames of the lamp's rest look after it. A light at the globe's middle (`power`, `reach` balls) and a soft cap of light lying on the
  // globe's top (`cap` balls across, `glow` its level, `high` pixels over the floor: the globe's crown).
  globe: { beats: [1, 0.7, 0.45], on: 2, off: 2, power: 3, reach: 2.2, cap: 1.5, glow: 1.6, high: 71, mid: 49 },
  // The globe dark for a blow (`globeDarkOnJarCorner`): `most` frames at the most from `jarCorner`; the dark core `round` pixels in radius (the old
  // lamp's white core is 19, its glass 21), `grey` its own grey, `mid` pixels over the floor to its middle. `near`: how near his middle is to
  // the left globe's post, in balls, for that globe to be dark while he flies across it (`globeDarkBehindHim`).
  unlit: { most: 4, round: 20, grey: 0.03, mid: 49, near: 1 }
}
// The blows that stay lit behind him, in the order of his line.
/** The thing a blow is struck on, where it is not the thing he stands at on the blow's frame. */
const BLOW_ON: Record<string, string> = { loansBlow: 'street.bank.drop.3' }
export const BLOWS_LIT = ['slingCrack', 'slingHazard', 'wallTop', 'loansBlow', 'slingWire', 'bank'] as const
/** The stems of the blows lit in the dark with `darkBlowsLit`, and those of them that fall on a slingshot's plate. */
export const DARK_BLOWS = ['lastKick', 'policeHit'] as const
const DARK_SLING = ['lastKick']

// ───────────────────────────── small tools ─────────────────────────────
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v))
const ease = (u: number): number => { const t = clamp(u); return t * t * (3 - 2 * t) }
/** 1 on the frame of `from`, falling to 0 over `frames`; 0 before it. */
const fall = (n: number, from: number, frames: number): number => (n < from ? 0 : clamp(1 - (n - from) / frames) ** 2)
/** A fixed number from 0 to 1 for a whole number: the same in, the same out. */
const hash = (i: number, salt = 0): number => { const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return s - Math.floor(s) }
const mix = (a: RGB, b: RGB, u: number): RGB => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
const px = (v: number): number => v * BALL
type Triple = [number, number, number]
const ONE: Triple = [1, 1, 1]
const NONE: Triple = [0, 0, 0]
// The boards in the effects kit's order: Corporate, the Office, the Street.
const WAKES = ['lampCorporate', 'lampOffice', 'lampStreet'] as const
const BURSTS = ['burstCorporate', 'burstOffice', 'burstStreet'] as const

// ───────────────────────────── the state of the light on a frame ─────────────────────────────
export interface Lamp1 { level: number; colour: RGB }
export interface Lights {
  /** How lit each board's lamps and general light are, [Corporate, the Office, the Street], 0 to 1. */
  banks: Triple
  /** The burst of light on each board, same order, 0 to 1. */
  flash: Triple
  /** The dark's level for the effects kit's mark, 0 (all lit) to 1 (all out). */
  dark: number
  /** The room's own light on the table, 0 to 1: the level the dark is set by. */
  room: number
  /** The plate Unemployment Office's light: 1 lit, over 1 at a flash. */
  plate: number
  /** The lamp over HQ's revolving door. */
  doorLamp: Lamp1
  /** HQ's gold on its front: 1 lit, over 1 at the flood. */
  hqGold: number
  /** The firehouse's red, 0 to 1. */
  houseRed: number
  /** The drain's chase: which step is lit (0 the outer lamps, 1 the inner, 2 the plate), or -1 when it does not run. */
  chase: number
  /** How much of HQ's windows is lit, from the street up, 0 to 1. */
  windows: number
  /** The right Street flipper lit at a click, 0 to 1. */
  flipper: number
}

// The parts of the state, each the whole of one behaviour.
/** The frames a board's lamps come on between, from its foot to its head (k as the banks are ordered: Corporate, the Office, the Street): from the
 *  name of the board below it (the Street: from his landing) to its own name. */
const wakeSpan = (k: number): [number, number] => {
  const to = f(WAKES[k]!), from = k < 2 ? f(WAKES[k + 1]!) : has('lampPlate') ? at('lampPlate') : f('cupCatch')
  return [Math.min(from, to), to]
}
/** How far the wave has come up a board, 0 (its foot) to 1 (its head, on the board's own name). */
const wakeUp = (n: number, k: number): number => { const [a, b] = wakeSpan(k); return n < a ? 0 : b <= a ? 1 : clamp((n - a) / (b - a)) ** LIGHT.wake.curve }
/** How lit ONE lamp is in the waking, by where it stands down the page (balls): 0 until the wave reaches it, up over `each` frames. */
const wakeLamp = (n: number, y: number): number => {
  const k = tierAt(Math.max(TIER_Y[0]!, Math.min(APRON_Y - 0.001, y))), [a, b] = wakeSpan(k), high = APRON_Y - TIER_Y[2]!
  const up = clamp((TIER_Y[k]! + high - y) / high)
  // A board whose name, or the name of the board below it, the take does not carry never wakes: its span has no frames to count between.
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0
  return clamp((n - (a + (b - a) * up) + 1) / LIGHT.wake.each)
}
const wakeAt = (n: number): { banks: Triple; flash: Triple } => {
  const b = WAKES.map((_w, k) => wakeUp(n, k)) as Triple
  const fl = WAKES.map((w) => LIGHT.wake.flash * fall(n, f(w), LIGHT.wake.burst)) as Triple
  return { banks: b, flash: fl }
}
const stormAt = (n: number): number => {
  const a = f('stormStart'), b = f('edge2')
  if (n < a) return 1
  if (n >= b) return LIGHT.storm.left
  const i = Math.floor(n)
  const dip = hash(i, 1) < 1 / LIGHT.storm.dip
  return dip ? LIGHT.storm.deep : LIGHT.storm.low + (LIGHT.storm.top - LIGHT.storm.low) * hash(i, 2)
}
// Out from `lampsOut` (12 frames after the third steel blow, by the take's name) until the board's own burst under the flight.
/** How far a bank has come up from its burst's name: 0 before it, 1 from `rise` frames on, a straight line between. */
const upAt = (n: number, from: number): number => (n < from ? 0 : clamp((n - from + 1) / LIGHT.burst.rise))
/** A burst's own swell: up with the bank over `rise` frames, then dying over `fall`. */
const swellAt = (n: number, from: number): number => (n < from + LIGHT.burst.rise - 1 ? upAt(n, from) : fall(n, from + LIGHT.burst.rise - 1, LIGHT.burst.fall))
/** The lamps going out as a WAVE DOWN THE TABLE: Corporate from `lampsOut`, the Office and the Street each `step` frames after the board
 *  above, each board out over `fade` frames: four frames from the first lamp falling to the last one out. */
const downAt = (n: number, k: number): number => { const t = f('lampsOut') + (DARK_AT_ONCE ? 0 : LIGHT.out.step * k); return n < t ? 1 : clamp(1 - (n - t + 1) / LIGHT.out.fade) }
/** The frame a board's burst begins on: its name's frame, but NEVER on `rampThrow` or the frame after (there the picture's light does not
 *  rise, so the throw is seen): a burst named on one of those frames begins `clear` frames after the throw. */
const burstFrom = (name: string): number => {
  const t = f(name), thrown = has('rampThrow') ? at('rampThrow') : -Infinity
  return t >= thrown && t < thrown + LIGHT.burst.clear ? thrown + LIGHT.burst.clear : t
}
/** The Street's rise: the frame it begins on (`street.from` where the take has it before the burst) and the frames it takes: it is full on the frame the burst alone made it full. */
const streetFrom = (): number => { const b = burstFrom('burstStreet'); return !DARK_HELD && has(LIGHT.street.from) && at(LIGHT.street.from) < b ? at(LIGHT.street.from) : b }
const streetFull = (): number => burstFrom('burstStreet') + LIGHT.burst.rise - 1
/** How far the Street has come up: 0 before its rise, 1 from its full frame, between them the `curve` power of the straight line (where the rise begins on the burst itself: the straight line, as every bank). */
const streetLine = (n: number): number => { const from = streetFrom(); return n < from ? 0 : clamp((n - from + 1) / (streetFull() - from + 1)) }
const streetUp = (n: number): number => streetLine(n) ** (streetFrom() < burstFrom('burstStreet') ? LIGHT.street.curve : 1)
const streetSwell = (n: number): number => (n < streetFull() ? streetUp(n) : fall(n, streetFull(), LIGHT.burst.fall))
const bankUp = (n: number, b: string): number => (b === 'burstStreet' ? streetUp(n) : upAt(n, burstFrom(b)))
const bankSwell = (n: number, b: string): number => (b === 'burstStreet' ? streetSwell(n) : swellAt(n, burstFrom(b)))
const outAt = (n: number): Triple => BURSTS.map((b, k) => (n < f('lampsOut') ? 1 : b === 'burstStreet' ? streetLit(Math.max(downAt(n, k), bankUp(n, b))) : Math.max(downAt(n, k), bankUp(n, b)))) as Triple
const burstAt = (n: number): Triple => BURSTS.map((b) => LIGHT.burst.flash * bankSwell(n, b) * (b === 'burstStreet' ? 1 - STREET_LIT : 1)) as Triple
/** The frame the jackpot's strobe starts on: `windowFirst`; with `jackpotOnGoldStrike`, `goldStrike` where the take names it. */
const jackpotFrom = (): number => (JACKPOT_ON_GOLD_STRIKE && has('goldStrike') ? at('goldStrike') : f('windowFirst'))
const jackpotAt = (n: number): { banks: Triple; flash: Triple; on: boolean } => {
  const from = jackpotFrom()
  if (n < from) return { banks: ONE, flash: NONE, on: false }
  const u = (n - from) / LIGHT.jackpot.period
  const wave = (k: number): number => 0.5 + 0.5 * Math.cos(2 * Math.PI * (u - k / 3))
  const b = [0, 1, 2].map((k) => LIGHT.jackpot.low + (1 - LIGHT.jackpot.low) * wave(k)) as Triple
  const fl = [0, 1, 2].map((k) => LIGHT.jackpot.flash * wave(k) ** 4) as Triple
  return { banks: b, flash: fl, on: true }
}
const plateAt = (n: number): number => {
  if (n < f('lampPlate')) return 0
  let v = ease((n - f('lampPlate') + 1) / LIGHT.wake.rise) + 0.6 * LIGHT.wake.plate * fall(n, f('lampPlate'), LIGHT.wake.burst)
  for (const d of many('steelDrain')) v += LIGHT.plate.flash * fall(n, d, LIGHT.plate.fall)
  // It goes out with the Street on `lampsOut` and comes back with the Street's burst: in the dark the table is DARK and HQ's door alone lights
  // (the low place dark, he the brightest thing). It lit the round signs beside him in the dark. The
  // plunks it was left on for (`steelDrain`) are no longer in the take.
  if (n >= f('lampsOut')) v *= streetLit(Math.max(downAt(n, 2), streetUp(n)))
  return v
}
const doorLampAt = (n: number): Lamp1 => {
  const spike = (from: number): number => 1 + LIGHT.door.spike * fall(n, from, LIGHT.door.fall)
  // Gold at the blow; the doorway flares again on `windowFirst`, the pay's first step.
  if (n >= f('hqStrike')) return { level: LIGHT.door.gold * (spike(f('hqStrike')) + LIGHT.door.spike * fall(n, f('windowFirst'), LIGHT.door.fall)), colour: CORPORATE_GOLD }
  // Lit ALONE in the dark, and WARM: the one light of the hold.
  const alone = doorAlone()
  if (alone && n >= f('doorLit')) return { level: spike(f('doorLit')), colour: LIGHT.door.lit }
  if (alone && n >= f('lampsOut')) return { level: 0, colour: STREET_RED }
  // Red on the strike's own frame.
  const rest: Lamp1 = n >= f('doorStrike')
    ? { level: spike(f('doorStrike')) + LIGHT.door.thrown * fall(n, f('doorThrow'), LIGHT.door.fall), colour: STREET_RED }
    : { level: LIGHT.door.wake * (ease((n - f('lampCorporate') + 1) / LIGHT.wake.rise) + LIGHT.door.wakeSpike * fall(n, f('lampCorporate'), LIGHT.wake.burst)), colour: CORPORATE_GOLD }
  // Not lit alone: it keeps that look, out with Corporate's lamps on `lampsOut` and back with Corporate's burst.
  return !alone && n >= f('lampsOut') ? { level: rest.level * Math.max(downAt(n, 0), upAt(n, burstFrom('burstCorporate'))), colour: rest.colour } : rest
}
const hqGoldAt = (n: number): number => {
  // The gold floods from the blow and bursts at the roof on `windowsRoof`.
  if (n >= f('hqStrike')) return 1 + LIGHT.gold.flood * floodAt(n, 12) + LIGHT.gold.roof * fall(n, f('windowsRoof'), LIGHT.windows.burst)
  if (n >= f('lampsOut')) return upAt(n, burstFrom('burstCorporate'))
  // HQ wakes last and brightest.
  return ease((n - f('lampCorporate') + 1) / LIGHT.wake.rise) + LIGHT.gold.wake * fall(n, f('lampCorporate'), LIGHT.wake.burst)
}
/** How far HQ's gold has come down to the doorway: 0 where it stands at rest, 1 at the doorway's height, from the flood's frame (see floodFrom);
 *  not at all with `doorFlareOffHim` in a take that holds him at the door. */
const hqGoldDownAt = (n: number): number => (DOOR_FLARE_OFF_HIM && has('doorCatch') ? 0 : n >= floodFrom() ? floodAt(n, LIGHT.gold.drop, 1) : 0)
/** How far the door's light reaches down the table in the dark: 0 before `doorLit`, 1 from `rise` frames after it, out as the Street bursts on.
 *  With the Street kept lit there is no dark down the table for it to reach into: 0. */
const doorFarAt = (n: number): number => (n < f('doorLit') || !doorAlone() ? 0 : (1 - STREET_LIT) * ease((n - f('doorLit') + 1) / LIGHT.door.rise) * (n >= f('burstStreet') ? 1 - ease((n - f('burstStreet') + 1) / LIGHT.door.rise) : 1))
/** The name of the frame the firehouse's leaf lands on his crown, where the take has one (the name the take and the parts kit share; the
 *  first the take carries is read); until it does, `houseSlam` and the leaf's frames. */
export const HOUSE_LEAF = ['leafLand', 'houseLeaf'] as const
const houseRedAt = (n: number): number => {
  // The bay's red from the leaf's landing, on through the hold, thrown up on each thump, each thump brighter than the
  // last, and full on the kick.
  // The leaf's third blow, the hardest, falls on `houseOut` where the take numbers fewer than three thumps; a take that numbers the third
  // (`houseThump.3`, and any after it) has every blow by its own name, and `houseOut` is then no blow and throws no light.
  const numbered = many('houseThump'), h = LIGHT.house
  const thumps = [...numbered, ...(numbered.length < h.blows && has('houseOut') ? [at('houseOut')] : [])]
  const named = HOUSE_LEAF.find((x) => has(x))
  const lands = named ? at(named) : f('houseSlam') + h.leaf
  let v = n >= lands && n < f('houseKick') ? h.held : 0
  v = Math.max(v, h.first * fall(n, lands, h.fall))
  thumps.forEach((t, i) => { v = Math.max(v, (h.first + ((1 - h.first) * (i + 1)) / thumps.length) * fall(n, t, h.fall)) })
  return Math.max(v, fall(n, f('houseKick'), h.fall))
}
// The chase runs from the Student Loans blow to the first click, on the take's own clock: where the film slows, it slows; at a tenth it all but stands.
const chaseAt = (n: number): number => {
  if (n < f('loansBlow') || n >= f('click1')) return -1
  return Math.floor((timeAt(n) - timeAt(f('loansBlow'))) / LIGHT.chase.step) % 3
}
/** THE FRAME EACH FLOOR OF HQ'S TOWER LIGHTS ON, from the street up: the doorway goes gold on `windowFirst`, the roof bursts on `windowsRoof`, and
 *  the floors light evenly between the two (the coins' own count: step k of 5 on windowFirst + (windowsRoof - windowFirst) * k / 5, floors k 1 to 4). */
/** For a probe: the lane's knocks with the lamp each puts out, and the frames the flood rises on. */
export const laneKnocked = (): { frame: number; lamp: string }[] => laneKnocks().map((k) => ({ frame: k.t, lamp: k.lamp.id }))
export const floodFrames = (): number[] => floodSteps()
/** For a probe and for the parts kit: how lit the right Corporate flipper is on a frame, 0 to 1. */
export const saveFlipperLevel = (n: number): number => saveFlipperAt(n)
export const floorFrames = (): number[] => {
  const a = f('windowFirst'), b = f('windowsRoof'), w = LIGHT.windows
  // The floors light as HE passes them. When the take names each floor's frame (`window.2` to `window.5`), those are read;
  // until it does, the even count stands in.
  const named = Array.from({ length: w.floors }, (_, i) => `${FLOOR_NAME}.${i + 2}`)
  if (named.every((x) => has(x))) return named.map((x) => at(x))
  return Array.from({ length: w.floors }, (_, i) => (b > a ? Math.round(a + ((b - a) * (i + 1)) / w.steps) : a))
}
const windowsAt = (n: number): number => floorFrames().filter((t) => n >= t).length / LIGHT.windows.floors
/** The clicks, and the bat each is on: the right Street bat, or with `clickLitOnItsBat` the Street bat the take names on the click. */
const CLICKS = ['click1', 'click2', 'click3']
/** `clicksStandApart`: THE SECOND AND THE THIRD CLICK ARE TWO LIGHTS AND NOT ONE. Where the take has `click2` and `click3` on one bat, the
 *  light of each stands from the click's own frame (not a frame after it), and the second click's light and the sheet on the bat's top are out
 *  by the middle between the two clicks, so the bat is dark before the third click lights it again. `click1` is not touched. */
const CLICKS_STAND_APART = scene['clicksStandApart'] === true
const APART: [string, string] = ['click2', 'click3']
const RIGHT_BAT = 'street.flipper.right'
const batOf = (click: string): string => {
  const id = CLICK_LIT_ON_ITS_BAT ? take.names.find((x) => x.name === click)?.id : undefined
  return id !== undefined && id.startsWith('street.flipper.') && table.flippers.some((x) => x.id === id) ? id : RIGHT_BAT
}
/** The press of a click held: the name the flipper stays up to after each click, and the names of its drop where the take has one (`pressOff`,
 *  the take's cue, else `heldOff`; the first the take carries is read). Only
 *  click1's press is held so far; a click with no name here is a flash and no more. */
export const FLIPPER_HELD: Record<string, { to: string; drop?: string[] }> = { click1: { to: 'coilOut', drop: ['pressOff', 'heldOff', 'rampOff'] } }
/** How far a click's press is held on a frame: 1 from the click to the drop, dying over the drop's frames, 0 before and after. */
const heldAt = (n: number, bat?: string): number => {
  let v = 0
  for (const [c, h] of Object.entries(FLIPPER_HELD)) {
    if (!has(c) || n < at(c) + lateOf(c) || (bat !== undefined && batOf(c) !== bat)) continue
    const drop = h.drop?.find((x) => has(x))
    const end = drop ? at(drop) : has(h.to) ? at(h.to) + LIGHT.flipper.after : -Infinity
    if (end > at(c)) v = Math.max(v, n < end ? 1 : clamp(1 - (n - end + 1) / (LIGHT.flipper.drop + 1)))
  }
  return v
}
/** `clickOneOnItsFrame`: THE FIRST CLICK'S LIGHT STANDS FROM THE CLICK'S OWN FRAME. With the word the light of `click1`, the sheet on its bat's
 *  top and the press held after it all start on the frame the take names the click on, and not a frame after it; their shapes are as they were,
 *  a frame sooner. No other click is touched. */
const CLICK_ONE_ON_ITS_FRAME = scene['clickOneOnItsFrame'] === true
/** The frames a click's light stands after the click's own frame: none for `click1` with `clickOneOnItsFrame`, else `late`. */
const lateOf = (c: string): number => (CLICK_ONE_ON_ITS_FRAME && c === 'click1' ? 0 : LIGHT.flipper.late)
/** With `clicksStandApart`, for one of its two clicks: the frame its light stands from, and for the first of the two the frames it dies over
 *  (half the way to the second). Nothing for any other click, or where the word is off or the take has not both on one bat. */
const apart = (c: string): { from: number; frames?: number } | undefined => {
  if (!CLICKS_STAND_APART || !APART.includes(c) || !APART.every((x) => has(x)) || batOf(APART[0]) !== batOf(APART[1]) || !(at(APART[1]) > at(APART[0]))) return undefined
  return { from: at(c), frames: c === APART[0] ? (at(APART[1]) - at(APART[0])) / 2 : undefined }
}
const flipperAt = (n: number, bat?: string): number => {
  let v = heldAt(n, bat) * (0.35 + 0.65 * LIGHT.flipper.held)
  for (const c of CLICKS) {
    if (bat !== undefined && batOf(c) !== bat) continue
    const a = apart(c), t = a ? a.from : f(c) + lateOf(c)
    if (a?.frames !== undefined) { v = Math.max(v, fall(n, t, Math.min(a.frames, LIGHT.flipper.after)) * LIGHT.flipper.last); continue }
    if (n >= t && n < t + LIGHT.flipper.after) v = Math.max(v, (0.35 + 0.65 * fall(n, t, LIGHT.flipper.after)) * (c === 'click1' ? 1 : LIGHT.flipper.last))
  }
  return v
}

const cupsAt = (n: number): number => {
  let v = 0
  let last = -Infinity
  for (const t of many('cupHit')) {
    if (t - last < LIGHT.cups.gap) continue
    last = t
    if (n >= t && n < t + LIGHT.cups.fall) v = Math.max(v, fall(n, t, LIGHT.cups.fall))
  }
  return v * (n >= f('stormStart') && n < f('edge2') ? LIGHT.cups.storm : LIGHT.cups.calm)
}

/** THE LIGHT OF THE SCENE ON A FRAME: every behaviour together. */
export function lightsAt(n: number): Lights {
  const w = wakeAt(n), o = outAt(n), b = burstAt(n), j = jackpotAt(n)
  const storm: Triple = [1, stormAt(n), 1]
  const banks = [0, 1, 2].map((k) => clamp(w.banks[k]! * storm[k]! * o[k]! * j.banks[k]!)) as Triple
  const cups: Triple = [0, cupsAt(n), 0]
  const flash = [0, 1, 2].map((k) => clamp(Math.max(w.flash[k]!, b[k]!, j.flash[k]!, cups[k]!) * o[k]!)) as Triple
  const door = doorLampAt(n)
  const dark = j.on ? 0 : clamp(1 - Math.max(...banks))
  // In the jackpot the lights with no lamp of the old table strobe with Corporate's bank.
  const strobe = j.on ? j.banks[0] : 1
  return {
    banks,
    flash,
    // The strobe of the jackpot is not the dark: the dark's own things (the room's level, the cup's light, the apron's shade) stay out of it.
    dark,
    room: LIGHT.room.lit + (LIGHT.room.dark - LIGHT.room.lit) * dark,
    plate: plateAt(n) * (j.on ? j.banks[2] : 1),
    doorLamp: { level: door.level * strobe, colour: door.colour },
    hqGold: hqGoldAt(n) * strobe,
    houseRed: houseRedAt(n),
    chase: chaseAt(n),
    windows: windowsAt(n),
    flipper: flipperAt(n)
  }
}

/** What a table cell may hand the old table's drawing (movingShapes' `glow` and `website`): the three boards' levels and the room's own light on the frame. `all` sets both itself and does not need them. */
export const tableLevels = (n: number): Triple => lightsAt(n).banks
export const roomLevel = (n: number): number => lightsAt(n).room
/** The flash of each board's lamps on a frame (Corporate, Office, Street), 0 to 1: for a part that must flare with a blow (the steel ball's glint). */
export const tableFlash = (n: number): Triple => lightsAt(n).flash

// ───────────────────────────── putting it on the draw list ─────────────────────────────
const TIERS = ['corporate', 'office', 'street'] as const
const ANCHORS = ['marquee', ...TIERS].map((z) => anchorId('table-lights', z))
const BEACON_IDLE = 0.35
const PART = 'pinball-lights'
const put = (out: DrawList, s: Shape): void => {
  const i = out.findIndex((o) => o.id === s.id)
  if (i >= 0) out[i] = s
  else out.push(s)
}
// A true light of the frame with no body: where it stands (balls across, balls down the page, pixels up), its power, colour and reach in balls.
const light = (out: DrawList, id: string, x: number, y: number, z: number, power: number, colour: RGB, reach: number): void => {
  if (!(power > 0.003)) return
  put(out, { id: `${PART}.${id}`, part: PART, kind: 'box', x: px(x), y: px(y), w: 0, h: 0, z0: z, z1: z, tone: 'light', v: [power, colour[0], colour[1], colour[2], px(reach)] })
}
const top = (out: DrawList, id: string, otherwise: number): number => out.find((s) => s.id === id)?.z1 ?? otherwise

// Where the lights with no lamp of the old table stand, read from the old table's own layout.
const model = (id: string) => { const m = table.models.find((x) => x.id === id); if (!m) throw new Error(`table-lights: the table has no model "${id}"`); return m }
const HQ = model('corporate.hq')
const HOUSE = model('street.firehouse')
// The firehouse's bay (the scoop that holds him) and its neighbour: the bank that stands at the mouth's left, and the Student Loans plates on the
// bank's wall that faces the mouth. NEIGHBOUR is how far right the neighbour and its plates come, in balls across the page.
const BAY = table.holds.find((x) => x.id === 'street.firehouse')
const BANK = table.models.find((x) => x.id === 'street.bank')
const NEIGHBOUR = BANK ? Math.max(BANK.box[0] + BANK.box[2], ...table.targets.filter((t) => t.id.startsWith('street.bank.')).map((t) => t.box[0] + t.box[2])) : undefined
const REVOLVING = table.holds.find((h) => h.id === 'corporate.revolving')
const FLIPPER = table.flippers.find((x) => x.id === 'street.flipper.right')
const PLATE = { x: 10, y: APRON_Y + 0.5 }
const DOOR = { x: REVOLVING ? REVOLVING.c[0] : HQ.box[0] + HQ.box[2] / 2, y: (REVOLVING ? REVOLVING.c[1] : HQ.box[1] + HQ.box[3] + 1.6) - 0.35 }
const lampId = (id: string): string => `lamp.${id}`
const CHASE_LAMPS: string[][] = [
  ['street.lane.lamp.left.1', 'street.lane.lamp.right.1'].map(lampId),
  ['street.lane.lamp.left.2', 'street.lane.lamp.right.2'].map(lampId)
]

// The boards' general light, each board its own: the anchors of the old table's lights carry it ([general, website, flash, red, blue]).
// The second number is the room's own light: the level the dark is set by.
function general(out: DrawList, banks: Triple, flash: Triple, red: number, room: number): void {
  for (const s of out) {
    if (s.part !== 'table-lights' || s.kind !== 'anchor' || !s.v) continue
    const k = (TIERS as readonly string[]).indexOf(s.id.slice(s.id.lastIndexOf('.') + 1))
    const g = k < 0 ? Math.max(...banks) : banks[k]!
    const idle = k === 2 ? g * BEACON_IDLE : 0
    // HIS OWN LOOK: the clear ball reads the room's light from the marquee's anchor alone
    // (src/table/real/ball/lamps.ts) and lights his arrow with its own inner lamp by what that number leaves: the lamp lights his FACE and leaves his
    // outline and sides dark, which no light of this file can do. So the marquee's anchor carries THE ROOM'S OWN LIGHT, as the boards' anchors do, on
    // every frame up to the pipe: the old lamp is on at the room's level and he is one white arrow from the hold to the drain. (With the anchor at
    // rest the lamp is off: his face went steel-grey from the strike on HQ and blew white with pale sides under the riding light of the hold.)
    s.v = [g, room, k < 0 ? 0 : flash[k]!, k === 2 ? Math.max(idle, red) : 0, idle]
  }
}
// The lamps and inserts through the effects kit; the anchors are kept from it, for `general` sets them board by board.
function bank(out: DrawList, banks: Triple, flash: Triple): void {
  fx.lamps(out, { banks, flash, keep: ANCHORS })
}
function scale(out: DrawList, by: Triple, flash: Triple = NONE, red = 0): void {
  bank(out, by, flash)
  for (const s of out) {
    if (s.part !== 'table-lights' || s.kind !== 'anchor' || !s.v) continue
    const k = (TIERS as readonly string[]).indexOf(s.id.slice(s.id.lastIndexOf('.') + 1))
    const g = k < 0 ? Math.max(...by) : by[k]!
    s.v = s.v.map((v, i) => (i === 1 ? v : i === 2 ? Math.max(v * g, k < 0 ? 0 : flash[k]!) : i === 3 && k === 2 ? Math.max(v * g, red) : v * g))
  }
}

// ───────────────────────────── the lights with no lamp of the old table ─────────────────────────────
// The pale apron at the player's end keeps its white when the room's light falls (the old table's own rule); in the dark it falls with the lamps,
// by the old table's own option `show.apron` (src/table/real/frame/index.ts).
function apronShade(out: DrawList, level: number): void {
  if (level >= 1) return
  const was = out.find((s) => s.id === 'show.apron')?.v?.[0] ?? 1
  put(out, { id: 'show.apron', part: 'table-lights', kind: 'box', x: 0, y: 0, w: 0, h: 0, z0: 0, z1: 0, tone: 'light', v: [was * Math.max(0, level)] })
}
/** The share of its own white the apron shows on a frame. In the dark it falls with the lamps. IN THE OPENING IT STANDS IN SHADE (never
 *  brighter than he): it comes up with how much of the table is lit, to `shade` and no further, until `launch`; then back to its own white as the
 *  lens leaves it, whole by `laneOut`. After that it is the old table's own apron. */
const apronAt = (n: number, banks: Triple, dark: number): number => {
  const a = LIGHT.apron, own = 1 - clamp(dark) * (1 - a.dark)
  if (!has('launch')) return own
  const go = at('launch'), end = has('laneOut') && at('laneOut') > go ? at('laneOut') : go + a.back
  if (n >= end) return own
  const shade = a.dark + (a.shade - a.dark) * ((banks[0] + banks[1] + banks[2]) / 3)
  return n < go ? shade : shade + (own - shade) * ease((n - go) / (end - go))
}
/** The lamps and inserts of the old table in the draw list (not the anchors of the general light). */
const isLamp = (s: Shape): boolean => s.part === 'table-lights' && s.kind !== 'anchor' && (s.id.startsWith('lamp.') || s.id.startsWith('insert.')) && !!s.v && s.v.length > 0
const lampLevels = (out: DrawList): Map<string, number> => new Map(out.filter(isLamp).map((s) => [s.id, s.v![0]!]))
/** THE WAKING, LAMP BY LAMP: each lamp at its own level by where the wave has come to, over what it showed before the boards' levels were laid. */
function wakeLamps(out: DrawList, n: number, was: Map<string, number>, flash: Triple): void {
  for (const s of out) {
    const v = was.get(s.id)
    if (v === undefined || !isLamp(s)) continue
    const y = (s.y + s.h / 2) / BALL
    s.v = [Math.min(1, wakeLamp(n, y) * (v + (flash[tierAt(Math.max(TIER_Y[0]!, Math.min(APRON_Y - 0.001, y)))] ?? 0))), ...s.v!.slice(1)]
  }
}
// The plunger cup is where the path has him on `lampPlate`: he sits in it then.
function cupLight(out: DrawList, n: number, dark: number): void {
  if (dark <= 0 || n >= f('lampCorporate') + LIGHT.wake.rise) return
  const c = ballAt(f('cupCatch'))
  light(out, 'cup', c.x - 0.4, c.y - 0.5, px(c.z + LIGHT.cup.lift), LIGHT.cup.power * dark * (1 + LIGHT.cup.tie * LIGHT.wake.plate * fall(n, f('lampPlate'), LIGHT.wake.burst)), LIGHT.cup.colour, LIGHT.cup.reach)
}
function tubeLight(out: DrawList, n: number, dark: number): void {
  const t = LIGHT.tube, end = f('cupCatch')
  if (dark <= 0 || n < 0 || !(n < end + t.fall)) return
  const b = ballAt(n)
  light(out, 'tube', b.x, b.y, px(b.z + t.lift), t.power * dark * (n < end ? 1 : fall(n, end, t.fall)), t.colour, t.reach)
}
/** The draw list's name for him (src/table/draw.ts). */
const HERO = 'ball.clear'
/** Where he IS on a frame, in balls (x, y of his middle, z of his foot): the draw list's own ball where the cell has drawn him, else the take's. */
const heAt = (out: DrawList, n: number): { x: number; y: number; z: number } => {
  const hero = out.find((x) => x.id === HERO)
  return hero ? { x: hero.x / BALL + 0.5, y: hero.y / BALL + 0.5, z: hero.z0 / BALL } : ballAt(n)
}
function flightLight(out: DrawList, n: number): void {
  const t = LIGHT.flight, thrown = has('rampThrow') ? at('rampThrow') : Infinity, end = f('hqStrike')
  if (!(n >= thrown - t.before && n < end)) return
  // Where he IS on this frame: the draw list's own ball where the cell has drawn him (so a stand-in that carries him is followed), else the take's.
  const hero = out.find((x) => x.id === HERO)
  const b = hero ? { x: hero.x / BALL + 0.5, y: hero.y / BALL + 0.5, z: hero.z0 / BALL } : ballAt(n)
  // Riding on him until the throw; from the throw let down to the floor of the board he is over.
  const down = clamp((n - thrown) / t.let)
  const floor = floorZ(tierAt(b.y)) + t.lift
  const z = b.z + t.lift + (Math.min(floor, b.z + t.lift) - (b.z + t.lift)) * down
  const high = Math.max(0, b.z + t.lift - z)
  const near = 1 / (1 + (high / t.high) ** 2)
  light(out, 'flight', b.x, b.y, px(z), t.power * clamp((n - (thrown - t.before) + 1) / t.up) * near, t.colour, t.reach * (t.small + (1 - t.small) * near))
}
// THE PARTS KIT'S JOLT, read from the draw list: a struck Street slingshot's plate stands in as the part `part`, whose
// `v` holds the seconds since the left and the right plate were struck; it leaps `up` pixels and is shoved `out` pixels along the page by the law
// below. The numbers are the parts kit's own (JOLT in table-parts.ts) and are copied here only until that kit lies in this branch's base; then
// its slingLift is read instead. With no such part in the list (the parts' switch off, or a cell without the parts kit) the plate has not moved.
const PLATE_JOLT = { part: 'pinball-road-signs', up: 18, out: 12, die: 14, beat: 40, seconds: 0.5 }
const joltOf = (out: DrawList, id: string): { up: number; along: number } => {
  const left = id.endsWith('.left'), t = out.find((x) => x.part === PLATE_JOLT.part)?.v?.[left ? 0 : 1]
  const live = typeof t === 'number' && t >= 0 && t < PLATE_JOLT.seconds ? Math.exp(-PLATE_JOLT.die * t) * Math.abs(Math.cos(PLATE_JOLT.beat * t)) : 0
  return { up: PLATE_JOLT.up * live, along: PLATE_JOLT.out * live * (left ? 1 : -1) }
}
// THE OLD STREET PLATE'S OWN HOP (the old table's law, read in src/table/real/models/street/index.ts, the road signs' pose): the seconds since
// the blow stand as the first value of each of the slingshot's own shapes in the draw list; the plate stands `up` pixels over its rest at the
// blow and settles by the same decay and beat. Only the Street's slingshots have it; with no such shape in the list, nothing.
const OLD_HOP = { up: 2.4, die: 16, beat: 44, seconds: 0.5 }
const hopOf = (out: DrawList, id: string): number => {
  if (!BLOW_LIT_ON_ITS_FRAME || !id.startsWith('street.sling.')) return 0
  let t = Infinity
  for (const s of out) if (s.id.startsWith(`sling.${id}.`) && typeof s.v?.[0] === 'number') t = Math.min(t, s.v[0])
  return t >= 0 && t < OLD_HOP.seconds ? OLD_HOP.up * Math.exp(-OLD_HOP.die * t) * Math.abs(Math.cos(OLD_HOP.beat * t)) : 0
}
function plateLight(out: DrawList, level: number): void {
  light(out, 'plate', PLATE.x, PLATE.y, top(out, 'drain.plate', px(floorZ(2)) + 24) + px(LIGHT.plate.lift), LIGHT.plate.power * level, STREET_SODIUM, LIGHT.plate.reach)
}
function doorLight(out: DrawList, l: Lamp1, down = 0, far = 0): void {
  const d = LIGHT.door, to = (a: number, b: number): number => a + (b - a) * down
  light(out, 'door', DOOR.x, DOOR.y, px(floorZ(0) + to(d.lift, d.low)), d.power * l.level, l.colour, to(d.reach, d.short))
  light(out, 'door.far', DOOR.x, DOOR.y + d.out, px(floorZ(0) + d.high), d.farPower * far, l.colour, d.far)
  // The same light carried on down the table, pool after pool toward him, each weaker than the last (the hold is too black).
  d.down.forEach(([y, share], i) => light(out, `door.far.${i + 2}`, DOOR.x, DOOR.y + y, px(floorZ(tierAt(DOOR.y + y)) + d.high), d.farPower * share * far, l.colour, d.far))
}
function goldLight(out: DrawList, level: number, down = 0): void {
  const g = LIGHT.gold, to = (a: number, b: number): number => a + (b - a) * down
  light(out, 'gold', HQ.box[0] + HQ.box[2] / 2, HQ.box[1] + HQ.box[3] + to(g.out, g.near), px(floorZ(0) + to(g.lift, g.low)), g.power * level, CORPORATE_GOLD, to(g.reach, g.short))
}
// The bay's own red: ONE light, inside the bay, low behind the door's foot. It comes out of the mouth onto the floor and onto him and
// shows under the leaf while it is off the sill; it stands behind the house's face and so does not repaint the house.
function houseLight(out: DrawList, level: number): void {
  const h = LIGHT.house, x = (BAY ? BAY.c[0] : HOUSE.box[0] + HOUSE.box[2] / 2) + h.right
  const reach = NEIGHBOUR === undefined ? h.reach : Math.min(h.reach, x - NEIGHBOUR - h.aside)
  if (!(reach > 0)) return
  light(out, 'house', x, HOUSE.box[1] + HOUSE.box[3] - h.in, px(floorZ(2) + h.low), h.power * level, STREET_RED, reach)
}
/** WHERE EACH FLOOR OF HQ'S TOWER HAS ITS WINDOWS, from the street up: the middle of the front glass, in balls across and down the page and in
 *  pixels up. The coins of a floor start here. */
export const floorPlaces = (): { x: number; y: number; z: number }[] => {
  const w = LIGHT.windows, high = (HQ.h - w.under - w.first) / w.floors
  return Array.from({ length: w.floors }, (_, i) => ({ x: HQ.box[0] + HQ.box[2] / 2, y: HQ.box[1] + HQ.box[3], z: px(floorZ(0) + w.first + high * (i + 0.5)) }))
}
// STAND-IN: on a floor's own frame a light with no body is lit INSIDE that floor of the tower, behind its front glass, and
// with it a GLOW behind the glass of that floor's front and sides (a pane of light of this kit's own part, drawn only while the floor is lit: nothing
// of it exists at rest). Both spike on the floor's frame and again when the roof bursts. The old lights file is untouched.
function windowLights(out: DrawList, n: number): void {
  const w = LIGHT.windows, frames = floorFrames(), high = ((HQ.h - w.under - w.first) / w.floors) * BALL
  const colour = mix(CORPORATE_WINDOW, CORPORATE_GOLD, 0.75)
  floorPlaces().forEach((p, i) => {
    // The floor's own blow is the pay-out kit's white flash, two frames, and his alone (no floor flash of mine); the floor turns gold the
    // frame after it, `after` frames from the floor's name, and with no spike of its own.
    const t = frames[i]! + w.after
    if (n < t) return
    const level = 1 + w.roof * fall(n, f('windowsRoof'), w.burst)
    light(out, `window.${i + 1}`, p.x, p.y - w.behind, p.z, w.power * level, colour, w.reach)
    put(out, { id: `${PART}.pane.${i + 1}`, part: PART, kind: 'box', x: px(HQ.box[0]), y: px(HQ.box[1]), w: px(HQ.box[2]), h: px(HQ.box[3]), z0: p.z - high / 2, z1: p.z + high / 2 - w.slab, tone: 'light', v: [w.pane * level, colour[0], colour[1], colour[2]] })
  })
}
// His light climbing behind the panes: where it stands on a frame, by the floors' own frames.
/** THE HALL GROWING GOLD WITH EVERY CATCH (`goldFloodBySteps`, in a take with more than one catch at the door): three panes of this kit's
 *  own glow on HQ's ground floor, behind its glass. The one behind the DOOR's own glass rises by an equal step on every catch but the last
 *  two and is full from there; the one behind the LEFT side pane rises whole on the catch before the last, the one behind the RIGHT side
 *  pane on the last. A side pane's sheet is a tint more than a light: it multiplies what is behind it toward gold, so its bars and shine stay
 *  seen. The pool on the floor before the doors is laid only where its level is set over 0. */
function hallGlow(out: DrawList, n: number): void {
  const steps = floodSteps(), count = steps.length
  if (!GOLD_FLOOD_BY_STEPS || count < 2 || !(n >= steps[0]!)) return
  const h = LIGHT.hall, w = LIGHT.windows, own = Math.max(1, count - 2)
  const up = (i: number): number => ease((n - steps[i]!) / h.rise)
  const door = steps.slice(0, own).reduce((v, _t, i) => v + up(i) / own, 0)
  if (h.floor > 0) put(out, { id: `${PART}.pool.hall`, part: PART, kind: 'box', x: px(HQ.box[0] + HQ.box[2] / 2 - h.wide / 2), y: px(HQ.box[1] + HQ.box[3] + h.out - h.deep / 2), w: px(h.wide), h: px(h.deep), z0: px(floorZ(0)) + h.lift, z1: px(floorZ(0)) + h.lift + 1, tone: 'light', v: [h.floor * hallFloorAt(n, h.rise), h.colour[0], h.colour[1], h.colour[2]] })
  // Across the page: the house's left edge, the doorway's two edges a jamb out, the house's right edge.
  const x0 = px(HQ.box[0]), x3 = px(HQ.box[0] + HQ.box[2]), mid = px(HQ.box[0] + HQ.box[2] / 2), half = px(DOORS.w / 2) + h.jamb
  const sheet = (name: string, from: number, to: number, level: number, which: number): void => {
    if (!(level > 0.003)) return
    put(out, { id: `${PART}.pane.hall.${name}`, part: PART, kind: 'box', x: from, y: px(HQ.box[1]), w: to - from, h: px(HQ.box[3]), z0: px(floorZ(0)), z1: px(floorZ(0) + w.first) - w.slab, tone: 'light', v: [h.glow * level * (which === 1 ? 1 : h.side), h.pane[0], h.pane[1], h.pane[2], which, which === 1 ? 0 : level] })
  }
  sheet('door', mid - half, mid + half, door, 1)
  sheet('left', x0, mid - half, up(Math.max(0, count - 2)), 2)
  sheet('right', mid + half, x3, up(count - 1), 3)
}
/** How strong the catch's flash is on a frame, 0 to 1, and which share of the way from the first catch to the last it stands on. */
const catchFlashAt = (n: number): { level: number; step: number } => {
  const catches = [...(has('doorCatch') ? [at('doorCatch')] : []), ...many('doorCatch')]
  let level = 0, step = 0
  catches.forEach((t, k) => { const v = fall(n, t, LIGHT.flash.frames); if (v > level) { level = v; step = catches.length > 1 ? k / (catches.length - 1) : 0 } })
  return { level, step }
}
/** THE GOLD FLASH ON A CATCH (`goldFlashOnCatch`): a pool of gold on the floor before the doors, over the carpet, and the door glass going gold. */
function catchFlash(out: DrawList, n: number): void {
  if (!GOLD_FLASH_ON_CATCH) return
  const { level, step } = catchFlashAt(n)
  if (!(level > 0.003)) return
  const c = LIGHT.flash, w = LIGHT.windows, carpet = out.find((s) => s.id === 'flat.corporate.carpet')
  const z = Math.max(px(floorZ(0)), carpet ? carpet.z1 : 0) + c.lift
  put(out, { id: `${PART}.pool.flash`, part: PART, kind: 'box', x: px(HQ.box[0] + HQ.box[2] / 2 - c.wide / 2), y: px(HQ.box[1] + HQ.box[3] + c.out - c.deep / 2), w: px(c.wide), h: px(c.deep), z0: z, z1: z + 1, tone: 'light', v: [(c.floor[0]! + (c.floor[1]! - c.floor[0]!) * step) * level, c.colour[0], c.colour[1], c.colour[2]] })
  put(out, { id: `${PART}.pane.flash`, part: PART, kind: 'box', x: px(HQ.box[0]), y: px(HQ.box[1]), w: px(HQ.box[2]), h: px(HQ.box[3]), z0: px(floorZ(0)), z1: px(floorZ(0) + w.first) - w.slab, tone: 'light', v: [(c.glass[0]! + (c.glass[1]! - c.glass[0]!) * step) * level, CORPORATE_GOLD[0], CORPORATE_GOLD[1], CORPORATE_GOLD[2]] })
}
function coreLight(out: DrawList, n: number): void {
  const c = LIGHT.core, first = f('windowFirst'), roof = f('windowsRoof')
  if (!(c.level > 0) || !(n >= first) || !(n < roof + c.out) || !(roof > first)) return
  // HE IS DRAWN in the tower now: the light stands BEHIND him, round his own middle, wherever the cell or the take has him, and inside
  // the tower's back wall.
  const he = heAt(out, n), z = px(he.z + 0.5)
  const r = (c.wide * BALL) / 2, colour = mix(CORPORATE_GOLD, [1, 1, 1], c.white), back = Math.max(HQ.box[1] + c.wide / 2, he.y - c.behind)
  const level = c.level * (n < roof ? 1 : fall(n, roof, c.out))
  put(out, { id: `${PART}.core`, part: PART, kind: 'box', x: px(he.x) - r, y: px(back) - r, w: 2 * r, h: 2 * r, z0: z - r, z1: z + r, tone: 'light', v: [level, colour[0], colour[1], colour[2]] })
}
// A board's burst thrown onto the next board's near edge.
function spillLights(out: DrawList, n: number): void {
  if (n < f('lampsOut')) return
  const next: [string, number][] = [['burstStreet', 1], ['burstOffice', 0]]
  next.forEach(([name, tier], i) => {
    const level = name === 'burstStreet' ? (1 - STREET_LIT) * bankSwell(n, name) : bankSwell(n, name)
    light(out, `spill.${i + 1}`, 10, TIER_Y[tier + 1]! - LIGHT.spill.in, px(floorZ(tier) + LIGHT.spill.lift), LIGHT.spill.power * level, CORPORATE_WHITE, LIGHT.spill.reach)
  })
}
function flipperLight(out: DrawList, level: number, n = -Infinity): void {
  if (!FLIPPER) return
  // The right Street bat first and as it ever was; then, with `clickLitOnItsBat`, each other Street bat a click of the take is on, with the
  // share of the level that is its own clicks' (the light stands as far inside the bat from its pivot, on the bat's own side).
  const whole = flipperAt(n)
  for (const bat of [FLIPPER, ...table.flippers.filter((x) => x.id !== FLIPPER.id && CLICKS.some((c) => has(c) && batOf(c) === x.id))]) {
    const own = bat === FLIPPER, tag = own ? '' : `.${bat.side}`
    const share = whole > 0 ? flipperAt(n, bat.id) / whole : own ? 1 : 0
    // The flipper's own top going light at the click: a sheet of light lying on the flipper as the draw list has it on this frame (so it turns with
    // it), there only for the click's frames.
    let click = 0
    for (const c of CLICKS) {
      if (batOf(c) !== bat.id) continue
      const a = apart(c)
      click = Math.max(click, fall(n, a ? a.from : f(c) + lateOf(c), Math.min(a?.frames ?? Infinity, LIGHT.flipper.click)) * (c === 'click1' ? 1 : LIGHT.flipper.last))
    }
    // The top stays lit while the press is held and goes out as the flipper drops.
    click = Math.max(click, LIGHT.flipper.held * heldAt(n, bat.id))
    const body = out.find((s) => s.id === `flipper.${bat.id}`)
    const id = `${PART}.glow.flipper${tag}`, old = out.findIndex((s) => s.id === id)
    if (old >= 0) out.splice(old, 1)
    if (body && click > 0.003) {
      const c = LIGHT.flipper.colour
      out.push({ ...body, id, part: PART, z0: body.z0 + LIGHT.flipper.top, z1: body.z0 + LIGHT.flipper.top + 1, tone: 'light', v: [LIGHT.flipper.glow * click, c[0], c[1], c[2]] })
    }
    light(out, `flipper${tag}`, bat.pivot[0] + (bat.side === 'left' ? 0.9 : -0.9), bat.pivot[1] + 0.35, px(floorZ(2) + LIGHT.flipper.lift), LIGHT.flipper.power * level * share, LIGHT.flipper.colour, LIGHT.flipper.reach)
  }
}
// A blow left lit: a light where he was on the blow's own frame (the path's place, so it is on the thing he struck), dying over the frames after.
/** The numbered knocks of the lane in the take's order, each with the lane's lamp nearest him on its frame (none where no lamp is near). */
let knocked: { t: number; lamp: (typeof table.lamps)[number] }[] | null = null
const laneKnocks = (): { t: number; lamp: (typeof table.lamps)[number] }[] => {
  if (knocked) return knocked
  const lane = table.lamps.filter((l) => l.id.includes('.launch.lamp.'))
  knocked = []
  for (const t of many('laneKnock')) {
    const b = ballAt(t)
    let best = LIGHT.knock.near, lamp: (typeof table.lamps)[number] | undefined
    for (const l of lane) {
      const d = Math.hypot(l.c[0] - b.x, l.c[1] - b.y)
      // A lamp already out is not clipped again.
      if (d < best && !knocked.some((k) => k.lamp.id === l.id)) { best = d; lamp = l }
    }
    if (lamp) knocked.push({ t, lamp })
  }
  return knocked
}
/** THE LANE'S LAMPS HE CLIPS (`laneLampsKnockedOut`): the lamp lit on the knock's own frame, dying over `die` frames after it and dark from there. */
function laneKnockLights(out: DrawList, n: number): void {
  if (!LANE_LAMPS_KNOCKED_OUT) return
  for (const { t, lamp } of laneKnocks()) {
    if (!(n > t)) continue
    const left = 1 - ease((n - t) / LIGHT.knock.die)
    for (const s of out) if (s.id === lampId(lamp.id) && s.v && s.v.length > 0) s.v = [s.v[0]! * left, ...s.v.slice(1)]
  }
}
/** The right Corporate flipper, dead at rest, that wakes in the save. */
const SAVE_FLIPPER = table.flippers.find((x) => x.id === 'corporate.flipper.right')
/** How lit the right Corporate flipper is on a frame, 0 to 1 (`corporateFlipperWakes`): 0 before `flipperWake` and where the take has no such name. */
const saveFlipperAt = (n: number): number => {
  if (!CORPORATE_FLIPPER_WAKES || !has('flipperWake') || n < at('flipperWake')) return 0
  const s = LIGHT.save, wake = at('flipperWake')
  const v = clamp((n - wake + 1) / s.rise)
  return has('flipperDead') && n >= at('flipperDead') ? v * clamp(1 - (n - at('flipperDead') + 1) / s.drop) : v
}
/** THE RIGHT CORPORATE FLIPPER'S LAMP (`corporateFlipperWakes`): its own top going light, lying on the flipper as the draw list has it on this
 *  frame (so it swings and drops with it), and one light at it; on with the wake, out with the death. */
function saveFlipperLight(out: DrawList, n: number): void {
  if (!SAVE_FLIPPER) return
  const level = saveFlipperAt(n)
  if (!(level > 0.003)) return
  const k = LIGHT.save, c = k.colour
  const body = out.find((s) => s.id === `flipper.${SAVE_FLIPPER.id}`)
  // A strip along the crest of the flipper's own top, where the body lies on this frame and narrower than it: a lamp set in its back.
  if (body) put(out, { ...body, id: `${PART}.glow.flipper.save`, part: PART, x: body.x + (body.w * (1 - k.long)) / 2, y: body.y + (body.h * (1 - k.wide)) / 2, w: body.w * k.long, h: body.h * k.wide, z0: body.z0 + k.top, z1: body.z0 + k.top + 1, tone: 'light', v: [k.glow * level, c[0], c[1], c[2]] })
  light(out, 'flipper.save', SAVE_FLIPPER.pivot[0] - k.back, SAVE_FLIPPER.pivot[1] + k.side, px(floorZ(SAVE_FLIPPER.tier) + k.lift), k.power * level, c, k.reach)
}
/** The right globe lamp at HQ's doors. */
const KNOCKED_GLOBE = table.posts.find((x) => x.id === 'corporate.globe.right')
/** How far the knocked globe flares on a frame, 0 to 1 (`globeFlickers`): the beat the frame lies in, counted from `globeKnock`. */
const globeFlareAt = (n: number): number => {
  if (!GLOBE_FLICKERS || !has('globeKnock') || !(n >= at('globeKnock'))) return 0
  const g = LIGHT.globe, since = n - at('globeKnock'), beat = Math.floor(since / (g.on + g.off))
  return beat < g.beats.length && since - beat * (g.on + g.off) < g.on ? g.beats[beat]! : 0
}
/** A GLOBE LAMP GONE DARK: a dark core over the lamp's white core, where the post stands in the draw list on this frame.
 *  `globeDarkOnJarCorner`: the globe nearest him on `jarCorner`, from that frame until `jarPane`.
 *  `globeDarkBehindHim`: from `wingGone` until `goldStrike`, the left globe alone, while his middle is within `near` balls of its post. */
function globeDark(out: DrawList, n: number): void {
  const u = LIGHT.unlit, globes = table.posts.filter((q) => q.lamp)
  const dark = (globe: (typeof globes)[number] | undefined, name: string): void => {
    if (!globe) return
    const post = out.find((s) => s.id === `post.${globe.id}`)
    const x = post ? post.x + post.w / 2 : px(globe.c[0]), y = post ? post.y + post.h / 2 : px(globe.c[1]), floor = px(floorZ(globe.tier))
    put(out, { id: `${PART}.unlit.${name}`, part: PART, kind: 'box', x: x - u.round, y: y - u.round, w: 2 * u.round, h: 2 * u.round, z0: floor + u.mid - u.round, z1: floor + u.mid + u.round, tone: 'light', v: [u.grey] })
  }
  const nearest = (frame: number): { globe: (typeof globes)[number] | undefined; far: number } => {
    const he = ballAt(frame), far = (q: { c: [number, number] }): number => Math.hypot(he.x - q.c[0], he.y - q.c[1])
    const globe = [...globes].sort((p, q) => far(p) - far(q))[0]
    return { globe, far: globe ? far(globe) : Infinity }
  }
  if (GLOBE_DARK_ON_JAR_CORNER && has('jarCorner')) {
    const from = at('jarCorner'), till = Math.min(has('jarPane') ? at('jarPane') : Infinity, from + u.most)
    if (n >= from && n < till) dark(nearest(from).globe, 'globe')
  }
  if (GLOBE_DARK_BEHIND_HIM && has('wingGone') && has('goldStrike') && n >= at('wingGone') && n < at('goldStrike')) {
    // Judged on the whole frame, so that a globe is dark for whole frames and not from part of one.
    const left = globes.find((q) => q.id === LEFT_GLOBE), he = ballAt(Math.floor(n))
    if (left && Math.hypot(he.x - left.c[0], he.y - left.c[1]) <= u.near) dark(left, 'passed')
  }
}
/** THE GLOBE'S FLICKER (`globeFlickers`): a light at the globe and a cap of light on its crown, where the post stands in the draw list on this frame. */
function globeFlicker(out: DrawList, n: number): void {
  if (!KNOCKED_GLOBE) return
  const level = globeFlareAt(n)
  if (!(level > 0.003)) return
  const g = LIGHT.globe, c = CORPORATE_GLOBE, post = out.find((s) => s.id === `post.${KNOCKED_GLOBE.id}`)
  const x = post ? post.x + post.w / 2 : px(KNOCKED_GLOBE.c[0]), y = post ? post.y + post.h / 2 : px(KNOCKED_GLOBE.c[1]), floor = px(floorZ(KNOCKED_GLOBE.tier))
  put(out, { id: `${PART}.pool.globe`, part: PART, kind: 'box', x: x - px(g.cap) / 2, y: y - px(g.cap) / 2, w: px(g.cap), h: px(g.cap), z0: floor + g.high, z1: floor + g.high + 1, tone: 'light', v: [g.glow * level, c[0], c[1], c[2]] })
  light(out, 'globe.knock', x / BALL, y / BALL, floor + g.mid, g.power * level, c, g.reach)
}
function blowLights(out: DrawList, n: number): void {
  // Each name, and the numbered names after it where the take gives a blow more than once (`slingWire.2`).
  const blows: { name: string; t: number; dark?: boolean }[] = [...BLOWS_LIT, ...(FIRST_SLING_LIT ? ['sling1'] : [])].flatMap((name) => [...(has(name) ? [at(name)] : []), ...many(name)].map((t) => ({ name, t })))
  // The blows in the dark come after every other in the list, so the numbers of the others' shapes stay as they were.
  if (DARK_BLOWS_LIT) for (const name of DARK_BLOWS) for (const t of [...(has(name) ? [at(name)] : []), ...many(name)]) if (t > f('lampsOut') && t < burstFrom('burstStreet')) blows.push({ name, t, dark: true })
  blows.forEach(({ name, t, dark }, i) => {
    if (n < t || n >= t + LIGHT.blow.frames) return
    let b: { x: number; y: number; z: number; st?: string } = ballAt(t)
    // The path does not reach this blow yet: no place to light.
    if (b.st === 'end') return
    // A blow struck on a thing he is not at (Student Loans falls on the kick's frame): the light stands on the thing, not on him.
    const thing = table.targets.find((x) => x.id === BLOW_ON[name])
    if (thing) b = { x: thing.box[0] + thing.box[2] / 2 + 0.3 * thing.n[0], y: thing.box[1] + thing.box[3] / 2 + 0.3 * thing.n[1], z: floorZ(thing.tier) }
    const lit = 0.4 + 0.6 * fall(n, t, LIGHT.blow.frames)
    let sling: (typeof table.slings)[number] | undefined, best = LIGHT.blow.near
    // `bank`: the banks of the way after click1: a slingshot's plate where one is struck, the lip of the chute's mouth where he strikes that.
    if (name.startsWith('sling') || name === 'bank' || DARK_SLING.includes(name)) for (const s of table.slings) {
      const d = Math.hypot((s.a[0] + s.b[0] + s.c[0]) / 3 - b.x, (s.a[1] + s.b[1] + s.c[1]) / 3 - b.y)
      if (d < best) { best = d; sling = s }
    }
    if (sling) {
      const xs = [sling.a[0], sling.b[0], sling.c[0]].map(px), ys = [sling.a[1], sling.b[1], sling.c[1]].map(px)
      // The sheet lies on the plate where the parts kit has it on this frame: lifted and shoved with it while it jolts.
      const jolt = joltOf(out, sling.id)
      const x = Math.min(...xs) + jolt.along, y = Math.min(...ys), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - y, z = px(floorZ(sling.tier)) + LIGHT.blow.plate + jolt.up + hopOf(out, sling.id)
      const c = mix(STREET_SODIUM, [1, 1, 1], 0.5)
      // The plate's three corners round the shape's middle, the page's down being the object's own low side.
      // With `blowLitOnItsFrame` the corners are measured from the plate's rest place, so the sheet is shoved WITH the plate; before, they were
      // measured from the shoved place, which took the shove out again and left the sheet beside the plate while it jolts.
      const from = BLOW_LIT_ON_ITS_FRAME ? x - jolt.along : x
      const corners = [0, 1, 2].flatMap((k) => [xs[k]! - (from + w / 2), -(ys[k]! - (y + h / 2))])
      put(out, { id: `${PART}.glow.blow.${i + 1}`, part: PART, kind: 'box', x, y, w, h, z0: z, z1: z + 1, tone: 'light', v: [LIGHT.blow.sign * lit * (dark ? LIGHT.blow.dark.sign : 1), c[0], c[1], c[2], ...corners] })
    }
    light(out, `blow.${i + 1}`, b.x, b.y, px(b.z + LIGHT.blow.lift), LIGHT.blow.power * (0.4 + 0.6 * fall(n, t, LIGHT.blow.frames)) * (dark && sling ? LIGHT.blow.dark.power : 1), STREET_SODIUM, thing ? LIGHT.blow.on : LIGHT.blow.reach)
  })
}
// The chase's lamps: the lit step at the board's level, the others at rest. Call after the lamps have their board's level.
function chaseLamps(out: DrawList, step: number): void {
  if (step < 0) return
  CHASE_LAMPS.forEach((ids, i) => {
    for (const s of out) if (ids.includes(s.id) && s.v) s.v = [s.v[0]! * (i === step ? 1 : LIGHT.chase.rest), ...s.v.slice(1)]
  })
}

// THE RUN DOWN TO THE MOUTH: where its things stand, read from the old table's own layout.
const DOWN_INSERTS = table.inserts.filter((x) => x.tier === 0)
const DOWN_FLIPPERS = table.flippers.filter((x) => x.tier === 0)
const MOUTH = table.openings.find((x) => x.id === 'corporate.exit')
/** How lit a thing standing `y` balls down the page is in the run down: 0 before `windowsRoof` and until the run's front (ahead of him) reaches it. */
const downLit = (n: number, y: number): number => {
  const d = LIGHT.down
  if (!d.on || n < f('windowsRoof')) return 0
  return clamp((ballAt(n).y + d.ahead - y) / d.span) * clamp((n - f('windowsRoof') + 1) / d.rise)
}
function downLights(out: DrawList, n: number): void {
  const d = LIGHT.down
  if (!d.on || n < f('windowsRoof')) return
  for (const i of DOWN_INSERTS) {
    const s = out.find((x) => x.id === `insert.${i.id}`)
    if (s?.v && s.v.length > 0) s.v = [Math.max(s.v[0]!, d.insert * downLit(n, i.c[1])), ...s.v.slice(1)]
  }
  DOWN_FLIPPERS.forEach((fl, i) => {
    const body = out.find((s) => s.id === `flipper.${fl.id}`)
    if (!body) return
    const x = (body.x + body.w / 2) / BALL, y = (body.y + body.h / 2) / BALL, level = downLit(n, y)
    if (!(level > 0.003)) return
    put(out, { ...body, id: `${PART}.glow.down.${i + 1}`, part: PART, z0: body.z0 + LIGHT.flipper.top, z1: body.z0 + LIGHT.flipper.top + 1, tone: 'light', v: [d.flipper * level, d.colour[0], d.colour[1], d.colour[2]] })
    light(out, `down.${i + 1}`, x, y, px(floorZ(fl.tier) + d.lift), d.power * level, d.colour, d.reach)
  })
  if (MOUTH) {
    const x0 = Math.min(MOUTH.a[0], MOUTH.b[0]), x1 = Math.max(MOUTH.a[0], MOUTH.b[0]), y = MOUTH.a[1], level = downLit(n, y), z = px(floorZ(0))
    if (level > 0.003) {
      const strips: [number, number, number, number][] = [[x0 - d.rim, y - d.rim, x1 - x0 + 2 * d.rim, d.rim], [x0 - d.rim, y, d.rim, TIER_Y[1]! - y], [x1, y, d.rim, TIER_Y[1]! - y]]
      strips.forEach(([sx, sy, sw, sh], i) => put(out, { id: `${PART}.glow.down.mouth.${i + 1}`, part: PART, kind: 'box', x: px(sx), y: px(sy), w: px(sw), h: px(sh), z0: z + 2, z1: z + 3, tone: 'light', v: [d.sill * level, d.warm[0], d.warm[1], d.warm[2]] }))
    }
    light(out, 'down.mouth', (x0 + x1) / 2, y - d.in, z + px(0.6), d.mouth * level, d.warm, d.wide)
  }
}

// ───────────────────────────── THE CALLS ─────────────────────────────
/** How far his own light is up: 0 before `lampsOut`, 1 from `rise` frames on, down again over `rise` frames from `burstStreet`. */
const himAt = (n: number): number => (1 - STREET_LIT) * clamp((n - f('lampsOut') + 1) / LIGHT.him.rise) * (1 - clamp((n - f('burstStreet') + 1) / LIGHT.him.rise))
/** THE RAMP AHEAD OF HIM lit with the Street's rise: over the old table's rail as the draw list has it, out with the burst's fall from the throw. */
function rampLight(out: DrawList, n: number): void {
  const r = LIGHT.street.ramp, rails = out.filter((s) => s.id.startsWith(`rail.${r.rail}.`))
  if (n < f('lampsOut') || rails.length === 0) return
  const x0 = Math.min(...rails.map((s) => s.x)), x1 = Math.max(...rails.map((s) => s.x + s.w)), y0 = Math.min(...rails.map((s) => s.y)), y1 = Math.max(...rails.map((s) => s.y + s.h))
  const thrown = has('rampThrow') ? at('rampThrow') : Infinity
  const level = (n >= streetFrom() ? 1 : 0) * (n < thrown ? 1 : fall(n, thrown, LIGHT.burst.fall))
  light(out, 'ramp', (x0 + x1) / 2 / BALL, (y0 + y1) / 2 / BALL + r.near, px(floorZ(2) + r.lift), r.power * level, STREET_SODIUM, r.reach)
}
function himLight(out: DrawList, n: number): void {
  const h = LIGHT.him, b = heAt(out, n)
  light(out, 'him', b.x, b.y + h.near, px(b.z + 0.5 + h.lift), h.power * himAt(n), h.colour, HIM_LIGHT_SMALL ? h.small : h.reach)
}
/** THE LAST GUARD: no name the take has lost may leave a number that is not a number in a lamp of the old table or in a light of this kit. Such a
 *  lamp or light is out (level 0, its other numbers that are not numbers 0) and its id is listed in UNSOUND; where every number is a number
 *  nothing is touched. */
export const UNSOUND: string[] = []
const sound = (out: DrawList): void => {
  const ok = (k: number): boolean => Number.isFinite(k)
  for (const s of out) {
    if (s.part !== PART && !isLamp(s)) continue
    const placed = s.part !== PART || [s.x, s.y, s.w, s.h, s.z0, s.z1].every(ok)
    if (placed && (!s.v || s.v.every(ok))) continue
    if (!UNSOUND.includes(s.id)) UNSOUND.push(s.id)
    if (s.v) s.v = s.v.map((k, i) => (i === 0 || !ok(k) ? 0 : k))
    if (!placed) for (const key of ['x', 'y', 'w', 'h', 'z0', 'z1'] as const) if (!ok(s[key])) s[key] = 0
  }
}
/** THE WHOLE LIGHT OF THE FRAME. One line in a table cell, after the table has drawn. It is right whatever levels the cell drew the table with: the lamps, each board's general light and the room's own light are set here. */
export function all(out: DrawList, n: number): void {
  // IN THE PIPE THE LIGHT IS THURSDAY'S: from the cut into the pipe to the scene's end this call leaves the list as it was
  // handed, every pixel as with the call off (his white arrow and the page's own room light at the join).
  if (n >= f('pipeIn')) return
  const l = lightsAt(n)
  // Every lamp back to full, so the answer does not hang on what the cell handed the old table.
  for (const s of out) if (s.part === 'table-lights' && s.id.startsWith('lamp.') && s.v && s.v.length > 0) s.v = [1, ...s.v.slice(1)]
  const most = Math.max(...l.banks)
  const share = (most > 0 ? l.banks.map((b) => b / most) : NONE) as Triple
  const was = n < f('lampCorporate') + LIGHT.wake.each ? lampLevels(out) : null
  bank(out, l.dark > 0 ? share : l.banks, l.flash)
  if (l.dark > 0) fx.dark(out, { level: l.dark, keep: ANCHORS })
  if (was) wakeLamps(out, n, was, l.flash)
  general(out, l.banks, l.flash, l.houseRed * LIGHT.house.lamps * (most > 0 ? 1 : 0), l.room)
  chaseLamps(out, l.chase)
  cupLight(out, n, l.dark)
  tubeLight(out, n, l.dark)
  himLight(out, n)
  rampLight(out, n)
  flightLight(out, n)
  // The apron: in shade through the opening (never the brightest and largest thing there), dark in the dark.
  apronShade(out, apronAt(n, l.banks, l.dark))
  // The plate's light is not lit in the jackpot: the table's pool of lights is small and HQ's floors need it.
  if (l.windows <= 0) plateLight(out, l.plate * (l.chase < 0 ? 1 : l.chase === 2 ? 1.5 : 0.7))
  doorLight(out, l.doorLamp, hqGoldDownAt(n), doorFarAt(n))
  goldLight(out, l.hqGold, hqGoldDownAt(n))
  houseLight(out, l.houseRed)
  windowLights(out, n)
  hallGlow(out, n)
  catchFlash(out, n)
  coreLight(out, n)
  spillLights(out, n)
  // With the Street's lamps on the click's light must be stronger to be read.
  flipperLight(out, l.flipper * (1 + (LIGHT.flipper.lit - 1) * (1 - l.dark)), n)
  blowLights(out, n)
  downLights(out, n)
  laneKnockLights(out, n)
  saveFlipperLight(out, n)
  globeFlicker(out, n)
  globeDark(out, n)
  sound(out)
}

/** THE DARK TABLE at the start: every board out until its bank wakes, and the effects kit's dark for what burns. Nothing after `lampCorporate`. */
export function darkTable(out: DrawList, n: number): void {
  if (n >= f('lampCorporate') + LIGHT.wake.rise) return
  const w = wakeAt(n)
  fx.dark(out, { level: 1 - Math.max(...w.banks), keep: [...ANCHORS, ...out.filter((s) => s.id.startsWith('lamp.') || s.id.startsWith('insert.')).map((s) => s.id)] })
  cupLight(out, n, 1 - Math.max(...w.banks))
  apronShade(out, apronAt(n, w.banks, 1 - Math.max(...w.banks)))
  sound(out)
}
/** THE FOUR BANKS WAKING from the bottom up: the plate (`lampPlate`), the Street (`lampStreet`), the Office (`lampOffice`), Corporate with HQ's gold and the lamp over its door (`lampCorporate`). */
export function wake(out: DrawList, n: number): void {
  const w = wakeAt(n)
  const was = n < f('lampCorporate') + LIGHT.wake.each ? lampLevels(out) : null
  scale(out, w.banks, w.flash)
  if (was) wakeLamps(out, n, was, w.flash)
  if (n < f('lampsOut')) {
    plateLight(out, Math.min(plateAt(n), 1.6))
    if (n < f('doorStrike')) doorLight(out, doorLampAt(n))
    goldLight(out, hqGoldAt(n), hqGoldDownAt(n))
  }
  sound(out)
}
/** THE PLATE UNEMPLOYMENT OFFICE'S LIGHT: lit at `lampPlate`, out with the Street on `lampsOut`, back with the Street's burst. */
export function plate(out: DrawList, n: number): void { plateLight(out, plateAt(n)); sound(out) }
/** THE LAMP OVER HQ'S REVOLVING DOOR: lit with Corporate, red on `doorStrike`'s own frame, out at `lampsOut`, lit alone at `doorLit`, gold at `hqStrike`. */
export function doorLamp(out: DrawList, n: number): void { doorLight(out, doorLampAt(n), hqGoldDownAt(n), doorFarAt(n)); sound(out) }
/** HQ'S GOLD on its front: lit with Corporate (`lampCorporate`), out in the blackout, back with Corporate's burst, flooding from `hqStrike`. */
export function hqGold(out: DrawList, n: number): void { goldLight(out, hqGoldAt(n), hqGoldDownAt(n)); sound(out) }
/** THE OFFICE'S LAMPS FLICKERING IN THE STORM, from `stormStart` to `edge2`, and left low after it. */
export function storm(out: DrawList, n: number): void { scale(out, [1, stormAt(n), 1]); sound(out) }
/** THE FIREHOUSE FLASHING RED: held red while it holds him (`houseSlam` to `houseKick`), full on each thump (`houseThump.1`, `.2`) and on the kick. */
export function houseFlash(out: DrawList, n: number): void {
  const r = houseRedAt(n)
  if (r <= 0) return
  scale(out, ONE, NONE, r * LIGHT.house.lamps)
  houseLight(out, r)
  sound(out)
}
/** THE DRAIN'S LAMPS CHASING INWARD, from `loansBlow` to `click1`, on the take's slowed clock. */
export function drainChase(out: DrawList, n: number): void {
  const step = chaseAt(n)
  if (step < 0) return
  chaseLamps(out, step)
  plateLight(out, plateAt(n) * (step === 2 ? 1.5 : 0.7))
  sound(out)
}
/** EVERY LAMP SNAPPING OUT at `lampsOut` (12 frames after the third steel blow), the plate with them; each board stays out until its own burst. */
export function lampsOut(out: DrawList, n: number): void {
  const o = outAt(n)
  if (Math.min(...o) >= 1) return
  scale(out, o)
  if (Math.max(...o) <= 0) fx.dark(out, { level: 1, keep: ANCHORS })
  plateLight(out, plateAt(n))
  sound(out)
}
/** THE BANKS BURSTING ON under the flight, board by board: the Street (`burstStreet`), the Office (`burstOffice`), Corporate (`burstCorporate`). */
export function bursts(out: DrawList, n: number): void {
  const b = burstAt(n)
  if (Math.max(...b) > 0) scale(out, ONE, b)
  spillLights(out, n)
  sound(out)
}
/** HQ'S WINDOWS LIGHTING FLOOR BY FLOOR, from the street (`windowFirst`) to the roof (`windowsRoof`). A stand-in: a light inside each floor of the tower. */
export function hqWindows(out: DrawList, n: number): void { windowLights(out, n); coreLight(out, n); sound(out) }
/** EVERY LAMP STROBING IN THE JACKPOT, from `windowFirst` (or `goldStrike`, see `jackpotOnGoldStrike`): three rounds a second, board after board. */
export function jackpot(out: DrawList, n: number): void {
  const j = jackpotAt(n)
  if (j.on) scale(out, j.banks, j.flash)
  sound(out)
}
/** THE RIGHT STREET FLIPPER LIT AT A CLICK (`click1`, `click2`, `click3`): found in the dark before the click, bright on it. */
export function flipperLit(out: DrawList, n: number): void { flipperLight(out, flipperAt(n), n); sound(out) }

/** THE BLOWS LEFT LIT BEHIND HIM: the hazard slingshot (`slingHazard`) and Student Loans (`loansBlow`) stay lit 12 frames after he has gone. */
export function blowsLit(out: DrawList, n: number): void { blowLights(out, n); sound(out) }

/** Every call by its name, for a cell or a sheet that asks by name. */
export const CALLS = { all, darkTable, wake, plate, doorLamp, hqGold, storm, houseFlash, drainChase, lampsOut, bursts, hqWindows, jackpot, flipperLit, blowsLit } as const
export type CallName = keyof typeof CALLS

// ───────────────────────────── the maker of the lights with no body ─────────────────────────────
// A shape of the part `pinball-lights` is a true light of the frame and nothing else: nothing is built that could be seen at rest.
const isPane = (s: Shape): boolean => s.id.startsWith(`${PART}.pane.`)
const isHall = (s: Shape): boolean => s.id.startsWith(`${PART}.pane.hall.`)
const isGlow = (s: Shape): boolean => s.id.startsWith(`${PART}.glow.`)
const isCore = (s: Shape): boolean => s.id === `${PART}.core`
const isPool = (s: Shape): boolean => s.id.startsWith(`${PART}.pool.`)
const isUnlit = (s: Shape): boolean => s.id.startsWith(`${PART}.unlit.`)
// A lamp's core gone dark: a plain dark ball as round as the shape, built round the shape's middle with z = 0 at its foot. It is a body and not a
// light: it hides what is inside it and is hidden by what stands before it. Made only while its shape is on the list, which is never at rest.
function unlit(s: Shape): THREE.Object3D {
  const r = (s.z1 - s.z0) / 2, k = s.v?.[0] ?? 0
  const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 14).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k) }))
  ball.position.set(0, 0, r)
  const o = new THREE.Group()
  o.add(ball)
  o.userData.body = ball.material
  return o
}
// A pool of light lying on a floor: a flat round sheet as wide and as deep as the shape, full at its middle and nothing at its rim. Light is
// added to what lies under it; what stands on the floor stays in front of it.
function pool(s: Shape): THREE.Object3D {
  const glow = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, vertexColors: true })
  // Rings from the middle out, so that the fall is smooth and not one straight slope from middle to rim.
  const rings = new THREE.RingGeometry(0, 0.5, 48, 10)
  const at = rings.getAttribute('position'), shade = new Float32Array(at.count * 3)
  for (let i = 0; i < at.count; i++) {
    const v = (1 - clamp(Math.hypot(at.getX(i), at.getY(i)) / 0.5)) ** LIGHT.hall.soft
    shade[3 * i] = v; shade[3 * i + 1] = v; shade[3 * i + 2] = v
  }
  rings.setAttribute('color', new THREE.BufferAttribute(shade, 3))
  rings.scale(s.w, s.h, 1)
  const o = new THREE.Mesh(rings, glow)
  o.userData.glow = glow
  return o
}
// His light inside the tower: two rings of light, empty in the middle, full just outside his glass and nothing at the rim, one facing the tower's
// front and one across it behind that, so it reads from the front and from the side. Built round the shape's middle with z = 0 at its foot.
function core(s: Shape): THREE.Object3D {
  const r = (s.z1 - s.z0) / 2, c = LIGHT.core, hole = Math.min(r * 0.9, c.hole * BALL)
  const glow = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, vertexColors: true })
  const o = new THREE.Group()
  const sheet = (y: number, turn: number): void => {
    const g = new THREE.RingGeometry(hole, r, 40, 8)
    const at = g.getAttribute('position'), shade = new Float32Array(at.count * 3)
    for (let i = 0; i < at.count; i++) {
      const u = clamp((Math.hypot(at.getX(i), at.getY(i)) - hole) / (r - hole))
      const v = u < c.rim ? u / c.rim : (1 - (u - c.rim) / (1 - c.rim)) ** 2
      shade[3 * i] = v; shade[3 * i + 1] = v; shade[3 * i + 2] = v
    }
    g.setAttribute('color', new THREE.BufferAttribute(shade, 3))
    const m = new THREE.Mesh(g, glow)
    m.rotation.set(Math.PI / 2, turn, 0)
    m.position.set(0, y, r)
    o.add(m)
  }
  sheet(0, 0)
  sheet(r / 2, Math.PI / 2)
  o.userData.glow = glow
  return o
}
// The glow of a lit floor: three upright sheets of light just inside the tower's front and side glass, built round the shape's middle with z = 0 at
// its foot. Light is added to what is behind; the glass and its bars stay in front of it.
function pane(s: Shape): THREE.Object3D {
  const w = LIGHT.windows, high = s.z1 - s.z0
  // The hall's pane has its own fall from head to foot: nothing at the floor, where he and the carpet stand before the door glass.
  const [foot, head, curve] = isHall(s) ? LIGHT.hall.shade : [w.foot, w.head, 1.4]
  // Which sheets a hall pane has: 1 the front alone and from edge to edge (the door's), 2 the front and the left side (the left side pane's),
  // 3 the front and the right side. A floor of the tower has all three, the front set in from both sides.
  const which = isHall(s) ? (s.v?.[4] ?? 0) : 0
  const inL = which === 1 || which === 3 ? 0 : w.side, inR = which === 1 || which === 2 ? 0 : w.side
  const glow = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, vertexColors: true })
  const o = new THREE.Group()
  const sheet = (wide: number, x: number, y: number, turn: number): void => {
    // Darker at the foot, brighter at the top: by light only.
    const g = new THREE.PlaneGeometry(wide, high, 1, 6)
    const at = g.getAttribute('position'), shade = new Float32Array(at.count * 3)
    for (let i = 0; i < at.count; i++) {
      // The lowest row's height comes out a hair UNDER nought by rounding, and a fraction's power of that is no number: it drew as a black bar
      // along the foot of every lit floor. Held at nought to one.
      const up = clamp(at.getY(i) / high + 0.5), v = foot + (head - foot) * up ** curve
      shade[3 * i] = v; shade[3 * i + 1] = v; shade[3 * i + 2] = v
    }
    g.setAttribute('color', new THREE.BufferAttribute(shade, 3))
    const m = new THREE.Mesh(g, glow)
    m.rotation.set(Math.PI / 2, turn, 0)
    m.position.set(x, y, high / 2)
    o.add(m)
  }
  // The front of the house is toward the player: down the page, which is the low side of the object's own y.
  sheet(s.w - inL - inR, (inL - inR) / 2, -(s.h / 2 - w.front), 0)
  if (which === 0 || which === 2) sheet(s.h - 2 * w.front, -(s.w / 2 - w.side), 0, Math.PI / 2)
  if (which === 0 || which === 3) sheet(s.h - 2 * w.front, s.w / 2 - w.side, 0, Math.PI / 2)
  if (which === 2 || which === 3) {
    // A side pane's tint: one sheet a pixel behind the front's light and one a pixel inside the side's, each multiplying what is behind it by
    // the material's colour (white until the pose sets it: nothing changed).
    const tint = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })
    const veil = (wide: number, x: number, y: number, turn: number): void => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(wide, high), tint)
      m.rotation.set(Math.PI / 2, turn, 0)
      m.position.set(x, y, high / 2)
      o.add(m)
    }
    veil(s.w - inL - inR, (inL - inR) / 2, -(s.h / 2 - w.front - 1), 0)
    veil(s.h - 2 * w.front, which === 2 ? -(s.w / 2 - w.side - 1) : s.w / 2 - w.side - 1, 0, Math.PI / 2)
    o.userData.tint = tint
  }
  o.userData.glow = glow
  return o
}
// A sheet of light lying flat on a thing's top, round-ended as the thing is.
function glowSheet(s: Shape): THREE.Object3D {
  const glow = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  const v = s.v ?? []
  if (v.length >= 10) {
    // Three corners given: a three-cornered sheet (a slingshot's plate).
    const tri = new THREE.Shape([new THREE.Vector2(v[4]!, v[5]!), new THREE.Vector2(v[6]!, v[7]!), new THREE.Vector2(v[8]!, v[9]!)])
    const t = new THREE.Mesh(new THREE.ShapeGeometry(tri), glow)
    t.userData.glow = glow
    return t
  }
  const h = s.h * LIGHT.flipper.inset, r = h / 2, half = Math.max(0, s.w / 2 - r)
  const edge = new THREE.Shape()
  edge.absarc(half, 0, r, -Math.PI / 2, Math.PI / 2, false)
  edge.absarc(-half, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false)
  const o = new THREE.Mesh(new THREE.ShapeGeometry(edge, 10), glow)
  o.userData.glow = glow
  return o
}
export const parts: Record<string, PartMaker> = {
  [PART]: {
    key: (s) => (isUnlit(s) ? `unlit|${s.z1 - s.z0}|${s.v?.[0] ?? 0}` : isCore(s) ? `core|${s.w}|${s.h}|${s.z1 - s.z0}` : isPool(s) ? `pool|${s.w}|${s.h}` : isPane(s) ? `pane|${s.w}|${s.h}|${s.z1 - s.z0}${isHall(s) ? `|hall|${s.v?.[4] ?? 0}` : ''}` : isGlow(s) ? `glow|${s.w}|${s.h}|${(s.v ?? []).slice(4).join(',')}` : 'light'),
    make: (s) => (isUnlit(s) ? unlit(s) : isCore(s) ? core(s) : isPool(s) ? pool(s) : isPane(s) ? pane(s) : isGlow(s) ? glowSheet(s) : new THREE.Object3D()),
    pose: (o, s, ctx) => {
      const v = s.v
      if (isUnlit(s)) return
      if (isPane(s) || isGlow(s) || isCore(s) || isPool(s)) {
        const m = o.userData.glow as THREE.MeshBasicMaterial | undefined
        if (m && v && v.length >= 4) m.color.setRGB(v[1]! * v[0]!, v[2]! * v[0]!, v[3]! * v[0]!)
        const t = o.userData.tint as THREE.MeshBasicMaterial | undefined
        if (t && v) { const k = clamp(v[5] ?? 0), to = LIGHT.hall.tint; t.color.setRGB(1 + (to[0] - 1) * k, 1 + (to[1] - 1) * k, 1 + (to[2] - 1) * k) }
        return
      }
      if (!v || v.length < 5 || !(v[0]! > 0)) return
      ctx.light({ x: s.x, y: s.y, z: s.z0, colour: [v[1]!, v[2]!, v[3]!], power: v[0]!, reach: v[4]!, shadow: false })
    },
    drop: (o) => {
      o.traverse((c) => { if (c instanceof THREE.Mesh) c.geometry.dispose() })
      ;(o.userData.glow as THREE.Material | undefined)?.dispose()
      ;(o.userData.body as THREE.Material | undefined)?.dispose()
      ;(o.userData.tint as THREE.Material | undefined)?.dispose()
    }
  }
}
