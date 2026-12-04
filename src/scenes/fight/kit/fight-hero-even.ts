// THE HERO UNDER THE SECOND CLOCK (the cut of 53 bars), from 21.1 on. Kept by the fight helper. BLOCKING of bars 29 and 30; bars 31 and on follow.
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
//
// WHO AIMS AT WHOM, as ever: whoever strikes aims at the other; the struck one reads nobody. In these two bars every blow is his and his place
// is found from a point of the machine (`evenHull`, below): the machine's own function where its owner's kit file is in the tree, and where it
// is not, a STAND-IN set to the figures its owner measured on its own body.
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
const DRIVEN = [13.2, 9.9, 7.1, 4.6, 2.8, 1.6, 0.6, 0.2] as const // the foothold of 29.1, pixels on each frame after contact (40 in all)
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
interface MachineKit { evenHull?: (clock: { at(name: string): number; today(frame: number): { frame: number } | null }, frame: number, fwd: number, left: number, up: number) => V3 }
const MACHINE_KIT = Object.values(import.meta.glob<MachineKit>('./machine-even.ts', { eager: true }))[0] ?? {}
/** Whether the points he aims at come from the machine's own kit (true) or from the stand-in of this file (false). */
export const EVEN_OWN_HULL: boolean = typeof MACHINE_KIT.evenHull === 'function'
/** A point of the machine's hull by its own measures (pixels ahead along the nose, to its left, up from the floor) on the page at a frame. */
export const evenHull: Hull = (frame, fwd, left, up) => {
  if (frame <= LEAP || !MACHINE_KIT.evenHull) return evenStandIn(frame, fwd, left, up)
  return MACHINE_KIT.evenHull({ at, today }, frame, fwd, left, up)
}
const on = (when: When, b: readonly [number, number, number]): V3 => evenHull(fo(when), b[0], b[1], b[2])

// ---- HIS POSES that the kit's moves do not have (each inside his length, 0.88 to 1.08, at his one size) ----
// The legs of a blow thrown in the air: they trail.
const HANG: Partial<StandPose> = { feet: [[-20, 10], [4, 2]], pitch: [0.7, 0.3] }

const contacts: Contact[] = []
const hit = (name: string, kind: Contact['kind'], p: V3): void => { contacts.push({ at: name, frame: at(name), kind, x: p[0], y: p[1], z: p[2] }) }
// Which limb lands on which place: for the print of the seven frames about a contact.
const blows: { at: string; limb: Limb; point: readonly [number, number, number] }[] = []

function bars29and30(k: Laid): void {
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
}

const KEYS: readonly Key[] = lay(evenHull, bars29and30, at)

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

/** The first and the one-past-last scene frame (53-bar cut) these keys answer for: from the bar line of 29 to the bar line of 31. His leap into
 *  the bar line, the frames after 28.4+, is theirs too (`EVEN_LEAP`): it is aimed at the leaned chin, so those frames are no longer the carried ones. */
export const EVEN_SPAN = { from: at('29.1'), to: at('31.1') } as const
/** The last frame of bar 28 the carried keys answer for. */
export const EVEN_LEAP = LEAP

/** His pose and place at a scene frame of the 53-bar cut (fractions allowed): bars 21 to 28 from the carried keys up to his leap of 28.4+, the
 *  leap and bars 29 and 30 from the new ones; null outside them. */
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

// ---- for the thin cells ----
interface State { limbs?: number; fist?: number; wear?: number; leftArmLow?: boolean; spent?: boolean }
interface Body {
  heroShape?: (pose: StandPose, state: State, out: DrawList) => void
  heroPlain?: (x: number, y: number, high: number, point: number, up: number) => StandPose
  heroCrater?: (frames: number, out: DrawList) => void
}
// His body is acting's kit, found by its place as the old cells find it: without that file this draws nothing and still says where he is.
const BODY_KIT = Object.values(import.meta.glob<Body>('./hero.ts', { eager: true }))[0] ?? {}

/** The hero layer of a frame of bars 21 to 30 of the 53-bar cut: `a.n` is the acted frame of that cut. */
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
/** Where he is in a frame of bars 21 to 30 of the 53-bar cut. */
export const spotHeroEven = (a: { n: number; stirs?: boolean }): { x: number; y: number; z: number } | null => heroEvenSpot(a.n, a.stirs)
