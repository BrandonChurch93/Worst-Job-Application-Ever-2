// THE HERO UNDER THE SECOND CLOCK (the cut of 53 bars), from 21.1 on. Kept by the fight helper. BLOCKING of bars 29 to 34.
// One function of the frame for the thin cells of the new sequences: `heroEvenAt` (his pose and place), `drawHeroEven` (the same handed to his
// body) and `spotHeroEven` (where he is, for the lens, the beams and the machine's aim). Frames are scene frames of the cut of 53 bars; places
// are written as bar and beat of that cut and asked of its clock (../clock/plan53). Nothing is kept from frame to frame.
//
// BARS 21 TO 28 (the lines and the power-up) are the 55-bar cut's bars 17 to 24, carried whole up to his leap of 28.4+: a frame there is asked
// of the old keys (./fight-hero-keys.ts) on the same place of the music, and nothing of them is changed.
// THE STIRS of bars 24 to 26 are a trial behind a switch (below): off, nothing of the carried bars is touched.
// BARS 29 AND 30 are new keys, laid with the same tools (./fight-moves.ts) on the second clock: the flying uppercut under the leaned chin on
// 29.1; he goes on up over the helm, turns over once at the top and comes down on its face; three fists on the leaned helm on 29.3+, 29.4 and
// 29.4+; he drops to the floor, runs back, turns in a skid, coils and flies into the kick in the eye on 30.2+; he lands on 30.3, slides back,
// is up on guard, and starts back as the hatch opens on 30.4. The thirteen frames of his leap after 28.4+ are new too, since the chin he flies
// at stands further off than the carried bars had it.
// BARS 31 AND 32 are new keys too: he breaks away in a hook and runs up the page through the falling rockets, swerves past one hole and leaps the next as it opens, comes
// down on the fallen top of pillar 1 on 31.3 and turns; on 31.4 he crosses his forearms and springs back off it, the thirteenth rocket bursts on
// them on 31.4+ and he is gone backward through pillar 0 on 32.1; he lies in the dust, is on a knee on 32.2 and standing on 32.2+; on 32.3 he
// crouches, on 32.4 he darts low at the machine, its sole meets his back in the air on 32.4+ and on the next frame he is flat under it, his
// hands against the sole, pinned to the bar line of 33.
// BARS 33 AND 34 are new keys too: pinned, his arms shaking, to 33.2+, where his arms go straight, the foot is thrown up and he comes up onto a
// knee; on 33.3 he turns both open palms across, down the page, at the thigh plate of the planted left foreleg, and the one blast is on the plate
// on 33.4; he gets to his feet as the raised foot stamps. On 34.1 he crouches and runs in at the hull; he leaves the floor sixteen frames before
// 34.2+, still climbing when the falling barrel takes him on the chest and carries him forward and down in three frames onto the helm's crest,
// where both his shoes bite and it stops dead; on 34.3 he heaves and the pivot tears; from the frame after the loose piece is in his hands
// (`evenCannon`), he turns once with it and lets go on 34.3+, and it flies at the right glass. He hops back down onto the deck and ends on the
// bar line of 35 in the stand the next bars begin on.
//
// WHO AIMS AT WHOM, as ever: whoever strikes aims at the other; the struck one reads nobody. In bars 29 and 30 every blow is his and his place
// is found from a point of the machine (`evenHull`, below): the machine's own function where its keeper's kit file is in the tree, and where it
// is not, a STAND-IN set to the figures its keeper measured on its own body. The rocket of 31.4+ is aimed at a fixed place of the room, and his
// forearms are on that place on that frame (`EVEN_TAKEN`). THE SLAM of 32.4+ is the one blow he takes whose places are read from the striker:
// where the sole meets him and where he lies under it come from the foot (`evenSole`, below, found the same way as the hull). The blast of
// 33.4 is aimed at a place of the page its keeper measured (the thigh plate). THE BARREL of 34.2+ is read from the striker too (`evenBarrel`,
// found the same way): his chest is on one place along its underside from the contact to the stop.
import { POSES, type StandPose } from '../../../cursor/stand/rig'
import type { DrawList } from '../../../stage/types'
import type { At } from '../contract'
import { at, today } from '../clock/plan53'
import { drawHero } from './fight-hero-draw'
import { WAKE, heroAt, type Contact, type HeroState } from './fight-hero-keys'
import { BODY, machineHull, machineStand } from './fight-machine'
import { LENGTH, MOVES, SCALE, lay, limbOf, points, sample, type Ease, type Hull, type Key, type Laid, type Limb, type Move, type V3, type When } from './fight-moves'

const fo = (w: When): number => (typeof w === 'string' ? at(w) : at(w[0]) + w[1])
const unit = (v: number): number => Math.min(1, Math.max(0, v))

// ---- THE STAND-IN MACHINE of bars 29 and 30 (the machine's keeper's function replaces it; the figures are that keeper's, MEASURED on its body) ----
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
const SLAM_STAND = { x: 660, y: 704 } as const // where it stands for the slam of bar 32: it walks there from 31.2 to 32.1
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
// How far it has walked to the slam's stand: 0 before 31.2, 1 from 32.1, eased.
const walked = (frame: number): number => { const t = unit((frame - at('31.2')) / (at('32.1') - at('31.2'))); return t * t * (3 - 2 * t) }
const sum = (steps: readonly number[]): number => steps.reduce((a, v) => a + v, 0)
/** STAND-IN: the middle of its feet on the page at a frame of bars 21 to 34. It faces page-left. After the kick it walks to the slam's stand
 *  (31.2 to 32.1), and the blast of 33.4 drives it one foothold back, as the uppercut did. */
export function evenStand(frame: number): { x: number; y: number } {
  if (frame <= LEAP) { const s = machineStand(carried(frame)); return { x: s.x, y: s.y } }
  const x = STOOD.x + taken(DRIVEN, frame - at('29.1')) + taken(KICKED, frame - at('30.2+')), y = STOOD.y + SIDE * levelled(frame), w = walked(frame)
  return { x: x + (SLAM_STAND.x - (STOOD.x + sum(DRIVEN) + sum(KICKED))) * w + taken(DRIVEN, frame - at('33.4')), y: y + (SLAM_STAND.y - (STOOD.y + SIDE)) * w }
}
/** STAND-IN: a point of its hull by its own measures (pixels ahead along the nose, to its left, up from the floor) on the page at a frame. */
export const evenStandIn: Hull = (frame, fwd, left, up) => {
  if (frame <= LEAP) return machineHull(carried(frame), fwd, left, up)
  const s = evenStand(frame), lean = 1 - levelled(frame), by = leaned(up)
  return [s.x - fwd + lean * (by[0] + reel(frame)), s.y + left + lean * by[1], up + lean * by[2]]
}
// THE MACHINE'S OWN FUNCTION for these bars is its keeper's kit file, found by its place as his body is found below: where that file is in the tree
// (a join), every point he aims at is asked of it, with the second clock handed in; where it is not (this line alone), the stand-in answers.
interface Clock { at(name: string): number; today(frame: number): { frame: number } | null }
interface Barrel { pivot: V3; mouth: V3; under?: (d: number) => V3 }
interface MachineKit {
  evenHull?: (clock: Clock, frame: number, fwd: number, left: number, up: number) => V3 | null
  evenSole?: (clock: Clock, frame: number) => V3 | null
  evenBarrel?: (clock: Clock, frame: number) => Barrel | null
  evenPlate?: (clock: Clock, frame: number) => V3 | null
  EVEN_RIDES?: { along?: number }
}
const KIT_FILE = Object.values(import.meta.glob<MachineKit>('./machine-even.ts', { eager: true }))[0]
// A name is looked for before it is read: a file in that place that lacks one is taken as not having it.
const kitHas = <K extends 'evenHull' | 'evenSole' | 'evenBarrel' | 'evenPlate'>(name: K): MachineKit[K] | undefined => (KIT_FILE && Object.keys(KIT_FILE).includes(name) && typeof KIT_FILE[name] === 'function' ? KIT_FILE[name] : undefined)
const MACHINE_KIT = { evenHull: kitHas('evenHull'), evenSole: kitHas('evenSole'), evenBarrel: kitHas('evenBarrel'), evenPlate: kitHas('evenPlate') }
// The place along the barrel that rides his chest, where that file names one.
const KIT_ALONG: number | undefined = KIT_FILE && Object.keys(KIT_FILE).includes('EVEN_RIDES') && typeof KIT_FILE.EVEN_RIDES?.along === 'number' ? KIT_FILE.EVEN_RIDES.along : undefined
const whole3 = (p: V3 | null | undefined): p is V3 => !!p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2])
/** Whether the points he aims at come from the machine's own kit (true) or from the stand-in of this file (false). */
export const EVEN_OWN_HULL: boolean = typeof MACHINE_KIT.evenHull === 'function'
/** A point of the machine's hull by its own measures (pixels ahead along the nose, to its left, up from the floor) on the page at a frame.
 *  Where the machine's own function gives no place for a frame (bars it is not keyed for yet), the stand-in answers. */
export const evenHull: Hull = (frame, fwd, left, up) => {
  if (frame <= LEAP || !MACHINE_KIT.evenHull) return evenStandIn(frame, fwd, left, up)
  let own: V3 | null = null
  try { own = MACHINE_KIT.evenHull({ at, today }, frame, fwd, left, up) } catch { own = null }
  return whole3(own) ? own : evenStandIn(frame, fwd, left, up)
}
const on = (when: When, b: readonly [number, number, number]): V3 => evenHull(fo(when), b[0], b[1], b[2])

// ---- THE MACHINE'S FOOT of bar 32 (the same way: its own function where its kit file is in the tree, a stand-in set to its measures where not) ----
// The middle of the sole of its right forefoot: it waits up over the floor, comes down in one frame onto his back in the air on 32.4+, and on the
// frame after it is down on his hands, 16 pixels left and 21 down the page of where it met him, 36 up. It rests there, bearing down, to the
// heave of 33.2+, which throws it up; it hangs raised and comes down a foothold back on the stamp of 33.4+.
const SOLE = { waits: [478.9, 516.1, 117.8], meets: [470.1, 527.4, 89], lands: [453.7, 548.3, 36], stamps: [484, 561, 0] } as const
const THROWN = [70, 100, 122, 136, 144, 148, 150] as const // its height on each frame after the heave, pixels: thrown up and hung there
const STAMP = 4 // the frames it takes to come down on the stamp
/** STAND-IN: the middle of the sole of its right forefoot on the page (x, y, pixels over the floor) at a frame of bars 32 and 33. */
export function evenSoleStandIn(frame: number): V3 {
  const h = at('33.2+')
  if (frame > h) {
    const t = unit((frame - (at('33.4+') - STAMP)) / STAMP), up = THROWN[Math.min(frame - h, THROWN.length) - 1]!
    return [SOLE.lands[0] + (SOLE.stamps[0] - SOLE.lands[0]) * t, SOLE.lands[1] + (SOLE.stamps[1] - SOLE.lands[1]) * t, up * (1 - t)]
  }
  const c = at('32.4+'), a = frame <= c ? SOLE.waits : SOLE.meets, b = frame <= c ? SOLE.meets : SOLE.lands, t = unit(frame <= c ? frame - (c - 1) : frame - c)
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}
/** Whether the sole's places come from the machine's own kit (true) or from the stand-in of this file (false). */
export const EVEN_OWN_SOLE: boolean = typeof MACHINE_KIT.evenSole === 'function'
/** The middle of the sole of the machine's right forefoot on the page (x, y, pixels over the floor) at a frame of bars 32 and 33. */
export const evenSole = (frame: number): V3 => {
  let own: V3 | null = null
  try { own = MACHINE_KIT.evenSole?.({ at, today }, frame) ?? null } catch { own = null }
  return whole3(own) ? own : evenSoleStandIn(frame)
}

// ---- THE MACHINE'S CANNON of bar 34 (the same way again) ----
// It comes up upright behind the deck on 34.1, falls forward along the hull's middle line, at one pace from the frame before 34.2+, and stops dead three
// frames after it, short of level; on 34.3 the pivot tears. Its line on a frame is two places: the pivot and the mouth.
const PIVOT = [-180, 0, 190] as const // the pivot by the hull's measures: behind the hull's middle, on its middle line, up from the floor
const BARREL = { long: 490, half: 10.4 } as const // the mouth's distance from the pivot, and half the thin tube's thickness where he meets it
const MEETS = KIT_ALONG ?? 324.1 // the place along the barrel, pixels from the pivot, whose underside is on his chest from the contact to the stop
const FALL = [82.6, 78.1, 67.2, 55.1, 43.0, 30.9] as const // STAND-IN: degrees over level on the six frames from three before the contact; then the stop
/** Where his shoes bite: the helm's crest by the hull's measures. His pose stands on this place; his chest is 3 pixels behind it. */
export const EVEN_CREST = [133, 0, 222] as const
const CHEST = 62 // how high his chest is over his shoes when braced, pixels (measured on the pose)
// The stand-in's stop: the angle at which the underside at MEETS rests his chest's height over the crest.
const STOP = ((): number => {
  let lo = 0, hi = 60
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2, a = (mid * Math.PI) / 180; if (PIVOT[2] + MEETS * Math.sin(a) - BARREL.half * Math.cos(a) > EVEN_CREST[2] + CHEST) hi = mid; else lo = mid }
  return (lo + hi) / 2
})()
const fallen = (frame: number): number => { const j = frame - (at('34.2+') - 3); return j <= 0 ? FALL[0] : j < FALL.length ? FALL[j]! : STOP }
const standInBarrel = (frame: number): Barrel => {
  const a = (fallen(frame) * Math.PI) / 180
  return { pivot: evenHull(frame, PIVOT[0], PIVOT[1], PIVOT[2]), mouth: evenHull(frame, PIVOT[0] + BARREL.long * Math.cos(a), PIVOT[1], PIVOT[2] + BARREL.long * Math.sin(a)) }
}
/** STAND-IN: the barrel's line (its pivot and its mouth on the page, x, y, pixels over the floor) at a frame from 34.1 to 34.3; null outside. */
export const evenBarrelStandIn = (frame: number): Barrel | null => (frame < at('34.1') || frame > at('34.3') ? null : standInBarrel(frame))
/** Whether the barrel's line comes from the machine's own kit (true) or from the stand-in of this file (false). */
export const EVEN_OWN_BARREL: boolean = typeof MACHINE_KIT.evenBarrel === 'function'
/** The barrel's line at a frame from 34.1 to 34.3 (its pivot and its mouth on the page); null outside. */
export const evenBarrel = (frame: number): Barrel | null => {
  let own: Barrel | null = null
  try { own = MACHINE_KIT.evenBarrel?.({ at, today }, frame) ?? null } catch { own = null }
  return own && whole3(own.pivot) && whole3(own.mouth) ? own : evenBarrelStandIn(frame)
}
// The underside of the barrel at a place along it (pixels from the pivot) on a frame: the barrel's own answer where it gives one; else reckoned on
// the hull's middle line, half the tube below its line.
function barrelPoint(frame: number, d: number): V3 {
  const b = evenBarrel(frame) ?? standInBarrel(frame)
  if (b.under) { let own: V3 | null = null; try { own = b.under(d) } catch { own = null } if (whole3(own)) return own }
  const base = evenHull(frame, PIVOT[0], PIVOT[1], PIVOT[2]), fore = evenHull(frame, PIVOT[0] + 100, PIVOT[1], PIVOT[2])
  const l = Math.hypot(fore[0] - base[0], fore[1] - base[1]) || 1, hx = (fore[0] - base[0]) / l, hy = (fore[1] - base[1]) / l
  const a = Math.atan2(b.mouth[2] - b.pivot[2], (b.mouth[0] - b.pivot[0]) * hx + (b.mouth[1] - b.pivot[1]) * hy), run = d * Math.cos(a) + BARREL.half * Math.sin(a)
  return [b.pivot[0] + hx * run, b.pivot[1] + hy * run, b.pivot[2] + d * Math.sin(a) - BARREL.half * Math.cos(a)]
}
/** The place of the barrel's underside that is on his chest on 34.2+, followed by frame (x, y, pixels over the floor): the striking point. */
export const evenBarrelOn = (frame: number): V3 => barrelPoint(frame, MEETS)

// ---- HIS POSES that the kit's moves do not have (each inside his length, 0.88 to 1.08, at his one size) ----
// The legs of a blow thrown in the air: they trail.
const HANG: Partial<StandPose> = { feet: [[-20, 10], [4, 2]], pitch: [0.7, 0.3] }

// How far past the chin and how high over the uppercut's place he tops out; how far back from the kick's place he coils; how far he slides after it.
const OVER = [31, 190] as const, RUN_UP = 220, SLIDES = 48

const contacts: Contact[] = []
const hit = (name: string, kind: Contact['kind'], p: V3): void => { contacts.push({ at: name, frame: at(name), kind, x: p[0], y: p[1], z: p[2] }) }
// Which limb lands on which place: for the print of the seven frames about a contact.
const blows: { at: string; limb: Limb; point: readonly [number, number, number] }[] = []
// The blows HE TAKES and what he breaks with his body: the place on the page, the height, and what it is.
type Striker = 'rocket' | 'pillar' | 'sole' | 'barrel'
const struck: { at: string; frame: number; by: Striker; x: number; y: number; z: number }[] = []
const took = (name: string, by: Striker, p: readonly number[]): void => { struck.push({ at: name, frame: at(name), by, x: p[0]!, y: p[1]!, z: p[2]! }) }
// The one blast of his palms: the frame it leaves them, the frame it lands and where.
const shots: { leaves: number; lands: number; to: V3 }[] = []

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
  k.strike('29.1', 'upper', u[0], u[1], u[2], 1, 2)
  hit('29.1', 'punch', chin)
  blows.push({ at: '29.1', limb: 'top', point: BODY.chin })
  // He goes on up behind his fist, over the leaned helm, slower on every frame, to his top one frame before 29.2+, and comes down from there on
  // the helm's face, faster on every frame. All the way he turns over once, forward, at one pace, drawn up small through the middle of it, and
  // comes out of the turn on 29.3 with the right fist drawn back in full view: the first fist lands out of that fall.
  const first = k.feetFor('airR', 1, 'fist', on('29.3+', BODY.face)), top: V3 = [u[0] + OVER[0], u[1], u[2] + OVER[1]], part = 0.45
  const rises = fo('29.1') + 2, tops = fo('29.2+') - 1, ends = fo('29.3'), mix = (a: number, b: number, t: number): number => a + (b - a) * t
  for (let f = rises + 5; f <= ends; f += 5) {
    const up = unit((f - rises) / (tops - rises)), dn = unit((f - tops) / (ends - tops)), a = 1 - (1 - up) ** 2, b = part * dn * dn
    const move: Move = f < rises + 15 ? 'upper' : f < ends - 5 ? 'tuck' : 'windR'
    k.put(['29.1', f - fo('29.1')], move, mix(mix(u[0], top[0], a), first[0] - 14, b), mix(mix(u[1], top[1], a), first[1], b), mix(mix(u[2], top[2], a), first[2], b), 1, 'line', move === 'windR' ? HANG : {}, -(f - rises) / (ends - rises))
  }
  k.unwind(1)
  // 29.3+, 29.4, 29.4+: right, left, right on the leaned helm beside the eye, in the air; the body reels forward between them and he keeps his place.
  let last = first
  for (const [name, wind, blow] of [['29.3+', 'windR', 'airR'], ['29.4', 'windL', 'airL'], ['29.4+', 'windR', 'airR']] as const) {
    const face = on(name, BODY.face), f = k.feetFor(blow, 1, 'fist', face)
    k.put([name, -6], wind, f[0] - 14, f[1], f[2], 1, name === '29.3+' ? 'line' : 'smooth', HANG)
    k.strike(name, blow, f[0], f[1], f[2], 1, 2)
    hit(name, 'punch', face)
    blows.push({ at: name, limb: 'fist', point: BODY.face })
    last = f
  }
  // Out of the third fist he drops to the floor, on it on 30.1, and runs back from the machine; he turns on the floor in a skid, sinks, coils on
  // 30.2 and springs: one even flight, low to high, the right leg drawn back five frames before the shoe is in the eye.
  const eye = on('30.2+', BODY.eye), kk = k.feetFor('kick', 1, 'shoe', eye)
  const down: readonly [number, number] = [last[0] - 60, last[1] + 14], coil: readonly [number, number] = [kk[0] - RUN_UP, kk[1]]
  k.put('30.1', 'crouch', down[0], down[1], 0, 1, 'in')
  ;[5, 10, 15].forEach((j, i) => k.put(['30.1', j], i % 2 ? 'runB' : 'runA', down[0] + (coil[0] - down[0]) * (j / 19), down[1] + (coil[1] - down[1]) * (j / 19), 0, -1, 'line'))
  k.put(['30.1', 19], 'skid', coil[0] - 6, coil[1], 0, 1, 'line')
  k.put(['30.2', -6], 'crouch', coil[0], coil[1], 0, 1, 'smooth')
  k.put('30.2', 'crouch', coil[0] + 4, coil[1], 0, 1, 'smooth', { hip: [4, 14], lean: -0.7, stretch: 0.92 })
  const flight = fo('30.2+') - fo('30.2')
  const over = (j: number, high: number): [number, number, number] => [coil[0] + 4 + (kk[0] - coil[0] - 4) * (j / flight), coil[1] + (kk[1] - coil[1]) * (j / flight), kk[2] * high]
  k.put(['30.2', 4], 'fly', ...over(4, 0.45), 1, 'line', { lean: -1.1 })
  k.put(['30.2+', -5], 'kickWind', ...over(flight - 5, 0.88), 1, 'line')
  // 30.2+ his right shoe goes into the eye, level, on the line the side step left it on.
  k.strike('30.2+', 'kick', kk[0], kk[1], kk[2], 1, 2)
  hit('30.2+', 'kick', eye)
  blows.push({ at: '30.2+', limb: 'shoe', point: BODY.eye })
  // 30.3 he comes down before it in a skid and slides back along the floor; he is up on guard four frames after the slide, sets himself, and
  // as the hatch opens on 30.4 he starts back from it. His run begins from this place (the next bars).
  const lands: readonly [number, number] = [kk[0] - 50, kk[1]], stops: readonly [number, number] = [lands[0] - SLIDES, lands[1]]
  k.put('30.3', 'skid', lands[0], lands[1], 0, 1, 'in')
  k.put(['30.3', 11], 'skid', stops[0], stops[1], 0, 1, 'out')
  k.put(['30.3', 15], 'guard', stops[0], stops[1], 0, 1, 'smooth')
  k.put(['30.3', 22], 'guard', stops[0] + 5, stops[1], 0, 1, 'smooth', { hip: [3, 21], lean: -0.26, hands: [[22, 52, 8], [38, 58, 10]] })
  k.put('30.4', 'guard', stops[0], stops[1], 0, 1, 'smooth')
  k.put(['30.4', 3], 'guard', stops[0] - 7, stops[1], 0, 1, 'out', { hip: [-5, 25], lean: 0.12, hands: [[6, 44, 8], [24, 54, 10]] })
  return stops
}

// ---- THE ROOM of bars 31 and 32, as the second clock's rows have it (page pixels) ----
const BURST: V3 = [483, 308, 115] // where the thirteenth rocket bursts on 31.4+: his crossed forearms are there on that frame, he just off the top's face
const TOP_HIGH = 56 // how high the upper face of the fallen top of pillar 1 lies, where he stands on it: its keeper's figure (a square beam of side 56, lying flat)
const SPRING = 12 // how far he springs back off it before the rocket is on him
const PILLAR = { x: 185, y: 372, waist: 64 } as const // pillar 0, and how high he goes through it
const DUST = { x: 122, y: 384, slides: 14 } as const // where his middle comes down beyond it, and how far he slides on
// His crossed forearms held low before his chest, knees deep: on the fallen top, and with his shoes drawn up as he springs back off it.
const BRACED: Partial<StandPose> = { hip: [-3, 16], lean: -0.3, hands: [[18, 37, 2], [8, 34, 4]], stretch: 0.94, strain: 1 }
const SPRUNG: Partial<StandPose> = { ...BRACED, feet: [[-18, 9], [8, 7]], pitch: [0.5, 0.3] }
// Under the sole, on his back in his upright plane: both hands and one shoe against it, as in the pin of the 55-bar cut.
const press = (hand: number, shoe: number, mid: number, deep: number, shake = 1): Partial<StandPose> => ({ hands: [[mid - 7, hand, deep], [mid + 7, hand - 2, deep]], feet: [[24, shoe], [40, 4]], strain: 1, tremble: shake })
const PIN_LOW = 36 // the least height of his hands under the landed sole, pixels: the sole rests on them and cannot be lower than his body is thick

// His two hands and one shoe against the landed sole, set to the height it rests at on a frame.
const pinned = (n: number): Partial<StandPose> => { const hand = Math.max(PIN_LOW, evenSole(n)[2]) / SCALE; return press(hand + 1, hand - 6, 0, -3, 0.6) }
// The same, straining: his arms shake under it, one way and the other, and his free shoe scrabbles on the floor.
const shaken = (n: number): Partial<StandPose> => {
  const hand = Math.max(PIN_LOW, evenSole(n)[2]) / SCALE, way = n % 4 < 2 ? 1 : -1
  return { ...press(hand + 1, hand - 6, 1.2 * way, -3, 1), feet: [[24, hand - 6], [40 + 2 * way, 5 + 2 * way]] }
}

function bars31and32(k: Laid, stood: readonly [number, number]): readonly [number, number] {
  // THE RUN: he breaks from the opened hatch back and down the page, bends round to the left and comes up the page through the falling rockets,
  // a stride every five or six frames at one pace; he swerves to the right as (521,211) opens ahead of him and runs round it toward (593,228).
  const hook = [[-19, -33, 15], [-14, -90, 29], [-8, -140, -1], [-3, -156, -59], [3, -130, -115], [8, -78, -151], [14, -16, -171], [19, 45, -191]] as const
  hook.forEach(([j, x, y], i) => k.put(['31.1', j], i % 2 ? 'runB' : 'runA', stood[0] + x, stood[1] + y, 0, i < 4 ? -1 : 1, 'line'))
  const run = [[24, 512, 342], [30, 556, 292], [36, 606, 250], [42, 648, 216]] as const
  run.forEach(([j, x, y], i) => k.put(['31.1', j], i % 2 ? 'runB' : 'runA', x, y, 0, 1, 'line'))
  // He leaps as (593,228) opens, forty-five frames after the beat: turned to the left, over it, and down onto the fallen top of pillar 1 on 31.3.
  // Where he stands on the top is found from the burst: his forearms are on it once he has sprung back.
  const g = k.feetFor('brace', 1, 'hands', BURST, SPRUNG), top: readonly [number, number] = [g[0] + SPRING, g[1]]
  k.put(['31.1', 45], 'tuck', 630, 224, 26, -1, 'line')
  k.put(['31.1', 51], 'tuck', 560, 262, 62, -1, 'line')
  k.put('31.3', 'crouch', top[0], top[1], TOP_HIGH, -1, 'line')
  // He turns to the machine and looks up.
  k.put(['31.3', 8], 'guard', top[0], top[1], TOP_HIGH, 1, 'smooth', { lean: -0.4 })
  k.put(['31.3', 17], 'guard', top[0] - 5, top[1], TOP_HIGH, 1, 'smooth', { hip: [-3, 24], lean: -0.62 })
  k.put(['31.4', -3], 'guard', top[0], top[1], TOP_HIGH, 1, 'smooth', { lean: -0.22 })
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
  // bar line of 33: he does not get out, his arms shake and his free shoe scrabbles, and on every second frame his hands are set to the height
  // the sole rests at on that frame.
  const first = at('32.4+') + 1, down = evenSole(first)
  const p = k.feetFor('pressUp', -1, 'hands', [down[0], down[1], Math.max(PIN_LOW, down[2])], pinned(first))
  k.put(['32.4+', 1], 'pressUp', p[0], p[1], 0, -1, 'line', { ...pinned(first), stretch: 0.9 })
  for (let n = first + 2; n < at('33.1'); n += 2) k.put(['32.4+', n - at('32.4+')], 'pressUp', p[0], p[1], 0, -1, 'line', { ...(n < first + 4 ? pinned(n) : shaken(n)), stretch: 0.96 })
  k.put('33.1', 'pressUp', p[0], p[1], 0, -1, 'line', { ...shaken(at('33.1')), stretch: 0.96 })
  return [p[0], p[1]]
}

// ---- THE PLACES of bars 33 and 34 ----
const REACH = 93 // how high his hands go from his back with his arms straight, pixels
const THIGH: V3 = [551.9, 812, 162.2] // STAND-IN: the middle of the thigh plate of the planted left foreleg before the blast: its keeper's figure, RECKONED by it
const SHOT = 6 // the frames the ball flies from his palms to the plate
// On his knees, both open palms turned across, out of his plane, down the page.
const ACROSS: Partial<StandPose> = { hip: [-3, 14], lean: -0.12, hands: [[6, 33, 58], [20, 27, 60]], grip: [0, 0], strain: 0.8 }
// On the crest: his shoes closer than the catch has them, both on the crest's length (it carries a shoe from 100 to 175 ahead of the hull's middle).
const BITES: Partial<StandPose> = { feet: [[-24, 0], [14, 0]] }
const GRIP = 36 // how far before his feet he holds the middle of the loose piece, pixels
const HELD: Partial<StandPose> = { ...BITES, hands: [[19, 64, 8], [27, 58, 10]] }
const TURNS_FROM = 2 // the frames after the tear on which his turn with the piece begins
const GLASS: V3 = [1592, 550, 180] // the right glass, and how high the piece goes through it (the height RECKONED, not measured)
const TUMBLE = 0.55 // the piece's turn end over end in flight, radians a frame
const RISES = 16, PACE = [35, 18] as const // the frames of his rise to the barrel, and its pace on the first and the last of them (shares of the way)
const TAKES_OFF = [160, 14] as const // how far short of the place under the contact, and how far up the page of it, he leaves the floor
const DECK = [74, 0, 123] as const // where he comes down behind the crest: the deck, by the hull's measures
// The stand the next bars begin on, on the deck: he ends on it.
const SPREADS: StandPose = { ...POSES.ready, lean: -0.05, hands: [[-52, 46, 5], [56, 48, 5]] }
// The plate's middle on a frame: the machine's own answer where its kit gives one.
const plateOn = (frame: number): V3 => { let own: V3 | null = null; try { own = MACHINE_KIT.evenPlate?.({ at, today }, frame) ?? null } catch { own = null } return whole3(own) ? own : THIGH }
// Where the middle of his feet must be for his CHEST to be on a place: the kit's limbs have no chest, so it is reckoned from his middle.
const still: Hull = () => [0, 0, 0]
const chestFeet = (k: Laid, move: Move, dir: 1 | -1, target: V3, o: Partial<StandPose>): V3 => {
  const pts = points(lay(still, (q) => q.put('34.1', move, 0, 0, 0, dir, 'line', o), at)[0]!.p), f = k.feetFor(move, dir, 'middle', target, o)
  return [f[0] - (pts.chest[0] - pts.middle[0]), f[1] - (pts.chest[1] - pts.middle[1]), f[2] - (pts.chest[2] - pts.middle[2])]
}

function bars33and34(k: Laid, p: readonly [number, number]): void {
  // 33.1 to 33.2+: the foot bears down and he does not move; his arms shake under it, a new picture every second frame.
  const a = at('33.2+')
  for (let n = at('33.1') + 2; n < a; n += 2) k.put(['33.1', n - at('33.1')], 'pressUp', p[0], p[1], 0, -1, 'line', { ...shaken(n), stretch: 0.96 })
  k.put('33.2+', 'pressUp', p[0], p[1], 0, -1, 'line', { ...shaken(a), stretch: 0.96 })
  // 33.2+ THE HEAVE: his arms go straight under the sole as it is thrown up, three frames, as far as they reach.
  for (let j = 1; j <= 3; j++) {
    const hand = Math.min(REACH, Math.max(PIN_LOW, evenSole(a + j)[2])) / SCALE
    k.put(['33.2+', j], 'pressUp', p[0], p[1], 0, -1, 'line', { ...press(hand + 1, hand - 6, 0, -3, 0.3), stretch: 0.98 + 0.02 * j })
  }
  // He comes up under the rising foot onto a knee, in one move, both arms still up; he is there six frames after his arms let it go.
  const low = evenSole(a), kn = k.feetFor('kneel', 1, 'middle', [low[0] + 8, low[1] + 4, 0])
  k.put(['33.2+', 9], 'kneel', kn[0], kn[1], 0, 1, 'out', { hands: [[-6, 52, 4], [12, 56, 6]], grip: [0, 0], lean: -0.05, strain: 1 })
  k.hold('33.3')
  // 33.3 HIS WIND-UP: from the beat he turns both open palms across, down the page, at the thigh plate of the planted left foreleg, and draws
  // them back to his chest, further on every frame, the light growing between them.
  const plate = plateOn(at('33.4'))
  k.put(['33.3', 7], 'kneel', kn[0], kn[1], 0, 1, 'smooth', ACROSS)
  k.put(['33.3', 13], 'kneel', kn[0], kn[1], 0, 1, 'smooth', { ...ACROSS, hands: [[4, 32, 49], [18, 26, 51]], lean: -0.06 })
  k.put(['33.4', -SHOT - 3], 'kneel', kn[0], kn[1], 0, 1, 'smooth', { ...ACROSS, hip: [-3, 13], hands: [[2, 31, 40], [16, 25, 42]], lean: 0 })
  // The ball leaves his palms: his arms go straight behind it. 33.4 it is on the plate.
  k.put(['33.4', -SHOT], 'kneel', kn[0], kn[1], 0, 1, 'in', { ...ACROSS, hands: [[8, 34, 65], [22, 28, 67]], lean: -0.2, strain: 1 })
  shots.push({ leaves: at('33.4') - SHOT, lands: at('33.4'), to: plate })
  hit('33.4', 'blast', plate)
  // Its kick sets him back up the page, his arms giving. 33.4+ he gets to his feet as the raised foot stamps, looks up at the deck, and coils.
  const from: readonly [number, number] = [kn[0], kn[1] - 6]
  k.put(['33.4', 3], 'kneel', from[0], from[1], 0, 1, 'out', { ...ACROSS, hands: [[6, 34, 54], [20, 28, 56]], lean: -0.04 })
  k.put('33.4+', 'guard', from[0], from[1], 0, 1, 'smooth')
  k.put(['34.1', -7], 'guard', from[0], from[1], 0, 1, 'smooth', { hip: [0, 23], lean: -0.34, hands: [[20, 50, 8], [36, 56, 10]] })
  k.put('34.1', 'crouch', from[0], from[1], 0, 1, 'smooth', { lean: -0.5 })
  // 34.1 he is down in a crouch on the beat, sinks, and runs in at the hull. He leaves the floor RISES frames before the barrel and rises in one
  // line, fastest off the floor and slower on every frame, so that the barrel finds him still climbing: its underside on his chest on 34.2+.
  const c = at('34.2+'), meets = evenBarrelOn(c), f0 = chestFeet(k, 'catchBoth', 1, meets, HANG)
  const off: readonly [number, number] = [f0[0] - TAKES_OFF[0], f0[1] - TAKES_OFF[1]], sinks = 9, strides = c - RISES - at('34.1') - sinks
  k.put(['34.1', sinks], 'crouch', from[0] - 4, from[1], 0, 1, 'smooth', { hip: [-6, 13], lean: -0.15, stretch: 0.9 })
  for (let j = 5; j < strides; j += 5) k.put(['34.1', sinks + j], (j / 5) % 2 ? 'runA' : 'runB', from[0] - 4 + (off[0] - from[0] + 4) * (j / strides), from[1] + (off[1] - from[1]) * (j / strides), 0, 1, 'line')
  k.put(['34.2+', -RISES], 'crouch', off[0], off[1], 0, 1, 'line', { hip: [0, 23], lean: -0.6 })
  const pace = (i: number): number => PACE[0] - ((PACE[0] - PACE[1]) * (i - 1)) / (RISES - 1), all = sum(Array.from({ length: RISES }, (_, i) => pace(i + 1)))
  let gone = 0
  for (let i = 1; i < RISES; i++) {
    gone += pace(i) / all
    k.put(['34.2+', i - RISES], i < RISES - 4 ? 'guard' : 'catchBoth', off[0] + (f0[0] - off[0]) * gone, off[1] + (f0[1] - off[1]) * gone, f0[2] * gone, 1, 'line', { ...HANG, lean: -0.6 + 0.4 * gone })
  }
  // 34.2+ THE BARREL takes him in the air, its underside on his chest; he goes with that place of it, forward and down, for three frames.
  k.put('34.2+', 'catchBoth', f0[0], f0[1], f0[2], 1, 'line', HANG)
  took('34.2+', 'barrel', meets)
  for (const j of [1, 2]) { const f = chestFeet(k, 'catchBoth', 1, evenBarrelOn(c + j), HANG); k.put(['34.2+', j], 'catchBoth', f[0], f[1], f[2], 1, 'line', HANG) }
  // Both his shoes bite the helm's crest and it stops dead: from here he stands on the hull and goes where it goes, his arms locked round the barrel.
  k.ride(EVEN_CREST)
  k.put(['34.2+', 3], 'catchBoth', 0, 0, 0, 1, 'line', { ...BITES, stretch: 0.94, tremble: 1 })
  k.put(['34.2+', 6], 'catchBoth', 0, 0, 0, 1, 'out', { ...BITES, tremble: 0.6 })
  k.hold(['34.3', -7])
  // He sinks under it, his back bowed; 34.3 his legs drive straight and he heaves: the pivot tears.
  k.put(['34.3', -2], 'catchBoth', 0, 0, 0, 1, 'smooth', { ...BITES, hip: [4, 14], lean: -0.45, hands: [[38, 30, 10], [44, 22, 12]], stretch: 0.9 })
  k.put('34.3', 'heave', 0, 0, 0, 1, 'in', BITES)
  hit('34.3', 'block', evenHull(at('34.3'), PIVOT[0], PIVOT[1], PIVOT[2]))
  // From the frame after, the loose piece is in his fists, held at its middle before his chest. He turns once with it, seen as his figure
  // turning to the other side and back, and on 34.3+ both arms are thrown out after it as it leaves them.
  k.put(['34.3', TURNS_FROM], 'catchBoth', 0, 0, 0, 1, 'out', HELD)
  const half = Math.round((at('34.3+') - at('34.3') - TURNS_FROM) / 2)
  k.put(['34.3', TURNS_FROM + half], 'catchBoth', 0, 0, 0, -1, 'line', HELD)
  k.put(['34.3+', -1], 'catchBoth', 0, 0, 0, 1, 'line', HELD)
  k.put('34.3+', 'both', 0, 0, 0, 1, 'line', BITES)
  k.held(2)
  // His arms come down after it and he looks after it, on guard by the frame it is through the glass. Then he hops back off the crest, drawn up
  // small in the air, comes down on the deck behind it, sinks, and stands up into the spread stand the next bars begin on, on the bar line of 35.
  k.put(['34.3+', 9], 'hang', 0, 0, 0, 1, 'smooth', BITES)
  k.put(['34.4', 4], 'guard', 0, 0, 0, 1, 'smooth', BITES)
  const above = (when: When): V3 => { const n = fo(when), a = evenHull(n, EVEN_CREST[0], EVEN_CREST[1], EVEN_CREST[2]), b = evenHull(n, DECK[0], DECK[1], DECK[2]); return [a[0] - b[0], a[1] - b[1], a[2] - b[2]] }
  k.ride(DECK)
  const squat = above(['34.4', 6]), hop = above(['34.4', 11])
  k.put(['34.4', 6], 'crouch', squat[0], squat[1], squat[2], 1, 'smooth', BITES)
  k.put(['34.4', 11], 'tuck', hop[0] * 0.5, hop[1] * 0.5, hop[2] + 24, 1, 'out')
  k.put(['34.4', 17], 'crouch', 0, 0, 0, 1, 'in')
  k.put(['34.4', 21], 'crouch', 0, 0, 0, 1, 'out', { hip: [-2, 12], lean: -0.45, stretch: 0.9 })
  k.put('35.1', SPREADS, 0, 0, 0, 1, 'smooth')
}

const KEYS: readonly Key[] = lay(evenHull, (k) => bars33and34(k, bars31and32(k, bars29and30(k))), at)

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

/** The first and the one-past-last scene frame (53-bar cut) these keys answer for: from the bar line of 29 to the bar line of 35. His leap into
 *  the bar line, the frames after 28.4+, is theirs too (`EVEN_LEAP`): it is aimed at the leaned chin, so those frames are no longer the carried ones. */
export const EVEN_SPAN = { from: at('29.1'), to: at('35.1') } as const
/** The last frame of bar 28 the carried keys answer for. */
export const EVEN_LEAP = LEAP

/** His pose and place at a scene frame of the 53-bar cut (fractions allowed): bars 21 to 28 from the carried keys up to his leap of 28.4+, the
 *  leap and bars 29 to 34 from the new ones; null outside them. */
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

/** The ball of his palms in flight at a frame: where it is on the page (x, y, pixels over the floor), how far it has come (0 to 1) and the
 *  frame it lands. It leaves the place between his two palms and lands on the thigh plate on 33.4. Empty on every other frame. */
export function heroEvenShots(n: number): { x: number; y: number; z: number; u: number; lands: number }[] {
  const out: { x: number; y: number; z: number; u: number; lands: number }[] = []
  for (const s of shots) {
    if (n < s.leaves || n > s.lands) continue
    const p = sample(KEYS, s.leaves, evenHull)
    if (!p) continue
    const from = points(p).guard, u = (n - s.leaves) / (s.lands - s.leaves)
    out.push({ x: from[0] + (s.to[0] - from[0]) * u, y: from[1] + (s.to[1] - from[1]) * u, z: from[2] + (s.to[2] - from[2]) * u, u, lands: s.lands })
  }
  return out
}
/** The light between his palms, 0 to 1: it grows from 33.3 to the frame the ball leaves them and is gone three frames after. */
export function heroEvenGlow(n: number): number {
  const from = at('33.3'), leaves = at('33.4') - SHOT
  return n <= from ? 0 : n <= leaves ? (n - from) / (leaves - from) : unit(1 - (n - leaves) / 3)
}

/** THE LOOSE PIECE: the cannon's numbers by frame once it is torn off, for whoever draws it; null up to the frame of the tear (34.3) and from
 *  the bar line of 35. x, y: page pixels of the piece's middle; z: pixels of that middle over the floor; turn: radians, the way the muzzle
 *  points on the page seen from above, 0 toward page right, a quarter turn toward the page's top; tip: radians the muzzle is lifted above
 *  level, running on round the circle as it goes end over end; roll: radians about its own length; lit: 0 to 1, full on the frame after the
 *  tear, half on the next, out from the third.
 *  In his fists (the frame after the tear to 34.3+) its middle is GRIP before his feet at the height of his hands and goes round him once as he
 *  turns; from 34.3+ it flies in one line at the right glass at three times the pace it had in the turn, end over end. */
export function evenCannon(n: number): { x: number; y: number; z: number; turn: number; tip: number; roll: number; lit: number } | null {
  const tear = at('34.3'), goes = at('34.3+'), from = tear + TURNS_FROM
  if (n <= tear || n >= at('35.1')) return null
  const held = (f: number): V3 => {
    const seat = evenHull(f, EVEN_CREST[0], EVEN_CREST[1], EVEN_CREST[2]), round = 2 * Math.PI * unit((f - from) / (goes - from))
    return [seat[0] + GRIP * Math.cos(round), seat[1] - GRIP * Math.sin(round), seat[2] + ((HELD.hands![0][1] + HELD.hands![1][1]) / 2) * SCALE]
  }
  const b = evenBarrel(tear), lifted = b ? Math.atan2(b.mouth[2] - b.pivot[2], Math.hypot(b.mouth[0] - b.pivot[0], b.mouth[1] - b.pivot[1])) : 0
  if (n <= goes) {
    const round = 2 * Math.PI * unit((n - from) / (goes - from)), h = held(n)
    return { x: h[0], y: h[1], z: h[2], turn: Math.PI + round, tip: lifted * (1 - unit((n - tear) / (TURNS_FROM + 3))), roll: 0, lit: unit(1 - (n - tear - 1) / 2) }
  }
  const h = held(goes), pace = 3 * ((2 * Math.PI * GRIP) / (goes - from)), way: V3 = [GLASS[0] - h[0], GLASS[1] - h[1], GLASS[2] - h[2]], l = Math.hypot(way[0], way[1], way[2]), d = pace * (n - goes)
  return { x: h[0] + (way[0] / l) * d, y: h[1] + (way[1] / l) * d, z: h[2] + (way[2] / l) * d, turn: 3 * Math.PI, tip: TUMBLE * (n - goes), roll: 0, lit: 0 }
}

/** Every blow he lands in bars 29 and 30, by its place of the clock (frames of the 53-bar cut): for whoever draws a flash there. */
export const EVEN_CONTACTS: readonly Contact[] = contacts
/** The blows HE lands, each with the limb that lands and the point of the machine it lands on (the machine's own measures). */
export const EVEN_BLOWS: readonly { at: string; limb: Limb; point: readonly [number, number, number] }[] = blows
/** What strikes HIM in bars 31 and 32 and what he breaks with his body, by its place of the clock (frames of the 53-bar cut): the rocket on his
 *  forearms, the pillar he goes through, the sole on his back. For whoever draws a flash, a burst or a break there. */
export const EVEN_TAKEN: readonly { at: string; frame: number; by: 'rocket' | 'pillar' | 'sole' | 'barrel'; x: number; y: number; z: number }[] = struck

// ---- for the thin cells ----
interface State { limbs?: number; fist?: number; wear?: number; leftArmLow?: boolean; spent?: boolean }
interface Body {
  heroShape?: (pose: StandPose, state: State, out: DrawList) => void
  heroPlain?: (x: number, y: number, high: number, point: number, up: number) => StandPose
  heroCrater?: (frames: number, out: DrawList) => void
}
// His body is acting's kit, found by its place as the old cells find it: without that file this draws nothing and still says where he is.
const BODY_KIT = Object.values(import.meta.glob<Body>('./hero.ts', { eager: true }))[0] ?? {}

/** The hero layer of a frame of bars 21 to 34 of the 53-bar cut: `a.n` is the acted frame of that cut. */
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
/** Where he is in a frame of bars 21 to 34 of the 53-bar cut. */
export const spotHeroEven = (a: { n: number; stirs?: boolean }): { x: number; y: number; z: number } | null => heroEvenSpot(a.n, a.stirs)
