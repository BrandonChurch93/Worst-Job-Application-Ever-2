// THE HERO UNDER THE SECOND CLOCK (the cut of 53 bars), from 21.1 on. Kept by the fight helper. FIRST PASS: BLOCKING of bars 29 to 32.
// One function of the frame for the thin cells of the new sequences: `heroEvenAt` (his pose and place), `drawHeroEven` (the same handed to his
// body) and `spotHeroEven` (where he is, for the lens, the beams and the machine's aim). Frames are scene frames of the cut of 53 bars; places
// are written as bar and beat of that cut and asked of its clock (../clock/plan53). Nothing is kept from frame to frame.
//
// BARS 21 TO 28 (the lines and the power-up) are the 55-bar cut's bars 17 to 24, carried whole: a frame there is asked of the old keys
// (./fight-hero-keys.ts) on the same place of the music, and nothing of them is changed.
// THE STIRS of bars 24 to 26 are a trial behind a switch (below): off, nothing of the carried bars is touched.
// BARS 29 TO 32 are new keys, laid with the same tools (./fight-moves.ts) on the second clock. 29.1 is the flying uppercut as the carried bars
// lead into it, so the frame on the bar line is the frame the old keys have on their 25.1: the border is one frame of one track.
//
// WHO AIMS AT WHOM, as ever: whoever strikes aims at the other; the struck one reads nobody. Where HE strikes (29.1, 29.3+, the three of the
// flurry, 30.4, the heave of 32.4) his place is found from a point of the machine; where IT strikes (31.3, 32.3) his place is his own, written
// here. THE MACHINE HERE IS A STAND-IN (`evenHull`, below): where it stands and how its helm rears, gives and slides are PICKED by this file
// until the machine's owner names its own function for these bars; swapping it is one function. Every place marked PICKED may move with the
// rows: the line of 30.4, the gun of 31.4+ and the floor of bar 32.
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

// ---- THE STAND-IN MACHINE of bars 29 to 32 (PICKED; the machine's owner's function replaces it) ----
// Up to the bar line of 29 it is where the carried bars have it. From there: its helm REARS on the uppercut (the front of the hull lifts, hind feet
// planted), the kick into the eye knocks it back and it comes level on 29.4; each fist of the flurry knocks it back a notch; the two fists of 30.4 slide it back standing, along the line
// of his fists, three times as fast as the notches, until 30.4+.
const REAR = 120 // how high the eye is lifted at the top of the rear
const NOTCH = 14 // one notch back, taken in the two frames after a fist lands
const KICKED = 30 // how far the kick into the eye knocks it back, taken in the two frames after
const SLIDE = 21 // pixels a frame from 30.4 to 30.4+
const FLURRY = ['30.2+', '30.3', '30.3+'] as const
// The carried frame on the same place of the music (the bars both cuts play), or the frame of the bar line for a frame after it.
const carried = (frame: number): number => (today(Math.min(frame, at('29.1'))) ?? today(at('29.1'))!).frame
/** STAND-IN: the middle of its hull on the page at a frame of bars 21 to 32. It faces page-left. */
export function evenStand(frame: number): { x: number; y: number } {
  const s = machineStand(carried(frame))
  if (frame <= at('29.1')) return { x: s.x, y: s.y }
  let x = s.x + KICKED * unit((frame - at('29.3+')) / 2)
  for (const name of FLURRY) x += NOTCH * unit((frame - at(name)) / 2)
  x += SLIDE * Math.min(at('30.4+') - at('30.4'), Math.max(0, frame - at('30.4')))
  return { x, y: s.y }
}
// How far the rear lifts the eye at a frame: up fast from the frame after the uppercut, held, and down again so that it is level on 29.4.
function rear(frame: number): number {
  const a = at('29.1'), b = at('29.1+'), c = at('29.4') - 8, d = at('29.4')
  if (frame <= a || frame >= d) return 0
  if (frame < b) return REAR * (1 - (1 - (frame - a) / (b - a)) ** 3)
  if (frame <= c) return REAR
  return REAR * (1 - ((frame - c) / (d - c)) ** 2)
}
/** STAND-IN: a point of its hull by its own measures (pixels ahead along the nose, to its left, up from the floor) on the page at a frame. */
export const evenHull: Hull = (frame, fwd, left, up) => {
  if (frame <= at('29.1')) return machineHull(carried(frame), fwd, left, up)
  const s = evenStand(frame)
  // The lift is whole at the eye and nothing at the hind feet.
  return [s.x - fwd, s.y + left, up + rear(frame) * unit((fwd + 160) / (BODY.eye[0] + 160))]
}
const on = (when: When, b: readonly [number, number, number]): V3 => evenHull(fo(when), b[0], b[1], b[2])

// ---- HIS POSES that the kit's moves do not have (each inside his length, 0.88 to 1.08, at his one size) ----
// The legs of a blow thrown in the air: they trail.
const AIR: Partial<StandPose> = { feet: [[-40, 12], [-18, 4]], pitch: [0.9, 0.5] }
const HANG: Partial<StandPose> = { feet: [[-20, 10], [4, 2]], pitch: [0.7, 0.3] }
// Both fists drawn back at the ribs, in the air: the wind-up of the flurry, held from 29.4.
const FISTS_BACK: StandPose = { ...MOVES.windR, ...HANG, hands: [[-16, 36, 8], [-30, 50, 6]], grip: [1, 1] }
// Both fists together, thrown in the air, and their wind-up.
const BOTH: StandPose = { ...MOVES.both, ...AIR, grip: [1, 1] }
const BOTH_WIND: StandPose = { ...MOVES.bothWind, ...HANG, grip: [1, 1] }
// On his back under the foot: both hands and one shoe against it (the kit's `pressUp`, lying as he lay); then the arms straight: the heave.
const LAIN = MOVES.onBack.lean
const PRESS: Partial<StandPose> = { lean: LAIN }
const HEAVE: Partial<StandPose> = { lean: LAIN, hands: [[2, 62, 6], [16, 60, 8]], feet: [[30, 56], [34, 4]] }
// Up on one knee, both open palms raised at the knee plate.
const PALMS: Partial<StandPose> = { hands: [[30, 58, 8], [36, 68, 10]], grip: [0, 0] }

// ---- WHERE THE ROWS PUT HIM when he is struck (PICKED; the planners' places for the room) ----
const GUN2 = { x: 82, y: 987 } as const // the corner gun he is thrown onto on 31.4+
const DROP = 12 // how far the slab under him is driven down by the slam of 32.3 (PICKED: the wreck's owner has the number)

const contacts: Contact[] = []
const hit = (name: string, kind: Contact['kind'], p: V3): void => { contacts.push({ at: name, frame: at(name), kind, x: p[0], y: p[1], z: p[2] }) }
// Which limb lands on which place: for the print of the seven frames about a contact.
const blows: { at: string; limb: Limb; point: readonly [number, number, number] }[] = []

function bars29to32(k: Laid): void {
  // Where a limb of a move is on the page when the middle of his feet is on a place (the other way round from `feetFor`).
  const limbAt = (move: Parameters<Laid['feetFor']>[0], limb: Limb, place: V3, o: Partial<StandPose> = {}): V3 => {
    const f = k.feetFor(move, 1, limb, [0, 0, 0], o)
    return [place[0] - f[0], place[1] - f[1], place[2] - f[2]]
  }
  // AS CARRIED: the crouch of 28.3, held; on 28.4+ he is gone from it, low, left to right; 29.1 the flying uppercut lands under the open helm.
  const wake = points(heroAt(carried(at('28.4+')))!.pose).feet
  k.put('28.3', 'crouch', wake[0], wake[1], 0, 1, 'smooth')
  k.hold('28.4+')
  const chin = on('29.1', BODY.chin), u = k.feetFor('upper', 1, 'top', chin)
  k.put(['28.4+', 7], 'upWind', (wake[0] + u[0]) / 2, (wake[1] + u[1]) / 2, u[2] * 0.5, 1, 'in', { lean: -0.9 })
  k.strike('29.1', 'upper', u[0], u[1], u[2], 1, 3)
  hit('29.1', 'punch', chin)
  blows.push({ at: '29.1', limb: 'top', point: BODY.chin })
  // 29.1+ the machine rears; he rises up its front with the fist still high, and hangs at the top over beats 2 and 3, before the eye.
  const eye = on('29.3+', BODY.eye), kk = k.feetFor('kick', 1, 'shoe', eye)
  k.put('29.1+', 'upper', u[0] + 6, u[1], u[2] + 60, 1, 'line')
  k.put('29.2', 'upper', kk[0] - 60, kk[1], kk[2] - 30, 1, 'out')
  k.hold(['29.3+', -8])
  // 29.3+ at the top of the rear his right shoe goes into the eye.
  k.put(['29.3+', -6], 'kickWind', kk[0] - 50, kk[1], kk[2] - 10, 1, 'line')
  k.strike('29.3+', 'kick', kk[0], kk[1], kk[2], 1, 3)
  hit('29.3+', 'kick', eye)
  blows.push({ at: '29.3+', limb: 'shoe', point: BODY.eye })
  // 29.4 the forefeet come down; he hangs square before the helm as it comes level, both fists drawn back, held a beat and a half.
  const level = on('29.4', BODY.face), first = k.feetFor('airR', 1, 'fist', level)
  k.put('29.4', FISTS_BACK, first[0] - 12, first[1], first[2], 1, 'smooth')
  k.hold(['30.2+', -6])
  // 30.2+, 30.3, 30.3+: right, left, right on the helm plate, in the air; it gives a notch with each and he goes with it.
  const flurry: [string, StandPose | 'windR' | 'windL', 'airR' | 'airL'][] = [['30.2+', FISTS_BACK, 'airR'], ['30.3', 'windL', 'airL'], ['30.3+', 'windR', 'airR']]
  for (const [name, wind, blow] of flurry) {
    const face = on(name, BODY.face), f = k.feetFor(blow, 1, 'fist', face)
    k.put([name, -6], wind, f[0] - 12, f[1], f[2], 1, 'smooth')
    k.strike(name, blow, f[0], f[1], f[2], 1, 2)
    hit(name, 'punch', face)
    blows.push({ at: name, limb: 'fist', point: BODY.face })
  }
  // 30.4 both fists together into the helm; it slides back standing and he hangs where he struck, on guard.
  const face4 = on('30.4', BODY.face), b = k.feetFor(BOTH, 1, 'fist', face4)
  k.put(['30.4', -8], BOTH_WIND, b[0] - 14, b[1], b[2], 1, 'smooth')
  k.strike('30.4', BOTH, b[0], b[1], b[2], 1, 3)
  hit('30.4', 'punch', face4)
  blows.push({ at: '30.4', limb: 'fist', point: BODY.face })
  // 31.1 to 31.3: he hangs before it, on guard, facing it, while its foreleg is wound back (he is struck: the place is his own).
  const hung: V3 = [b[0] + 24, b[1], b[2]]
  k.put('30.4+', 'guard', hung[0], hung[1], hung[2], 1, 'out', HANG)
  k.hold(['31.3', -1])
  // 31.3 the swipe takes him across the body: from still he is gone on the next frame, at one even speed, low, spinning twice, to the gun.
  // (Laid by the MIDDLE of his body, so that on the frame of contact he is where he hung and only his pose has changed.)
  const struck = limbAt('guard', 'middle', hung, HANG), from = k.feetFor('rag', 1, 'middle', struck)
  k.put('31.3', 'rag', from[0], from[1], from[2], 1, 'line')
  hit('31.3', 'taken', struck)
  const gun = k.feetFor('rag', 1, 'middle', [GUN2.x + 36, GUN2.y - 4, 44])
  const FLIGHT = fo('31.4+') - fo('31.3'), SPINS = 2
  for (const d of [8, 16, 24, 32]) {
    const t = d / FLIGHT
    k.put(['31.3', d], 'rag', from[0] + (gun[0] - from[0]) * t, from[1] + (gun[1] - from[1]) * t, from[2] + (gun[2] - from[2]) * t, 1, 'line', {}, SPINS * t)
  }
  // 31.4+ he strikes the gun broadside and drops at its foot, on his back, his head to the gun.
  k.put('31.4+', 'rag', gun[0], gun[1], gun[2], 1, 'line', {}, SPINS)
  hit('31.4+', 'land', [GUN2.x, GUN2.y, 40])
  k.unwind(-SPINS)
  const lain = { x: GUN2.x + 96, y: GUN2.y - 6 }
  k.put(['31.4+', 8], 'onBack', lain.x, lain.y, 0, 1, 'in')
  // 32.1 he lies on his back under the raised foot, looking up, a beat and a half.
  k.hold(['32.3', -4])
  // 32.3 the slam: his two hands and one shoe meet the foot on the beat; on the two frames after, the slab under him is driven down and he with it.
  k.put('32.3', 'pressUp', lain.x, lain.y, 0, 1, 'in', PRESS)
  hit('32.3', 'taken', limbAt('pressUp', 'hands', [lain.x, lain.y, 0], PRESS))
  k.put(['32.3', 2], 'pressUp', lain.x, lain.y, -DROP, 1, 'line', PRESS)
  k.hold('32.4')
  // 32.4 he heaves: his arms go straight in three frames and the foot goes up off him.
  k.put(['32.4', 3], 'pressUp', lain.x, lain.y, -DROP, 1, 'out', HEAVE)
  hit('32.4', 'punch', limbAt('pressUp', 'hands', [lain.x, lain.y, -DROP], HEAVE))
  // 32.4+ he is up on one knee, both open palms raised at the knee plate; held over the bar line.
  k.put('32.4+', 'kneel', lain.x + 10, lain.y, -DROP, 1, 'smooth', PALMS)
  k.hold('33.1')
}

const KEYS: readonly Key[] = lay(evenHull, bars29to32, at)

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

/** The first and the one-past-last scene frame (53-bar cut) these keys answer for: from the bar line of 29 to the bar line of 33. */
export const EVEN_SPAN = { from: at('29.1'), to: at('33.1') } as const

/** His pose and place at a scene frame of the 53-bar cut (fractions allowed): bars 21 to 28 from the carried keys, bars 29 to 32 from the new
 *  ones; null outside them. */
export function heroEvenAt(n: number, stirs = false): HeroState | null {
  if (n < at('21.1') || n >= EVEN_SPAN.to) return null
  if (n < EVEN_SPAN.from) {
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

/** Every blow he lands or takes in bars 29 to 32, by its place of the clock (frames of the 53-bar cut): for whoever draws a flash there. */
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

/** The hero layer of a frame of bars 21 to 32 of the 53-bar cut: `a.n` is the acted frame of that cut. */
export function drawHeroEven(a: { n: number; stirs?: boolean }, out: DrawList): void {
  if (a.n < EVEN_SPAN.from) {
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
