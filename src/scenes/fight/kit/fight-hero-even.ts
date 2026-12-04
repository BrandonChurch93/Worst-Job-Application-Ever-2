// THE HERO UNDER THE SECOND CLOCK (the cut of 53 bars), from 21.1 on. Kept by the fight helper. BLOCKING of bars 29 to 32; bars 33 and 34 follow.
// One function of the frame for the thin cells of the new sequences: `heroEvenAt` (his pose and place), `drawHeroEven` (the same handed to his
// body) and `spotHeroEven` (where he is, for the lens, the beams and the machine's aim). Frames are scene frames of the cut of 53 bars; places
// are written as bar and beat of that cut and asked of its clock (../clock/plan53). Nothing is kept from frame to frame.
//
// BARS 21 TO 28 (the lines and the power-up) are the 55-bar cut's bars 17 to 24, carried whole up to his leap of 28.4+: a frame there is asked
// of the old keys (./fight-hero-keys.ts) on the same place of the music, and nothing of them is changed.
// THE STIRS of bars 24 to 26 are a trial behind a switch (below): off, nothing of the carried bars is touched.
// BARS 29 AND 30 are new keys, laid with the same tools (./fight-moves.ts) on the second clock: the flying uppercut under the leaned chin on
// 29.1, the hang through beats 2 and 3, three fists on the leaned helm on 29.3+, 29.4 and 29.4+, the leg drawn back over the bar line, the kick
// into the eye on 30.2+, the drop to his feet on 30.3. The thirteen frames of his leap after 28.4+ are new too, since the chin he flies at
// stands further off than the carried bars had it.
// BARS 31 AND 32 are new keys too: he runs up the page through the falling rockets, swerves past one hole and leaps the next as it opens, comes
// down on the fallen top of pillar 1 on 31.3 and turns; on 31.4 he crosses his forearms and springs back off it, the thirteenth rocket bursts on
// them on 31.4+ and he is gone backward through pillar 0 on 32.1; he lies in the dust, is on a knee on 32.2 and standing on 32.2+; on 32.3 he
// crouches, on 32.4 he darts low at the machine, its sole meets his back in the air on 32.4+ and on the next frame he is flat under it, his
// hands against the sole, pinned to the bar line of 33.
//
// WHO AIMS AT WHOM, as ever: whoever strikes aims at the other; the struck one reads nobody. In bars 29 and 30 every blow is his and his place
// is found from a point of the machine (`evenHull`, below): the machine's own function where its owner's kit file is in the tree, and where it
// is not, a STAND-IN set to the figures its owner measured on its own body. The rocket of 31.4+ is aimed at a fixed place of the room, and his
// forearms are on that place on that frame (`EVEN_TAKEN`). THE SLAM of 32.4+ is the one blow he takes whose places are read from the striker:
// where the sole meets him and where he lies under it come from the foot (`evenSole`, below, found the same way as the hull).
import type { StandPose } from '../../../cursor/stand/rig'
import type { DrawList } from '../../../stage/types'
import type { At } from '../contract'
import { at, today } from '../clock/plan53'
import { drawHero } from './fight-hero-draw'
import { WAKE, heroAt, type Contact, type HeroState } from './fight-hero-keys'
import { BODY, machineHull, machineStand } from './fight-machine'
import { LENGTH, MOVES, SCALE, lay, limbOf, points, sample, type Ease, type Hull, type Key, type Laid, type Limb, type V3, type When } from './fight-moves'

const fo = (w: When): number => (typeof w === 'string' ? at(w) : at(w[0]) + w[1])
const unit = (v: number): number => Math.min(1, Math.max(0, v))

// ---- THE STAND-IN MACHINE of bars 29 and 30 (the machine's owner's function replaces it; the figures are that owner's, MEASURED on its body) ----
// Up to his leap of 28.4+ it is where the carried bars have it. From the leap on it is LEANED BACK, nose up, feet planted (its chin at (734,538),
// 179 up, on the bar line). The uppercut drives it one foothold, 40 pixels in eight frames, still leaned. It does not right itself: it reels through
// beats 2 and 3, creeping forward under 2.5 pixels a frame, and each of the three fists knocks the leaned body back again (30, 24 and 17 pixels, most
// of it on the frame after contact) with no foothold moved. Over 30.1 to 30.2 it comes down level with a side step of 32 pixels down the page, to
// y 567. The kick of 30.2+ drives it 120 pixels, level, to (860,567), dead on the tenth frame.
const LEAP = at('28.4+') // the last frame the carried bars answer for him: from the next one his leap is aimed at the leaned chin
const STOOD = { x: 700, y: 535 } as const // the middle of its feet's stand as it comes over the bar line
const DRIVEN = [20.9, 10.7, 5.1, 1.8, 0.9, 0.4, 0.15, 0.05] as const // the foothold of 29.1, pixels on each frame after contact (40 in all)
const FISTS = [['29.3+', 30], ['29.4', 24], ['29.4+', 17]] as const // each fist and how far it knocks the leaned body back
const KNOCK = [0.7, 0.22, 0.08] as const // the share of a knock on each of the three frames after contact
const SIDE = 32 // the side step down the page as it comes level
const KICKED = [32.5, 26.0, 20.3, 15.4, 11.3, 7.8, 4.2, 2.0, 0.5] as const // the skid of 30.2+, pixels on each frame after contact (120 in all)
// The lean, by a point's height: how far back, down the page and up a point of the hull stands when the body is leaned as on the bar line.
const leaned = (up: number): V3 => [159 + ((up - 150) * 37) / 80, 3 + ((up - 150) * 2) / 80, 29 + ((up - 150) * 5) / 80]
const taken = (steps: readonly number[], frames: number): number => steps.reduce((sum, v, i) => sum + v * unit(frames - i), 0)
// The reel: pixels the leaned body stands back from where the foothold left it (forward is less).
function reel(frame: number): number {
  let from = at('29.1') + DRIVEN.length, x = 0
  for (const [name, back] of FISTS) {
    const c = at(name)
    if (frame <= c) return x - back * unit((frame - from) / (c - from))
    x += -back + back * taken(KNOCK, frame - c)
    if (frame < c + KNOCK.length) return x
    from = c + KNOCK.length
  }
  return x
}
// The carried frame on the same place of the music (the bars both cuts play), or the frame of the bar line for a frame after it.
const carried = (frame: number): number => (today(Math.min(frame, at('29.1'))) ?? today(at('29.1'))!).frame
// How far it has come down level: 0 leaned, 1 level, eased over 30.1 to 30.2.
const levelled = (frame: number): number => { const t = unit((frame - at('30.1')) / (at('30.2') - at('30.1'))); return t * t * (3 - 2 * t) }
/** STAND-IN: the middle of its feet on the page at a frame of bars 21 to 30. It faces page-left. */
export function evenStand(frame: number): { x: number; y: number } {
  if (frame <= LEAP) { const s = machineStand(carried(frame)); return { x: s.x, y: s.y } }
  return { x: STOOD.x + taken(DRIVEN, frame - at('29.1')) + taken(KICKED, frame - at('30.2+')), y: STOOD.y + SIDE * levelled(frame) }
}
/** STAND-IN: a point of its hull by its own measures (pixels ahead along the nose, to its left, up from the floor) on the page at a frame. */
export const evenStandIn: Hull = (frame, fwd, left, up) => {
  if (frame <= LEAP) return machineHull(carried(frame), fwd, left, up)
  const s = evenStand(frame), lean = 1 - levelled(frame), by = leaned(up)
  return [s.x - fwd + lean * (by[0] + reel(frame)), s.y + left + lean * by[1], up + lean * by[2]]
}
// THE MACHINE'S OWN FUNCTION for these bars is its owner's kit file, found by its place as his body is found below: where that file is in the tree
// (a join), every point he aims at is asked of it, with the second clock handed in; where it is not (this line alone), the stand-in answers.
interface Clock { at(name: string): number; today(frame: number): { frame: number } | null }
interface MachineKit { evenHull?: (clock: Clock, frame: number, fwd: number, left: number, up: number) => V3; evenSole?: (clock: Clock, frame: number) => V3 | null }
const MACHINE_KIT = Object.values(import.meta.glob<MachineKit>('./machine-even.ts', { eager: true }))[0] ?? {}
/** Whether the points he aims at come from the machine's own kit (true) or from the stand-in of this file (false). */
export const EVEN_OWN_HULL: boolean = typeof MACHINE_KIT.evenHull === 'function'
/** A point of the machine's hull by its own measures (pixels ahead along the nose, to its left, up from the floor) on the page at a frame. */
export const evenHull: Hull = (frame, fwd, left, up) => {
  if (frame <= LEAP || !MACHINE_KIT.evenHull) return evenStandIn(frame, fwd, left, up)
  return MACHINE_KIT.evenHull({ at, today }, frame, fwd, left, up)
}
const on = (when: When, b: readonly [number, number, number]): V3 => evenHull(fo(when), b[0], b[1], b[2])

// ---- THE MACHINE'S FOOT of bar 32 (the same way: its own function where its kit file is in the tree, a stand-in set to its measures where not) ----
// The middle of the sole of its right forefoot: it waits up over the floor, comes down in one frame onto his back in the air on 32.4+, and on the
// frame after it is down on his hands, 16 pixels left and 21 down the page of where it met him, 36 up. It rests there to the bar line of 33.
const SOLE = { waits: [478.9, 516.1, 117.8], meets: [470.1, 527.4, 89], lands: [454, 548, 36] } as const
/** STAND-IN: the middle of the sole of its right forefoot on the page (x, y, pixels over the floor) at a frame of bar 32. */
export function evenSoleStandIn(frame: number): V3 {
  const c = at('32.4+'), a = frame <= c ? SOLE.waits : SOLE.meets, b = frame <= c ? SOLE.meets : SOLE.lands, t = unit(frame <= c ? frame - (c - 1) : frame - c)
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}
/** Whether the sole's places come from the machine's own kit (true) or from the stand-in of this file (false). */
export const EVEN_OWN_SOLE: boolean = typeof MACHINE_KIT.evenSole === 'function'
/** The middle of the sole of the machine's right forefoot on the page (x, y, pixels over the floor) at a frame of bar 32. */
export const evenSole = (frame: number): V3 => MACHINE_KIT.evenSole?.({ at, today }, frame) ?? evenSoleStandIn(frame)

// ---- HIS POSES that the kit's moves do not have (each inside his length, 0.88 to 1.08, at his one size) ----
// The legs of a blow thrown in the air: they trail.
const HANG: Partial<StandPose> = { feet: [[-20, 10], [4, 2]], pitch: [0.7, 0.3] }

const contacts: Contact[] = []
const hit = (name: string, kind: Contact['kind'], p: V3): void => { contacts.push({ at: name, frame: at(name), kind, x: p[0], y: p[1], z: p[2] }) }
// Which limb lands on which place: for the print of the seven frames about a contact.
const blows: { at: string; limb: Limb; point: readonly [number, number, number] }[] = []
// The blows HE TAKES and what he breaks with his body: the place on the page, the height, and what it is.
const struck: { at: string; frame: number; by: 'rocket' | 'pillar' | 'sole'; x: number; y: number; z: number }[] = []
const took = (name: string, by: 'rocket' | 'pillar' | 'sole', p: readonly number[]): void => { struck.push({ at: name, frame: at(name), by, x: p[0]!, y: p[1]!, z: p[2]! }) }

function bars29and30(k: Laid): readonly [number, number] {
  // AS CARRIED up to 28.4+: the crouch of 28.3, held. From the next frame he is gone from it, low, left to right, at the leaned chin.
  const wake = points(heroAt(carried(LEAP))!.pose).feet
  k.put('28.3', 'crouch', wake[0], wake[1], 0, 1, 'smooth')
  k.hold('28.4+')
  // 29.1 the flying uppercut lands under the leaned chin.
  const chin = on('29.1', BODY.chin), u = k.feetFor('upper', 1, 'top', chin)
  // One line, gathering speed over seven frames and then even to the fist: no frame of the leap is slower than the one before it by half.
  const way = (t: number, high: number): [number, number, number] => [wake[0] + (u[0] - wake[0]) * t, wake[1] + (u[1] - wake[1]) * t, u[2] * high]
  k.put(['28.4+', 7], 'upWind', ...way(0.344, 0.3), 1, 'in', { lean: -0.9 })
  k.put(['29.1', -2], 'upWind', ...way(0.836, 0.8), 1, 'line', { lean: -0.9 })
  k.strike('29.1', 'upper', u[0], u[1], u[2], 1, 3)
  hit('29.1', 'punch', chin)
  blows.push({ at: '29.1', limb: 'top', point: BODY.chin })
  // 29.1+ the hull has been driven a foothold, still leaned; he rises before the helm with the fist still high, on its near side: his fist
  // never passes the chin it struck.
  k.put('29.1+', 'upper', u[0] - 24, u[1], u[2] + 56, 1, 'out')
  // Beats 2 and 3: he hangs before the leaned helm, the right fist drawn back in full view.
  const first = k.feetFor('airR', 1, 'fist', on('29.3+', BODY.face))
  k.put('29.2', 'windR', first[0] - 16, first[1], first[2], 1, 'out', HANG)
  k.hold(['29.3+', -6])
  // 29.3+, 29.4, 29.4+: right, left, right on the leaned helm beside the eye, in the air; the body reels forward between them and he keeps his place.
  let last = first
  for (const [name, wind, blow] of [['29.3+', 'windR', 'airR'], ['29.4', 'windL', 'airL'], ['29.4+', 'windR', 'airR']] as const) {
    const face = on(name, BODY.face), f = k.feetFor(blow, 1, 'fist', face)
    k.put([name, -6], wind, f[0] - 14, f[1], f[2], 1, 'smooth', HANG)
    k.strike(name, blow, f[0], f[1], f[2], 1, 2)
    hit(name, 'punch', face)
    blows.push({ at: name, limb: 'fist', point: BODY.face })
    last = f
  }
  // Over the bar line he falls back a little, on guard in the air, and draws his right leg back while the hull comes down level beside him.
  const eye = on('30.2+', BODY.eye), kk = k.feetFor('kick', 1, 'shoe', eye)
  k.put(['29.4+', 10], 'guard', last[0] - 26, last[1], last[2], 1, 'out', HANG)
  k.put('30.1+', 'kickWind', kk[0] - 54, kk[1], kk[2] - 8, 1, 'smooth')
  k.hold(['30.2+', -6])
  // 30.2+ his right shoe goes into the eye, level, on the line the side step left it on.
  k.strike('30.2+', 'kick', kk[0], kk[1], kk[2], 1, 3)
  hit('30.2+', 'kick', eye)
  blows.push({ at: '30.2+', limb: 'shoe', point: BODY.eye })
  // 30.3 he drops to the floor before it and lands on his feet; from 30.4+ he looks up after its rockets, his guard open.
  k.put('30.3', 'crouch', kk[0] - 30, kk[1], 0, 1, 'in')
  k.put(['30.3', 8], 'guard', kk[0] - 30, kk[1], 0, 1, 'out')
  k.hold('30.4+')
  k.put(['30.4+', 8], 'guard', kk[0] - 30, kk[1], 0, 1, 'smooth', { lean: -0.4 })
  k.hold('31.1')
  return [kk[0] - 30, kk[1]]
}

// ---- THE ROOM of bars 31 and 32, as the second clock's rows have it (page pixels) ----
const BURST: V3 = [483, 308, 60] // where the thirteenth rocket bursts on 31.4+: his crossed forearms are there on that frame
const TOP_HIGH = 12 // how high the upper face of the fallen top of pillar 1 lies, where he stands on it: RECKONED, not measured
const SPRING = 12 // how far he springs back off it before the rocket is on him
const PILLAR = { x: 185, y: 372, waist: 64 } as const // pillar 0, and how high he goes through it
const DUST = { x: 122, y: 384, slides: 14 } as const // where his middle comes down beyond it, and how far he slides on
// His crossed forearms held low before his chest, knees deep: on the fallen top, and with his shoes drawn up as he springs back off it.
const BRACED: Partial<StandPose> = { hip: [-3, 16], lean: -0.3, hands: [[18, 37, 2], [8, 34, 4]], stretch: 0.94, strain: 1 }
const SPRUNG: Partial<StandPose> = { ...BRACED, feet: [[-18, 9], [8, 7]], pitch: [0.5, 0.3] }
// Under the sole, on his back in his upright plane: both hands and one shoe against it, as in the pin of the 55-bar cut.
const press = (hand: number, shoe: number, mid: number, deep: number, shake = 1): Partial<StandPose> => ({ hands: [[mid - 7, hand, deep], [mid + 7, hand - 2, deep]], feet: [[24, shoe], [40, 4]], strain: 1, tremble: shake })
const PIN_LOW = 36 // the least height of his hands under the landed sole, pixels: the sole rests on them and cannot be lower than his body is thick

function bars31and32(k: Laid, stood: readonly [number, number]): void {
  // 31.1 THE RUN, up the page through the falling rockets: a stride every six frames. He is off before the one at (408,674) bursts behind him on
  // 31.1+, swerves to the right as (521,211) opens ahead of him twenty frames after the beat, and runs round it toward (593,228).
  const run: readonly (readonly [number, number, number])[] = [
    [6, stood[0] - 2, stood[1] - 34], [12, stood[0] - 6, stood[1] - 100], [18, stood[0] - 4, stood[1] - 168],
    [24, 512, 342], [30, 556, 292], [36, 606, 250], [42, 648, 216]
  ]
  run.forEach(([j, x, y], i) => k.put(['31.1', j], i % 2 ? 'runB' : 'runA', x, y, 0, 1, 'line'))
  // He leaps as (593,228) opens, forty-five frames after the beat: turned to the left, over it, and down onto the fallen top of pillar 1 on 31.3.
  // Where he stands on the top is found from the burst: his forearms are on it once he has sprung back.
  const g = k.feetFor('brace', 1, 'hands', BURST, SPRUNG), top: readonly [number, number] = [g[0] + SPRING, g[1]]
  k.put(['31.1', 45], 'tuck', 630, 224, 26, -1, 'line')
  k.put(['31.1', 51], 'tuck', 560, 262, 62, -1, 'line')
  k.put('31.3', 'crouch', top[0], top[1], TOP_HIGH, -1, 'line')
  // He turns to the machine and looks up.
  k.put(['31.3', 8], 'guard', top[0], top[1], TOP_HIGH, 1, 'smooth', { lean: -0.4 })
  k.hold(['31.4', -3])
  // 31.4 he sees the rocket coming, crosses his forearms and sinks behind them; then he springs back off the top, his shoes drawn up.
  k.put(['31.4', 5], 'brace', top[0], top[1], TOP_HIGH, 1, 'out', BRACED)
  k.hold(['31.4+', -5])
  // 31.4+ it bursts on his forearms. On the frame after he is gone backward, to the left, flat on his back in the air.
  k.put('31.4+', 'brace', g[0], g[1], g[2], 1, 'out', SPRUNG)
  took('31.4+', 'rocket', BURST)
  const flung = (when: When, mid: V3, lean: number, e: Ease): void => { const f = k.feetFor('rag', 1, 'middle', mid, { lean }); k.put(when, 'rag', f[0], f[1], f[2], 1, e, { lean }) }
  // 32.1 he goes through pillar 0 at its waist, back first, and drops in the dust beyond it.
  flung('32.1', [PILLAR.x, PILLAR.y, PILLAR.waist], 1.1, 'line')
  took('32.1', 'pillar', [PILLAR.x, PILLAR.y, PILLAR.waist])
  const lies = k.feetFor('onBack', 1, 'middle', [DUST.x, DUST.y, 0])
  k.put(['32.1', 9], 'onBack', lies[0], lies[1], 0, 1, 'line')
  k.put(['32.1', 18], 'onBack', lies[0] - DUST.slides, lies[1] + 2, 0, 1, 'out')
  // He lies a moment, then gets up in the dust: on a knee on 32.2, standing on 32.2+, his eye on the machine.
  k.hold(['32.2', -8])
  const up: readonly [number, number] = [lies[0] - DUST.slides + 18, lies[1] + 2]
  k.put('32.2', 'kneel', up[0], up[1], 0, 1, 'smooth')
  k.held(4)
  k.put('32.2+', 'guard', up[0], up[1], 0, 1, 'smooth')
  k.hold(['32.3', -8])
  // 32.3 THE WIND-UP: he is down in a crouch on the beat, sinks back on his heels and coils forward, never still, to 32.4.
  const met = evenSole(at('32.4+')), f = k.feetFor('fly', 1, 'middle', met)
  k.put('32.3', 'crouch', up[0], up[1], 0, 1, 'smooth')
  k.put(['32.3', 13], 'crouch', up[0] - 8, up[1], 0, 1, 'smooth', { hip: [-8, 13], lean: -0.12, stretch: 0.9 })
  k.put('32.4', 'crouch', up[0] + 4, up[1], 0, 1, 'smooth', { hip: [4, 14], lean: -0.7, stretch: 0.92 })
  // 32.4 THE DART: he leaves the floor on the frame after the beat and goes in one line at the machine, low, at one pace, to the sole.
  const dart = fo('32.4+') - fo('32.4'), part = 4 / dart
  k.put(['32.4', 4], 'fly', up[0] + 4 + (f[0] - up[0] - 4) * part, up[1] + (f[1] - up[1]) * part, f[2] * 0.9, 1, 'line', { lean: -1.1 })
  // 32.4+ THE SLAM: the sole meets his back in the air, his middle on the sole's middle on that frame.
  k.put('32.4+', 'fly', f[0], f[1], f[2], 1, 'line')
  took('32.4+', 'sole', met)
  // On the frame after he is flat on the floor under the landed sole, on his back, his point still toward the machine, both hands and one shoe
  // against the sole: his hands are over his hips, where the sole's middle is, his point and his shoes out either side of it. Pinned so to the
  // bar line of 33: he does not move, and on every second frame his hands are set to the height the sole rests at on that frame.
  const pinned = (n: number): Partial<StandPose> => { const hand = Math.max(PIN_LOW, evenSole(n)[2]) / SCALE; return press(hand + 1, hand - 6, 0, -3, 0.6) }
  const first = at('32.4+') + 1, down = evenSole(first)
  const p = k.feetFor('pressUp', -1, 'hands', [down[0], down[1], Math.max(PIN_LOW, down[2])], pinned(first))
  k.put(['32.4+', 1], 'pressUp', p[0], p[1], 0, -1, 'line', { ...pinned(first), stretch: 0.9 })
  for (let n = first + 2; n < at('33.1'); n += 2) k.put(['32.4+', n - at('32.4+')], 'pressUp', p[0], p[1], 0, -1, 'line', { ...pinned(n), stretch: 0.96 })
  k.put('33.1', 'pressUp', p[0], p[1], 0, -1, 'line', { ...pinned(at('33.1')), stretch: 0.96 })
}

const KEYS: readonly Key[] = lay(evenHull, (k) => bars31and32(k, bars29and30(k)), at)

// ---- THE STIRS of bars 24 to 26 (a TRIAL behind a switch: the second argument of `heroEvenAt`, `stirs` of the cells' argument) ----
// Off (as it is unless asked), every frame of bars 21 to 28 is the carried keys' frame and nothing here is read. On, three stretches of the plain
// arrow lying pinned at his waking place are keyed anew, and the frames between and after them stay the carried keys':
//   THE TAB, 24.1 to 25.1, one move on each notch of the leg: 24.1 his point jerks past the edge's way and ends on it, flat; 24.2 he pulls for the
//   edge, PULL pixels along his point, and slips back all of it; 24.3 his point lifts off the floor (his plane tips up by TIP), shaking; 24.4 it
//   drops flat in three frames and he lies dead still to the bar line.
//   THE LOOK, 25.3 to 26.1: his point turns flat on the floor by LOOK (135 degrees), back toward the spear's point, over one beat, and is held.
//   THE SHAKE, 26.1 to four frames before 26.3: he trembles across his heading, a pixel either way growing to four and three degrees; over its
//   last frames he swings back onto the edge's way, because the grip of 26.3 is built on that heading and is not changed.
// In place of the crawl of the carried bars 24: his middle never goes further than PULL from his waking place, and he does not lift in the look or the shake (the carried knock of 25.1 and its settling to 25.3 stay as they are).
// The first and last frame of each stretch are the carried keys' own frames, so the track is one.
const LOW = 3 // how high the lying arrow floats, as the carried keys have it
const AWAY = Math.PI * 0.62 // the way his point shows toward the edge and the dark, as the carried keys have it
const PULL = 12 // pixels he gains on 24.2 and loses again
const TIP = 0.12 // how far his plane tips up on 24.3 (0 flat, 1 upright): his point about 20 pixels off the floor (RECKONED, not drawn)
const TIP_SHAKE = 0.012 // the shake of that tip, either way: about 2 pixels at his point
const LOOK = Math.PI * 0.75 // the turn of 25.3, by way of the page's top (the shorter way round), until his point shows back toward the spear's point
const BACK = 14 // the frames over which he swings back onto the edge's way before the grip
const STIRS = [{ from: at('24.1'), to: at('25.1') }, { from: at('25.3'), to: at('26.3') - 4 }] as const
// Where the middle of his feet must be for the MIDDLE of the lying arrow to be on a place of the page (the carried keys' own sum).
const lyingAt = (mx: number, my: number, lean: number): [number, number] => {
  const hip = MOVES.lying.hip
  return [mx - (hip[0] - Math.sin(lean) * 12), my + hip[1] + Math.cos(lean) * 12]
}
const STIR_KEYS: readonly (readonly Key[])[] = STIRS.map((span, which) => {
  const border = (f: number, e: Ease): Key => ({ f, p: heroAt(today(f)!.frame)!.pose, e })
  const laid = lay(evenHull, (k) => {
    const lies = (when: When, mx: number, my: number, lean: number, lift = 0, e: Ease = 'smooth'): void => k.put(when, 'lying', ...lyingAt(mx, my, lean), LOW + lift, 1, e, { lean })
    const W = WAKE
    if (which === 0) {
      lies(['24.1', 4], W.x, W.y, AWAY + 0.4, 5, 'out')
      lies(['24.1', 8], W.x, W.y, AWAY, 0, 'in')
      k.hold('24.2')
      lies(['24.2', 6], W.x - Math.sin(AWAY) * PULL, W.y - Math.cos(AWAY) * PULL, AWAY + 0.1, 2, 'out')
      lies(['24.2', 16], W.x, W.y, AWAY - 0.08, 0, 'in')
      lies(['24.2', 21], W.x, W.y, AWAY, 0, 'smooth')
      k.hold('24.3')
      // His point shakes while it is held up: a degree and a half either way, a new picture on each frame.
      for (let j = 8; fo(['24.3', j]) < at('24.4'); j += 2) lies(['24.3', j], W.x, W.y, AWAY + ((j / 2) % 2 ? -0.027 : 0.027), 0, 'line')
      lies(['24.4', 3], W.x, W.y, AWAY, 0, 'in')
      k.hold(['25.1', -1])
    } else {
      // The turn is laid every fourth frame along one eased curve, so that his middle stays on its place while he turns.
      const beat = at('25.4') - at('25.3')
      for (let j = 4; j < beat; j += 4) { const x = j / beat; lies(['25.3', j], W.x, W.y, AWAY - LOOK * x * x * (3 - 2 * x), 0, 'line') }
      lies('25.4', W.x, W.y, AWAY - LOOK, 0, 'line')
      k.hold('26.1')
      const a = at('26.1'), n = span.to - a
      for (let j = 0; j < n; j += 2) {
        const u = j / n, side = (j / 2) % 2 ? -1 : 1
        const x = unit((j - (n - BACK)) / BACK), lean = AWAY - LOOK * (1 - x * x * (3 - 2 * x)) + side * ((0.75 + 2.25 * u) * Math.PI) / 180
        // Across his heading: his point shows along (-sin, -cos) of his lean on the page.
        lies(['26.1', j], W.x - Math.cos(lean) * side * (1 + 3 * u), W.y + Math.sin(lean) * side * (1 + 3 * u), lean, 0, 'line')
      }
    }
  }, at)
  return [border(span.from, 'hold'), ...laid, border(span.to, 'line')]
})
// How far his plane tips up at a frame of the tab: up over eight frames from 24.3, shaking to 24.4, down in three.
function stirTips(n: number): number {
  const a = at('24.3'), b = at('24.4'), shaking = (f: number): number => TIP + TIP_SHAKE * Math.sin((Math.PI / 2) * (f - a - 8))
  if (n <= a || n >= b + 3) return 0
  if (n < a + 8) return TIP * (1 - (1 - (n - a) / 8) ** 2)
  return n < b ? shaking(n) : shaking(b) * (1 - (n - b) / 3)
}
// His state at a frame with the stirs on: the carried keys' state outside the stretches, the stirred pose inside them.
function stirred(n: number, old: HeroState): HeroState {
  const which = STIRS.findIndex((s) => n >= s.from && n <= s.to)
  const pose = which < 0 ? null : sample(STIR_KEYS[which]!, n, evenHull)
  if (!pose) return old
  const up = which === 0 ? stirTips(n) : 0, m = points(pose).middle
  return { ...old, pose, plain: { x: m[0], y: m[1], high: pose.ground + SCALE * MOVES.lying.hip[1] * Math.sin((up * Math.PI) / 2), point: 90 + (pose.lean * 180) / Math.PI, up }, limbs: 0 }
}

/** The first and the one-past-last scene frame (53-bar cut) these keys answer for: from the bar line of 29 to the bar line of 33. His leap into
 *  the bar line, the frames after 28.4+, is theirs too (`EVEN_LEAP`): it is aimed at the leaned chin, so those frames are no longer the carried ones. */
export const EVEN_SPAN = { from: at('29.1'), to: at('33.1') } as const
/** The last frame of bar 28 the carried keys answer for. */
export const EVEN_LEAP = LEAP

/** His pose and place at a scene frame of the 53-bar cut (fractions allowed): bars 21 to 28 from the carried keys up to his leap of 28.4+, the
 *  leap and bars 29 to 32 from the new ones; null outside them. */
export function heroEvenAt(n: number, stirs = false): HeroState | null {
  if (n < at('21.1') || n >= EVEN_SPAN.to) return null
  if (n <= LEAP) {
    const t = today(n), old = t ? heroAt(t.frame) : null
    return stirs && old ? stirred(n, old) : old
  }
  const pose = sample(KEYS, n, evenHull)
  return pose ? { pose, plain: null, limbs: 1, crater: true, wear: 3, lowArm: false, spent: false } : null
}

/** Where he is: the middle of his body on the page and how high it is over the floor. */
export function heroEvenSpot(n: number, stirs = false): { x: number; y: number; z: number } | null {
  const s = heroEvenAt(n, stirs)
  if (!s) return null
  const m = points(s.pose).middle
  return { x: m[0], y: m[1], z: m[2] }
}
/** More points on him: middle, chest, head, guard, feet, hands. */
export const heroEvenPoints = (n: number): ReturnType<typeof points> | null => { const s = heroEvenAt(n); return s ? points(s.pose) : null }
/** A limb of his on the page at a frame: the fist or shoe furthest along the blow, the highest hand, and so on (page x, page y, height). */
export const heroEvenLimb = (n: number, limb: Limb): V3 | null => { const s = heroEvenAt(n); return s ? limbOf(s.pose, 1, limb) : null }

/** Every blow he lands in bars 29 and 30, by its place of the clock (frames of the 53-bar cut): for whoever draws a flash there. */
export const EVEN_CONTACTS: readonly Contact[] = contacts
/** The blows HE lands, each with the limb that lands and the point of the machine it lands on (the machine's own measures). */
export const EVEN_BLOWS: readonly { at: string; limb: Limb; point: readonly [number, number, number] }[] = blows
/** What strikes HIM in bars 31 and 32 and what he breaks with his body, by its place of the clock (frames of the 53-bar cut): the rocket on his
 *  forearms, the pillar he goes through, the sole on his back. For whoever draws a flash, a burst or a break there. */
export const EVEN_TAKEN: readonly { at: string; frame: number; by: 'rocket' | 'pillar' | 'sole'; x: number; y: number; z: number }[] = struck

// ---- for the thin cells ----
interface State { limbs?: number; fist?: number; wear?: number; leftArmLow?: boolean; spent?: boolean }
interface Body {
  heroShape?: (pose: StandPose, state: State, out: DrawList) => void
  heroPlain?: (x: number, y: number, high: number, point: number, up: number) => StandPose
  heroCrater?: (frames: number, out: DrawList) => void
}
// His body is acting's kit, found by its place as the old cells find it: without that file this draws nothing and still says where he is.
const BODY_KIT = Object.values(import.meta.glob<Body>('./hero.ts', { eager: true }))[0] ?? {}

/** The hero layer of a frame of bars 21 to 32 of the 53-bar cut: `a.n` is the acted frame of that cut. */
export function drawHeroEven(a: { n: number; stirs?: boolean }, out: DrawList): void {
  if (a.n <= LEAP) {
    const t = today(a.n)
    if (!t || a.n < at('21.1')) return
    const s = a.stirs && STIRS.some((w) => a.n >= w.from && a.n <= w.to) ? heroEvenAt(a.n, true) : null
    // Off, or outside the stirs' stretches: the carried cell's own call, as before.
    if (!s?.plain || !BODY_KIT.heroPlain || !BODY_KIT.heroShape) { drawHero({ ...a, n: t.frame } as At, out); return }
    // Inside them he is drawn as the carried cell draws the plain arrow: acting's lying arrow at his place, turn and tip, his length inside the range.
    const lain = BODY_KIT.heroPlain(s.plain.x, s.plain.y, s.plain.high, s.plain.point, s.plain.up)
    BODY_KIT.heroShape({ ...lain, stretch: Math.min(LENGTH.most, Math.max(LENGTH.least, lain.stretch * s.pose.stretch)) }, { limbs: 0, fist: 1, wear: s.wear, leftArmLow: s.lowArm, spent: s.spent }, out)
    return
  }
  const s = heroEvenAt(a.n)
  if (!s) return
  // The crater of his power-up has been under his waking place since 27.3+ (the carried bars' 23.3+).
  BODY_KIT.heroCrater?.(a.n - at('27.3+'), out)
  if (!BODY_KIT.heroShape) return
  // His size is the kit's to set: the pose goes over without it.
  const { scale: _size, ...own } = s.pose
  BODY_KIT.heroShape(own as StandPose, { limbs: 1, fist: 1, wear: s.wear, leftArmLow: s.lowArm, spent: s.spent }, out)
}
/** Where he is in a frame of bars 21 to 32 of the 53-bar cut. */
export const spotHeroEven = (a: { n: number; stirs?: boolean }): { x: number; y: number; z: number } | null => heroEvenSpot(a.n, a.stirs)
