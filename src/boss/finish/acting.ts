// The acting of the standing arrow in the power-up, the finishing blast and the last moment, as plain numbers.
// Everything is a pure function of the marks (view times at which a thing began) and the view time. No clock, no random.
import { CUE, SCENE, filmFrameNow } from '../film/cues'
import { walkSink } from './bed'
import { AURA, POWER_AURA, POWER_CRATER, POWER_PULSES, auraAt, craterSink, powerColumn, powerPulse, powerRings } from '../../cursor/act/aura'
import { lostPlaces, lyingHigh, lyingSpin, lyingTip } from '../../cursor/act/pain'
import { fightPoseAt } from '../fight/choreo'
import { slabCarry } from '../../arena/lava/slabs'
import { BREAKS } from '../look1/pose'
import { POSES, STAND, WALK, at, bodyAt, clamp01, feetFor, fromPage, inCubic, longArms, mixPose, outBack, outCubic, smooth, span, stepsBy, tilt, toPage, walkPose, type StandPose, type V3 } from '../../cursor/stand/rig'

// Where the middle of the figure's body is: page px and the height over the page. The page of the fight tells the stage, which brings the next page's arrow from there.
export { POSES, STAND, at, fromPage, longArms, mixPose, outBack, outCubic, smooth, span, toPage, type StandPose, type V3 } from '../../cursor/stand/rig'
// The power-up's column at a film frame, for whatever in the room answers it: the middle of its foot on the page, page px (the figure's feet, where the film has it stand), and how high its card stands over the floor there, px. It stands straight up and turns its flat side to the lens.
export const powerFoot = (): { x: number; y: number } => feetFor({ x: lostPlaces().home[0], y: lostPlaces().home[1] })
export const powerHigh = (frame: number): number => powerColumn(frame) * STAND.tip[1] * SCALE * POWER_AURA.card
export const bodyOf = (pose: StandPose): { x: number; y: number; z: number } => bodyAt(pose)

export interface FinishMarks {
  // The arms come out. The arrow starts to get up `LEAD` before, or at `stand` when it is given.
  arms?: number
  stand?: number
  // The charge begins: the hands go to the hip.
  charge?: number
  // The hands thrust the ball forward, toward the target, and hold it there until the beam leaves (`FIRE.ahead` before `fire` is what the film uses). On the live site, when the visitor lets go of a charged shot, give it the fire mark's own time: the hands then go forward at once, in the first frame after the release, and the beam leaves `FIRE.lead` after it. Left out (a plain click), the small shot plays as it always did, with no hold.
  thrust?: number
  // The blast is let go.
  fire?: number
  // The beam ends.
  end?: number
  // It sets off for the button.
  walk?: number
  // It falls to its knees.
  kneel?: number
  // The right fist starts to rise.
  fist?: number
  // The fist lands on the button: the press of Submit.
  press?: number
}

export interface FinishInput {
  // The view time, seconds.
  time: number
  // Where the tip of the lying arrow is when it gets up, page px.
  arrow: { x: number; y: number }
  // The power-up: when it gets up, and when the flame lets go and it lies down again. Without `end` it lets go `POWER.hold` after `at`.
  // `until`, when given, is the view time by which it must lie on the page again: the whole power-up is fitted between `at` and `until`, its moves played quicker so the fists are held for `POWER.held` at least. It takes the place of `end`.
  // `fists`, with `until`: the view time by which the fists are up; the moves are played at the pace that gives. `full`: the view time at which the flame is full; it builds from `fists` and is held full from then to the burst.
  power?: { at: number; end?: number; until?: number; fists?: number; full?: number } | null
  marks?: FinishMarks
  // How full the charge is now, 0 to 1, and how full it was when it was let go.
  charge?: number
  shot?: number
  // On the walk: where the middle of the feet is, how far it has walked in px, and 0 to 1 how much it is moving (1 when left out).
  walk?: { x: number; y: number; walked: number; pace?: number } | null
  // The Submit button as it lies on the ground: its middle, its width and the height of its top.
  button?: { x: number; y: number; w?: number; h?: number; top?: number } | null
  // Where the blast goes: the fallen boss. Without it the blast goes to the button, or to the right.
  target?: { x: number; y: number } | null
  // The figure's size during the power-up and the finish: `SCALE` when left out (1 is the cursor's own size).
  scale?: number
  // 0 to 1: the warm rim of ember light on the legs, the arms and the gloves. Left out, the figure has it from the end of the beam on (see `emberOf`).
  ember?: number
  tip?: number
  low?: number
  eye?: readonly [number, number, number]
  glare?: number
  room?: number
  glass?: number
  under?: number
  tear?: { x: number; y: number; size: number; k: number }
  fade?: Readonly<Record<string, number>>
}

export interface Fx {
  // The gold flame, 0 to 1 and a little over at the burst, and where it stands.
  aura: number
  burst: number
  // The ring of flame on the ground, 0 to 1.
  ring: number
  // How much of the flame's lamp falls on the room, and how much of its glow lies on the ground: 1 when left out. How much fuller the bodies of the licks are drawn: 0 when left out.
  lamp?: number
  ground?: number
  tall?: number
  // How much of the gold the power-up spills on the floor, the pane and the boss: 1 when left out.
  spill?: number
  full?: number
  // The gold crackle round the figure while it charges and fires, 0 to 1.
  crackle: number
  // The ball between the hands: its place, its size in px and how bright, 0 to 1.
  ball: { x: number; y: number; z: number; size: number; glow: number } | null
  // The beam: from the wrists, its heading on the page, how open it is (0 to 1), how full, and the seconds since it left the hands.
  // `keep` is the button the beam parts round: its middle, width and height on the page.
  beam: { x: number; y: number; z: number; aim: number; open: number; power: number; age: number; keep: { x: number; y: number; w: number; h: number } | null } | null
  // The skid of each shoe: from where it stood to where it stands, and how dark.
  skid: { x0: number; y0: number; x1: number; y1: number; k: number }[]
  // A wisp at each hand: where, how much, and its age in seconds.
  smoke: { x: number; y: number; z: number; k: number; age: number }[]
  // Dust: where, how old in seconds, how big.
  dust: { x: number; y: number; age: number; size: number }[]
  lens?: { low: number; eye: readonly [number, number, number]; glare: number }
  sky?: { low: number; eye: readonly [number, number, number] }
  under?: number
  // A strike of the film's power-up, 1 on its frame and gone `FILM_POWER.struck` frames on: hard white light from above, the shadow long behind.
  strike?: number
  // The gold light under the film's power-up, on the body from below and on the floor round the feet.
  below?: number
  tear?: { x: number; y: number; size: number; k: number }
  // The scuff each landed step left: page px, and how long.
  scuffs: { x: number; y: number; long: number }[]
}

export interface FinishState {
  // True while the figure is drawn: the ordinary arrow is hidden for as long.
  up: boolean
  pose: StandPose
  fx: Fx
  // The middle of the feet now, page px: where a walk starts from.
  feet: { x: number; y: number }
  // 0 to 1: how far the button is pressed down under the fist.
  press: number
}

// The figure's size when the fight gives none: with the close view (twice the film size) it stands about 210 film px tall, as in the approved pictures.
export const SCALE = 1.5
export const GETUP = 0.95
export const LEAD = 0
export const LIEDOWN = 0.8
// s in which the charge takes the figure over from the last pose of the film's fight.
export const TAKEN = 0.25
export const POWER = {
  hold: 3.4, // s from getting up to the burst when no end is given
  dip: [0.95, 1.22] as const, // s: the dip before the fists go up
  up: [1.22, 1.6] as const, // s: the fists go up
  burst: 0.5, // s from the burst to the start of lying down
  lead: 0.75, // s after getting up at which the flame starts to build
  held: 1.1, // s the fists are held when the power-up is fitted to `until`
  quickest: 0.55 // the moves are never played in less than this share of their own time, unless the window is shorter than they are
} as const
export const CHARGE = { sweep: 0.45, ball: 21, least: 0.25, aura: 0.3 } as const
// The film's charge is seen side-on to the line of fire, as the approved charging figure is: a wide lunge with the weight on the bent leg under the cup, a lean back, the cup held off the back edge at hip height, both arms out from behind the back edge and bent, smaller gloves with thinner fingers (`glove`, `slim`: shares of the standing figure's, eased in as the hands close and out as the beam opens) and a small ball with a body, drawn with the figure. `hip`: the pivot, less `sinks` as the ball grows; `lean`: at no charge and what a full ball adds; `feet`: the two soles; `cup`: the middle of what the hands hold; `roots`: where the arms leave the body, outline units; `apart`: how far each wrist is held off the middle line, one hand over the ball and one under it; `bend`: which way each elbow goes; `orb`: the ball's radius at no charge and at a full one, the figure's own px; `out`: how far its middle stands off the point between the palms, the way the palms face, so that the fingers curl round it and do not cross it; `least`: the size the ball of the site keeps while the film's own is drawn, so that all that reads it still finds it; `glow`: how bright the ball lights the hands and arms at no charge and at a full one.
export const FILM_CHARGE = { on: 1, glove: 0.6, slim: 0.8, hip: [-4, 22] as const, sinks: 3, lean: [0.16, 0.06] as const, feet: [-32, 30] as const, cup: [-62, 46, 6] as const, gape: 1.05, bear: 3.14, apart: 0, roll: -0.5, roots: [[0.3, 5.5], [0.3, 16.5]] as const, bend: [[-0.5, 0.85], [-0.5, -0.85]] as const, orb: [8.5, 10.5] as const, out: 1, least: 0.1, glow: [0.8, 1] as const } as const
// The film's hands, as looked up: at the charge the wrists are together and the heels of the palms joined, the hands open round the ball, the fingers spread and curled, the thumbs apart; at the fire both hands are pushed forward, wrists together, palms open to the target, the fingers spread and hooked. `charge` and `fire`: the fingers of each (see Cup in the rig). `lamp`: the light the beam's root throws on the palms once the ball has left: its radius in the figure's own px, how bright, and how far before the palms it stands.
export const FILM_HANDS = {
  charge: { fan: 1.2, thumb: 1, root: 0.35, tip: 0.55, in: 0.3, size: 1.2, long: 1.05, thin: 0.95 },
  fire: { fan: 2, thumb: 1.2, root: 0.15, tip: 0.4, in: 0.2, size: 1.3, long: 1.3, thin: 0.78 },
  lamp: [7, 1, 8] as const
} as const
export const FIRE = {
  coil: 7 / 60, // s the figure winds up before the thrust: seven frames
  lead: 0.2, // s after the mark at which the beam leaves the hands
  ahead: 0.6, // s before the fire mark at which the film's thrust starts
  reach: 0.3 - 7 / 60, // s the thrust with the ball takes, after the coil: out past the hold in `punch`, back to it in the rest
  punch: 4.5 / 60, // s the hands take to go out: under five frames
  arm: [38, 43] as [number, number], // px of the figure's own the near arm is long while the beam burns: its rest length is 43
  snap: 0.06, // s from the held thrust to the hands furthest out, as the beam leaves
  join: 0.05, // s after the beam leaves over which the harder shake takes the place of the held one: three frames, so no part of the pose starts anew at the mark
  back: 0.12, // s the held figure's plane takes to fall back from the blast: it starts from rest, so a frame's shutter never holds two figures
  swift: 0.65, // the share of the time before the beam that a thrust without a coil takes
  thrust: 0.2, // s after the mark at which the hands are furthest out
  settle: 0.48,
  open: 0.1, // s the beam takes to open
  first: 1 / 120, // s of its opening the beam has behind it on the frame it leaves, at the least: it is seen leaving on that frame, not one later
  shove: 38, // px a full blast shoves the figure back
  slide: 0.09, // s, the time constant of the skid of both feet as the beam kicks
  skid: 0.12, // the share of the shove that skid makes; the rest is given a step at a time
  kick: 0.035, // s the recoil takes to throw the figure back
  hold: [0.15, 0.4] as [number, number], // s after the beam leaves: until the first the place between the palms stays where the ball was while the recoil throws the body back, by the second the arms carry it with them again
  fight: 0.1, // s after the beam leaves at which it starts to fight its way forward again
  brace: 0.4, // s after the beam leaves at which it leans into it
  close: 0.32, // s the beam takes to die after its end
  tip: 0.2, // s after the end in which the figure tips forward
  caught: 0.32, // s after the end at which the front foot has caught it
  drop: 0.42, // s the shoulders and the arms take to fall after that
  smoke: 3.6, // s the hands smoke
  strain: 0.5, // tremble added to the held thrust by the time the beam leaves
  shiver: 1.8 // px the held hands shake by then
} as const
// The beam leaves `FIRE.lead` after the fire mark: the time the hands need to go forward. Where the thrust was held out before the mark, as in the film and on a blast the page knew was coming, the hands are there already and the beam leaves on the mark itself.
export const beamLead = (thrust: number | undefined, fire: number | undefined): number => (thrust !== undefined && fire !== undefined && fire - thrust >= FIRE.coil + FIRE.reach - 1e-6 ? 0 : FIRE.lead)
export const LAST = {
  sway: 0.1, // s it sways before the knees give
  land: 0.4, // s after the mark at which the knees land
  down: 0.68, // s after the mark at which it has settled on its knees
  breath: 0.6, // s one breath takes
  dip: 0.1, // s it dips before the fist goes up
  up: 0.42, // s after the fist mark at which the fist is high
  back: 0.3, // s before the press at which the fist draws back a last time
  blow: 0.14, // s the fist takes to come down
  follow: 0.1, // s after the fist lands in which the body is thrown down after it
  sag: 0.35, // s the body takes to sink over the fist after that
  // What a helper who sets the marks should leave between them: kneel to fist, fist to press.
  gaps: [1.3, 0.9] as const
} as const

const inQuad = (v: number): number => clamp01(v) * clamp01(v)
type Hands = StandPose['hands']
const moved = (h: Hands, by: (n: number) => V3): Hands => [0, 1].map((n) => { const d = by(n); return [h[n]![0] + d[0], h[n]![1] + d[1], h[n]![2] + d[2]] }) as unknown as Hands

const WIND: StandPose = { ...POSES.coil, hip: [0, 18], lean: 0.36, hands: [[-46, 33, 13], [-27, 15, 14]], stretch: 0.92, puff: 0.2 }
const PAST: StandPose = { ...POSES.aim, hip: [13, 23], lean: -0.22, hands: [[72, 35, 13], [75, 27, 14]], stretch: 1.05 }
const BRACE: StandPose = { ...POSES.fire, hip: [15, 22.5], lean: -0.32, hands: [[76, 35, 13], [78, 27, 14]] }
const TIPPED: StandPose = { ...POSES.fire, strain: 0.3, hip: [20, 21], lean: -0.47, hands: [[73, 28, 13], [75, 21, 14]], stretch: 1.02, puff: 0.1 }
const CAUGHT: StandPose = { ...POSES.spent, hip: [15, 17.5], lean: -0.34, hands: [[30, 12, 9], [52, 11, 9]], feet: [[-37, 0], [35, 0]], stretch: 0.93, strain: 0.1 }
const EASED: StandPose = { ...POSES.spent, feet: [[-22, 0], [22, 0]] }

// The back foot gives ground a step at a time: when each begins, s after the beam leaves, and its share of the ground given that way.
// What the film's camera shows of the figure under the beam, s after the beam leaves. `cuts`: where the film cuts while the beam burns (its frames 9864, 9930 and 9979; the beam leaves on 9838). `feet`: the spans in which the lens shows the feet: the first two views, and not again while the beam burns. A step that is seen has landed `land` before the cut that hides the feet; the shudder is at its strongest until `hot`.
export const SEEN = { cuts: [26 / 60, 92 / 60, 141 / 60] as const, feet: [[0, 92 / 60]] as const, land: 0.11, hot: 0.38 } as const
// The shudder of the whole figure across the beam: `hz` a second, `tip` of the rise at its strongest, `arms` px of the hands; `calm` is its share once the figure is braced, `hit` what each break of the boss adds, dying in `dies` s.
export const SHUDDER = { hz: 13.5, tip: 0.011, arms: 0.4, calm: 0.65, hit: 0.5, dies: 0.22, most: 1.3 } as const
// No step lies across a cut: the first is in the first view, the second and the third in the second, the fourth where the figure is not seen.
export const GIVE = { at: [0.02, 0.45, 0.91, 1.55] as const, part: [0.27, 0.26, 0.24, 0.23] as const, creep: [0.1, 0.28, 0.34, 0.36] as const, step: 0.17, lift: 9, dip: 3.5, sag: 0.18 } as const
function given(pushed: number): { done: number; ahead: number; lift: number; bent: number; dip: number } {
  let done = 0
  let ahead = 0
  let lift = 0
  let bent = 0
  let dip = 0
  for (let k = 0; k < GIVE.at.length; k++) {
    const up = GIVE.at[k]! + GIVE.creep[k]!
    const u = smooth(span(pushed, GIVE.at[k]!, up))
    const v = span(pushed, up, up + GIVE.step)
    const held = u * (1 - smooth(v))
    done += GIVE.part[k]! * u
    ahead += GIVE.part[k]! * held
    bent += k === 0 ? 0 : held
    lift += v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0
    const d = span(pushed, up + GIVE.step - 0.02, up + GIVE.step - 0.02 + GIVE.sag)
    dip += d > 0 && d < 1 ? Math.sin(Math.PI * Math.sqrt(d)) : 0
  }
  return { done, ahead, lift, bent, dip }
}
function thrustOf(m: FinishMarks): { coil: number; reach: number } {
  const room = m.fire !== undefined ? m.fire + FIRE.lead - m.thrust! : FIRE.coil + FIRE.reach
  const coil = room >= FIRE.coil + FIRE.reach - 1e-6 ? FIRE.coil : 0
  return { coil, reach: coil > 0 ? FIRE.reach : Math.max(0.05, FIRE.swift * room) }
}
const none = (): Fx => ({ aura: 0, burst: 0, ring: 0, crackle: 0, ball: null, beam: null, skid: [], smoke: [], dust: [], scuffs: [] })

// The film's get-up: one arm comes out first. Its open hand is set on the floor beside the body, the arm shakes under the weight, the hand closes to a fist as it pushes the arrow up, and the other arm comes out as the figure stands. Shares of the get-up's own time; `hand`: where the hand is set, in the lying figure's plane; `px`: the shake.
export const PUSH = { hand: [38, 30, 2] as const, set: 0.3, opens: [0.2, 0.3], bears: 0.1, fist: [0.45, 0.75], off: [0.72, 0.92], px: 1.5, hz: 21, legs: [0.5, 0.9], turns: [0.4, 0.9], lifts: [0.4, 0.96], stands: [0.8, 1.05] } as const
function pushUp(t: number, now: number): StandPose {
  const low = mixPose(mixPose(POSES.lying, POSES.set, outBack(span(t, 0, 0.22))), { ...POSES.set, hip: [0, 25], stretch: 0.92, rise: 0.06 }, smooth(span(t, 0.2, 0.4)))
  const high = mixPose(low, { ...POSES.ready, arms: 0, hip: [0, 35], stretch: 1.06, rise: 1.08, lean: -0.02 }, smooth(span(t, PUSH.lifts[0], PUSH.lifts[1])))
  const base = mixPose(high, POSES.ready, smooth(span(t, PUSH.stands[0], PUSH.stands[1])))
  const set = smooth(span(t, 0, PUSH.set))
  const open = smooth(span(t, PUSH.opens[0], PUSH.opens[1]))
  const off = smooth(span(t, PUSH.off[0], PUSH.off[1]))
  const fist = smooth(span(t, PUSH.fist[0], PUSH.fist[1]))
  const a = STAND.rise * base.rise
  const load = smooth(span(t, PUSH.set, PUSH.set + PUSH.bears)) * (1 - off)
  const shake = PUSH.px * load * Math.sin(now * Math.PI * 2 * PUSH.hz) * (0.6 + 0.4 * Math.sin(now * 53))
  const down: [number, number, number] = [PUSH.hand[0] + shake, PUSH.hand[1] * Math.cos(a) + PUSH.hand[2] * Math.sin(a), PUSH.hand[2] * Math.cos(a) - PUSH.hand[1] * Math.sin(a)]
  const up = base.hands[1]
  return {
    ...base, legs: base.legs * smooth(span(t, PUSH.legs[0], PUSH.legs[1])), arms: Math.max(base.arms, set), each: [base.arms, 1],
    hands: [base.hands[0], [down[0] + (up[0] - down[0]) * off, down[1] + (up[1] - down[1]) * off, down[2] + (up[2] - down[2]) * off]],
    grip: [base.grip[0], Math.max(1 - open, fist) + (base.grip[1] - Math.max(1 - open, fist)) * off], strain: Math.max(base.strain, load),
    lean: base.lean + 0.05 * load * Math.sin(now * Math.PI * 2 * PUSH.hz * 0.5)
  }
}

// The figure turned in its own plane about the tip of the arrow, by `a` radians: the lying figure lies as the beaten arrow lay. `by` is how far the feet's middle moves for it, in the plane.
function swung(p: StandPose, a: number): { pose: StandPose; by: [number, number] } {
  if (a === 0) return { pose: p, by: [0, 0] }
  const c = Math.cos(a)
  const s = Math.sin(a)
  const r = (x: number, y: number): [number, number] => [p.hip[0] + (x - p.hip[0]) * c - (y - p.hip[1]) * s, p.hip[1] + (x - p.hip[0]) * s + (y - p.hip[1]) * c]
  const vx = STAND.tip[0] - p.hip[0]
  const vy = STAND.tip[1] - p.hip[1]
  const pose: StandPose = { ...p, lean: p.lean + a, hands: [[...r(p.hands[0][0], p.hands[0][1]), p.hands[0][2]], [...r(p.hands[1][0], p.hands[1][1]), p.hands[1][2]]], feet: [r(p.feet[0][0], p.feet[0][1]), r(p.feet[1][0], p.feet[1][1])] }
  return { pose, by: [vx - (vx * c - vy * s), vy - (vx * s + vy * c)] }
}

const plain = (p: StandPose): StandPose => {
  const { flame: _, ...rest } = p
  return rest
}

function getUp(t: number): StandPose {
  const a = mixPose(POSES.lying, POSES.set, outBack(span(t, 0, 0.22)))
  const b = mixPose(a, { ...POSES.set, hip: [0, 25], stretch: 0.92, rise: 0.06 }, smooth(span(t, 0.2, 0.4)))
  const c = mixPose(b, { ...POSES.ready, arms: 0, hip: [0, 35], stretch: 1.06, rise: 1.08, lean: -0.02 }, outCubic(span(t, 0.4, 0.68)))
  return mixPose(c, POSES.ready, smooth(span(t, 0.62, GETUP)))
}

function lieDown(from: StandPose, t: number): StandPose {
  const a = mixPose(from, { ...POSES.ready, arms: 0, rise: 1.05, hip: [0, 34], lean: 0, stretch: 1.03 }, smooth(span(t, 0, 0.26)))
  const b = mixPose(a, { ...POSES.set, stretch: 0.93 }, inCubic(span(t, 0.2, 0.52)))
  const c = mixPose(b, { ...POSES.set, stretch: 1.03 }, smooth(span(t, 0.52, 0.62)))
  return mixPose(c, POSES.lying, smooth(span(t, 0.58, LIEDOWN)))
}

const breathe = (p: StandPose, time: number, much = 1): StandPose => {
  const b = Math.sin(time * 2.6)
  return { ...p, hip: [p.hip[0], p.hip[1] + 0.7 * b * much], stretch: p.stretch + 0.008 * b * much }
}

function handsMid(p: StandPose): V3 {
  return [(p.hands[0][0] + p.hands[1][0]) / 2, (p.hands[0][1] + p.hands[1][1]) / 2, (p.hands[0][2] + p.hands[1][2]) / 2 + 3]
}

// The knees stay `clear` px off the button's near end (its dark rim is about 19 px); the fist lands `on` px in from that end, at most `reach` px ahead of the feet.
// `hand`: how far short of the button's near end a hanging hand stays while the figure walks up to it and stands there.
export const KNEEL = { clear: 36, on: 27, reach: 60, below: 6, hand: 10 } as const
const fistX = (button: { x: number; w?: number }, feetX: number, scale = SCALE): number => Math.min(feetX + KNEEL.reach * scale, button.x - (button.w ?? 110) / 2 + KNEEL.on)

// Where the feet's middle should be for the fist to land on the button: before its near end, never on it.
export function kneelSpot(button: { x: number; y: number; w?: number }, scale = SCALE): { x: number; y: number } {
  return { x: button.x - (button.w ?? 110) / 2 - KNEEL.clear * scale, y: button.y + KNEEL.below * scale }
}

// The ember rim on the rubber: what the fight says, or by itself from the end of the beam on, when the ground under the figure is burnt.
export function emberOf(i: FinishInput): number {
  if (i.ember !== undefined) return clamp01(i.ember)
  const end = i.marks?.end
  return end === undefined ? 0 : smooth(span(i.time - end, 0, 0.5))
}

// How a power-up is laid out in time, in seconds after `at`: `quick` is the share of their own time its moves take (1 as written), `end` is when the flame lets go, `over` is when it lies on the page again.
export function powerPlan(pw: { at: number; end?: number; until?: number; fists?: number }): { quick: number; end: number; over: number } {
  const tail = POWER.burst + LIEDOWN
  if (pw.until === undefined) {
    const end = (pw.end ?? pw.at + POWER.hold) - pw.at
    return { quick: 1, end, over: end + tail }
  }
  const whole = Math.max(0.3, pw.until - pw.at)
  const moves = POWER.up[1] + tail
  const quick = pw.fists !== undefined ? Math.min(1, Math.max(0.1, (pw.fists - pw.at) / POWER.up[1])) : Math.min(1, Math.max((whole - POWER.held) / moves, Math.min(POWER.quickest, whole / moves)))
  return { quick, end: whole - tail * quick, over: whole }
}

// The film's power-up, on top of the pose: one foot is lifted in the dip and driven in as the fists go up, the stance widens, the fists shake and pump as the flame builds, the body swells and leans back; after the burst the arms stay open for `open`, then the let-go is hurried so the limbs are gone by ROUND2. px, seconds, beats a second. `lamp`, `ground`: the shares of the flame's lamp and of its glow on the ground that are left in the dark room. `full`: how much fuller its licks are drawn. `stands`: seconds from POWERUP, as the fists go up, to the flame standing full.
export const FILM_POWER = { wash: 0.1, sides: 0, veil: 0.9, beat2: 0.7, lit: 0.5, struck: 3, rising: [0.5, 0.75, 1] as const, below: [0.5, 0.5] as const, lift: 20, wide: 8, sink: 4, dies: 0.14, shake: 3.6, pump: 6, beat: 3.1, swell: 0.05, back: 0.08, lamp: 0.09, ground: 0.1, full: 0.8, tall: 0, spill: 0.35, low: 0, rim: 0.07, pool: 0.25, open: 0.2, crouch: 0.125, bursts: 0.035, settles: 0.2, over: 0.2, kick: 0.22, twice: [5, 11] as const, flash: 2, gold: [0.55, 43, 62] as const, flies: [3, 14, 0.14, -0.45] as const } as const
function driven(pose: StandPose, t: number, now: number, held: number): StandPose {
  const F = FILM_POWER
  const up = span(t, POWER.dip[0], POWER.up[0])
  const lift = Math.sin(Math.PI * up) * (t < POWER.up[0] ? 1 : 0)
  const set = smooth(span(t, POWER.dip[0], POWER.up[0] + 0.05))
  const jolt = t >= POWER.up[0] ? Math.exp(-(t - POWER.up[0]) / F.dies) : 0
  const much = 0.25 + 0.75 * held
  const beat = Math.sin(now * Math.PI * 2 * F.beat)
  const on = t >= POWER.up[1] ? 1 : 0
  const hands = pose.hands.map((h, n) => [h[0] + on * F.shake * much * Math.sin(now * 139 + n * 2.1), h[1] + on * (F.pump * held * beat + F.shake * much * Math.sin(now * 167 + n * 1.3)), h[2]]) as unknown as StandPose['hands']
  return {
    ...pose, hands,
    feet: [[pose.feet[0][0] - 0.5 * F.wide * set, pose.feet[0][1]], [pose.feet[1][0] + F.wide * set, pose.feet[1][1] + F.lift * lift]],
    hip: [pose.hip[0], pose.hip[1] - F.sink * jolt],
    stretch: pose.stretch + on * F.swell * held * (0.6 + 0.4 * beat),
    lean: pose.lean - on * F.back * held,
    strain: Math.min(1, pose.strain + on * 0.5 * held)
  }
}

// The power-up's pose flung open: the burst's, and in the film what each strike throws it toward.
const OPEN: StandPose = { ...POSES.power, hip: [0, 33], stretch: 1.09, hands: [[-52, 70, 6], [54, 72, 6]], puff: 0.8, tremble: 0.2 }

let launched: { x: number; y: number } | null = null

function powerUp(i: FinishInput, feet: { x: number; y: number }): FinishState | null {
  const pw = i.power
  if (!pw) return null
  const plan = powerPlan(pw)
  const end = plan.end
  const now = i.time - pw.at
  if (now < 0 || now >= plan.over) return null
  // The moves run on their own time; the hold between them runs on the view's.
  const film = filmFrameNow()
  if (film !== null && film >= CUE.ROUND2 + AURA.lasts) return null
  const late = film === null || pw.fists === undefined ? 0 : Math.max(0, (CUE.POWERUP - 1 - film) / SCENE.fps + now - (pw.fists - pw.at))
  const acted = now - late
  const t = acted / plan.quick
  let pose = film === null ? getUp(t) : pushUp(t, acted)
  pose = mixPose(pose, POSES.powerDip, smooth(span(t, film === null ? POWER.dip[0] : Math.min(POWER.dip[0], POWER.dip[1] - FILM_POWER.crouch / plan.quick), POWER.dip[1])))
  pose = mixPose(pose, POSES.power, outBack(span(t, POWER.up[0], POWER.up[1]), 2.2))
  const build = pw.full === undefined ? smooth(span(now, POWER.lead * plan.quick, end)) : smooth(span(now, (pw.fists ?? pw.at + POWER.lead * plan.quick) - pw.at, Math.min(end, pw.full - pw.at)))
  const held = span(acted, POWER.up[1] * plan.quick, end)
  if (t >= POWER.up[1]) pose = { ...pose, tremble: 0.15 + 0.5 * held, hip: [0, pose.hip[1] - 2.5 * held], puff: 0.35 + 0.3 * held }
  if (film !== null) pose = mixPose(driven(pose, t, acted, held), OPEN, FILM_POWER.beat2 * powerPulse(film) * (film >= CUE.POWERUP ? 1 : 0))
  const laid = film === null ? 0 : 1 - smooth(span(t, PUSH.turns[0], PUSH.turns[1]))
  const lay = swung(pose, -lyingSpin() * laid)
  pose = lay.pose
  const fx = none()
  if (i.low && i.eye) fx.sky = { low: i.low, eye: i.eye }
  fx.ring = 1
  if (film !== null) {
    fx.lamp = FILM_POWER.lamp + FILM_POWER.lit * powerPulse(film)
    fx.strike = POWER_PULSES.reduce((m, p, i) => Math.max(m, film >= p && film < p + FILM_POWER.struck ? FILM_POWER.rising[i]! * (1 - (film - p) / FILM_POWER.struck / 2) : 0), 0)
    fx.below = FILM_POWER.below[0] + FILM_POWER.below[1] * powerPulse(film)
    fx.ground = FILM_POWER.ground
    fx.full = FILM_POWER.full
    fx.tall = FILM_POWER.tall
    fx.spill = FILM_POWER.spill
  }
  const u = (now - end) / plan.quick
  if (u < 0 && film === null) fx.aura = 0.12 + 0.88 * build
  else if (u < 0) {
    const s = (film! - CUE.POWERUP) / SCENE.fps
    const F = FILM_POWER
    fx.aura = (1 + F.over * (1 - smooth(span(s, F.bursts, F.settles)))) * outCubic(span(s, -1 / SCENE.fps, F.bursts))
    fx.burst = F.kick * Math.sin(Math.PI * span(s, -0.25 / SCENE.fps, F.settles))
  }
  else {
    // The burst: everything flung open for a moment, then let go.
    if (film === null) {
      pose = mixPose(pose, OPEN, outCubic(span(u, 0, 0.12)))
      pose = mixPose(pose, POSES.ready, smooth(span(u, 0.2, POWER.burst)))
      pose = lieDown(pose, u - POWER.burst)
    }
    fx.aura = film === null ? 1 - smooth(span(u, 0.1, 0.75)) : 1
    fx.burst = film === null && u < 0.6 ? u / 0.6 : 0
    const ring = film === null ? null : auraAt(film)
    if (ring && ring.k > fx.aura) {
      fx.aura = ring.k
      fx.burst = FILM_POWER.rim
      fx.ring = 0
      fx.tall = FILM_POWER.low
      fx.ground = FILM_POWER.pool
    }
  }
  const big = 1 + ((i.scale ?? SCALE) - 1) * clamp01(pose.legs)
  const lain = laid > 0 ? feetFor({ x: lyingTip()[0], y: lyingTip()[1] }) : feet
  const shown: StandPose = { ...at(pose, feet.x + (lain.x - feet.x) * laid + lay.by[0] * big, feet.y + (lain.y - feet.y) * laid - lay.by[1] * big, laid > 0 ? lyingHigh() * laid : 0), scale: big, tip: (i.tip ?? 0) * (film === null ? 1 : clamp01(pose.rise)) }
  if (film !== null && film >= CUE.POWERUP && film <= CUE.ROUND2) launched = { x: feet.x, y: feet.y }
  const flown = film === null ? 0 : smooth(span(film - CUE.ROUND2, 0, FILM_POWER.flies[0])) * (1 - smooth(span(film - CUE.ROUND2, FILM_POWER.flies[0], AURA.lasts)))
  if (film !== null && film >= CUE.POWERUP && film < CUE.ROUND2 + FILM_POWER.flies[0] && laid <= 0) shown.ground = -craterSink(film) * (1 - flown)
  if (flown > 0) {
    shown.ground += FILM_POWER.flies[1] * flown
    shown.rise = pose.rise + FILM_POWER.flies[2] * flown
    shown.lean = pose.lean + FILM_POWER.flies[3] * flown
  }
  if (film !== null && fx.aura > 0) {
    const n = film - CUE.POWERUP
    const stands = fx.ring > 0.5
    const F = FILM_POWER
    shown.flame = {
      k: fx.aura,
      burst: stands && n >= 0 ? 1 - smooth(span(n, F.twice[0], F.twice[1])) : 0,
      flash: stands && n >= 0 ? Math.max(0, 1 - n / F.flash) : 0,
      rim: stands ? Math.min(1, fx.aura) * (F.gold[0] + (1 - F.gold[0]) * (1 - smooth(span(n, F.gold[1], F.gold[2])))) : 0,
      wash: F.wash,
      sides: F.sides,
      veil: F.veil,
      grown: u < 0 ? outCubic(span(n / SCENE.fps, 0, F.settles)) : 1,
      back: launched && film > CUE.ROUND2 ? [launched.x - feet.x, launched.y - feet.y] : undefined,
      column: stands || film < CUE.ROUND2 + POWER_AURA.ends ? powerColumn(film) : 0,
      rings: powerRings(film)
    }
  }
  return { up: true, pose: shown, fx, feet, press: 0 }
}

// The film's floor is nine slabs that heave, lift and tilt: how high it stands over a place of the page at a film frame, px.
export function floorHigh(x: number, y: number, frame: number): number {
  let px = x, py = y
  for (let n = 0; n < 2; n++) {
    const a = slabCarry(px, py, frame)
    px += x - a.x - 960
    py += y - 540 + a.y
  }
  return slabCarry(px, py, frame).z
}

// On the floor the figure rides its slab; in the air it is free. The fight's own poses are left as they come: the fight lifts what it plants. `from`, `free`: px of the lower sole over the floor between which it lets go.
export const RIDE = { from: 2, free: 40 } as const
function ridden(s: FinishState): FinishState {
  const film = filmFrameNow()
  if (film === null || !s.up) return s
  if (film >= CUE.ROUND2 && film < CUE.ARMS && fightPoseAt(film)) return s
  const floor = floorHigh(s.pose.x, s.pose.y, film)
  const sole = s.pose.ground + (s.pose.scale ?? 1) * Math.min(s.pose.feet[0][1], s.pose.feet[1][1]) * clamp01(s.pose.legs) * Math.sin(tilt(s.pose))
  const up = floor * (1 - smooth(span(sole, RIDE.from, RIDE.free)))
  const raised = <T extends { z: number }>(o: T): T => ({ ...o, z: o.z + up })
  return { ...s, pose: { ...s.pose, ground: s.pose.ground + up, floor }, fx: { ...s.fx, ball: s.fx.ball && raised(s.fx.ball), beam: s.fx.beam && raised(s.fx.beam), smoke: s.fx.smoke.map(raised) } }
}

// What the figure looks like and what burns round it at one moment.
export const finishState = (i: FinishInput): FinishState => ridden(stateOf(i))

function stateOf(i: FinishInput): FinishState {
  const home = feetFor(i.arrow)
  const m = i.marks ?? {}
  const t = i.time
  const sc = i.scale ?? SCALE
  const tip = i.tip ?? 0
  const rise0 = m.arms === undefined ? undefined : m.stand ?? m.arms - LEAD
  if (rise0 === undefined || t < rise0) {
    const film = filmFrameNow()
    const fought = film !== null && film >= CUE.ROUND2 && film < CUE.ARMS ? fightPoseAt(film) : null
    if (fought) return { up: true, pose: { ...fought, scale: fought.scale ?? sc, tip: fought.tip ?? tip, ...(fought.flame ? { flame: { ...fought.flame, low: 1 } } : {}) }, fx: none(), feet: { x: fought.x, y: fought.y }, press: 0 }
    const p = powerUp(i, home)
    if (p) return p
    return { up: false, pose: at(POSES.lying, home.x, home.y), fx: none(), feet: home, press: 0 }
  }
  const fx = none()
  if (i.low && i.eye) fx.lens = { low: i.low, eye: i.eye, glare: i.glare ?? 0 }
  if (i.under) fx.under = i.under
  if (i.tear) fx.tear = i.tear
  const shot = clamp01(i.shot ?? i.charge ?? 1)
  // The rise plays under whatever follows it. A blast let go before it is over quickens what is left of it to end as the beam leaves.
  let risen = t - rise0
  const lead = beamLead(m.thrust, m.fire)
  if (m.fire !== undefined && t >= m.fire && m.fire - rise0 < GETUP) risen = lead > 0 ? m.fire - rise0 + ((t - m.fire) / lead) * (GETUP - (m.fire - rise0)) : GETUP + t - m.fire
  const ended = filmFrameNow() === null ? null : fightPoseAt(CUE.ARMS - 1)
  const last = ended ? plain(ended) : null
  const taken = smooth(span(risen, 0, TAKEN))
  const rising = last ? mixPose(last, POSES.ready, taken) : getUp(risen)
  let pose = breathe(rising, t, smooth(span(risen, GETUP, GETUP + 0.5)))
  let feet = last ? { x: last.x + (home.x - last.x) * taken, y: last.y + (home.y - last.y) * taken } : { ...home }
  let press = 0
  let orbed = 0

  if (m.charge !== undefined && t >= m.charge) {
    const c = t - m.charge
    const share = m.fire !== undefined && t >= m.fire ? shot : clamp01(i.charge ?? 0)
    const reach: StandPose = { ...POSES.ready, hands: [[-30, 40, 8], [44, 42, 8]], hip: [0, 32], lean: -0.14 }
    const grown = smooth(span(c, 0.22, CHARGE.sweep + 0.25))
    const sunk = share * grown
    let cup = mixPose(POSES.charge0, POSES.charge1, share)
    cup.tremble = 0.1 + 0.75 * share
    const filmed = FILM_CHARGE.on > 0 && filmFrameNow() !== null
    cup.hip = [cup.hip[0], cup.hip[1] - 8 * sunk]
    cup.lean += 0.08 * sunk
    cup.stretch -= 0.04 * sunk
    cup.feet = [[cup.feet[0][0] - 7 * sunk, 0], [cup.feet[1][0] + 6 * sunk, 0]]
    if (filmed) {
      const F = FILM_CHARGE
      const held: V3 = [F.cup[0], F.cup[1] - F.sinks * sunk, F.cup[2]]
      cup = { ...cup, hip: [F.hip[0], F.hip[1] - F.sinks * sunk], lean: F.lean[0] + F.lean[1] * sunk, feet: [[F.feet[0], 0], [F.feet[1], 0]], hands: [held, held], gape: F.gape, bear: F.bear }
    }
    cup.strain = clamp01(cup.strain + 0.4 * sunk)
    pose = mixPose(pose, reach, smooth(span(c, 0, 0.1)))
    pose = mixPose(pose, cup, outBack(span(c, 0.08, CHARGE.sweep), 1.3))
    const busy = smooth(span(c, 0.3, 0.75))
    const shake = (0.3 + 2.4 * share) * busy
    pose.hands = moved(pose.hands, (n) => [
      shake * Math.sin(t * 53 + n * 1.9) + 1.7 * busy * Math.cos(t * 5.5 + n * Math.PI),
      0.7 * shake * Math.sin(t * 61 + n * 2.3 + 1) + 1.7 * busy * Math.sin(t * 5.5 + n * Math.PI),
      0
    ])
    pose.grip = [clamp01(pose.grip[0] + 0.3 * busy * Math.sin(t * 9)), clamp01(pose.grip[1] + 0.3 * busy * Math.sin(t * 9 + 2.4))]
    const fired = m.fire !== undefined ? t - m.fire : -1
    const held = m.thrust !== undefined ? t - m.thrust : -1
    if (fired < lead) {
      const hot = fired >= 0 ? 1 + 0.5 * (fired / lead) : 1
      const pulse = 1 + 0.05 * Math.sin(t * 31) * share
      const site = sc * CHARGE.ball * (CHARGE.least + (1 - CHARGE.least) * share) * grown * pulse
      const size = filmed ? FILM_CHARGE.least + (site - FILM_CHARGE.least) * (fired >= 0 ? smooth(fired / lead) : 0) : site
      orbed = grown
      let steady: Hands | null = null
      if (held >= 0) {
        // The ball goes forward with both hands and is held there: the beam leaves from in front of the figure.
        // With less room than the coil and the thrust take (the visitor's own release: the mark is the fire mark itself), there is no coil: the hands go forward at once, in the first frame, and are there before the beam leaves.
        const { coil, reach } = thrustOf(m)
        const punch = Math.min(FIRE.punch, reach * 0.6)
        if (coil > 0) pose = mixPose(pose, WIND, smooth(span(held, 0, coil)))
        const out = mixPose(coil > 0 ? PAST : mixPose(POSES.aim, PAST, 0.35), POSES.aim, smooth(span(held, coil + punch, coil + reach)))
        pose = mixPose(pose, out, coil > 0 ? span(held, coil, coil + punch) : outCubic(span(held, 0, punch)))
        // Held out, the arms shake harder the nearer the beam is: nothing until the hands are there, the most as it leaves.
        const near = span(held, coil + reach, FIRE.ahead) ** 2
        pose.tremble = 0.1 + (0.75 - 0.3 * smooth(span(held, 0, coil + reach))) * share + FIRE.strain * near
        const long = smooth(span(held, coil + punch, coil + reach))
        const shiver = (hands: Hands): Hands => moved(hands, (n) => [-FIRE.shiver * near * Math.sin(t * 47 + n * 1.3), 0, 0])
        steady = shiver(longArms(pose, FIRE.arm[0], FIRE.arm[1], long).hands)
        pose = longArms({ ...pose, hands: shiver(pose.hands) }, FIRE.arm[0], FIRE.arm[1], long)
      } else if (fired >= 0) {
        pose = mixPose(pose, WIND, smooth(span(fired, 0, FIRE.coil)))
        pose = mixPose(pose, POSES.fireOver, span(fired, FIRE.coil, FIRE.thrust))
        pose = longArms(pose, FIRE.arm[0], FIRE.arm[1], smooth(span(fired, (FIRE.coil + FIRE.thrust) / 2, FIRE.thrust)))
      }
      const h = handsMid(steady ? { ...pose, hands: steady } : pose)
      const b = toPage({ x: feet.x, y: feet.y, ground: 0, rise: pose.rise, scale: sc, tip }, h[0], h[1], h[2])
      if (site > 1) fx.ball = { x: b.x, y: b.y, z: b.z, size, glow: clamp01(((filmed ? FILM_CHARGE.glow[0] : 0.35) + (filmed ? FILM_CHARGE.glow[1] - FILM_CHARGE.glow[0] : 0.65) * share) * grown) * hot }
      fx.aura = CHARGE.aura * share * grown
      fx.crackle = share * grown
    }
    if (fired >= lead && m.fire !== undefined) {
      const over = m.end !== undefined ? t - m.end : -1
      // The shove: the feet skid back while the beam stands.
      const pushed = (over >= 0 ? m.end! : t) - m.fire - lead
      const gave = given(pushed)
      const back = sc * FIRE.shove * shot * (FIRE.skid * (1 - Math.exp(-pushed / FIRE.slide)) + (1 - FIRE.skid) * gave.done)
      feet = { x: home.x - back, y: home.y }
      pose = held >= 0 ? mixPose(POSES.aim, POSES.fireOver, outCubic(span(fired, lead, lead + FIRE.snap))) : mixPose(WIND, POSES.fireOver, span(fired, FIRE.coil, FIRE.thrust))
      pose = mixPose(pose, POSES.fire, smooth(span(fired, held >= 0 ? lead + FIRE.snap : FIRE.thrust, FIRE.settle - FIRE.lead + lead)))
      const push = over < 0 ? 1 : 1 - smooth(span(over, 0, FIRE.close))
      const age = fired - lead
      // The recoil: the beam throws the figure back before it can lean into it.
      const kick = smooth(span(age, 0, FIRE.kick)) * (1 - span(age, FIRE.kick, 0.3)) ** 2 * (0.4 + 0.6 * shot)
      // It fights its way forward into the beam at once, a little too far, and holds there.
      pose = mixPose(pose, BRACE, outBack(span(age, FIRE.fight, FIRE.brace), 1.7))
      // Nothing starts anew as the beam leaves: what the beam adds comes in over `join`, from what the held thrust had.
      const on = smooth(span(age, 0, FIRE.join))
      const out = held >= 0 ? thrustOf(m) : null
      const near = out ? span(m.fire + lead - m.thrust!, out.coil + out.reach, FIRE.ahead) ** 2 : 0
      const was = FIRE.shiver * near
      const calm = out ? 0.1 + 0.45 * shot + FIRE.strain * near : pose.tremble
      if (out) pose.rise = POSES.aim.rise + (pose.rise - POSES.aim.rise) * smooth(span(age, 0, FIRE.back))
      pose.hip = [pose.hip[0] - 13 * kick - 4 * gave.bent * shot, pose.hip[1] - 2.5 * kick + 1.2 * gave.lift * shot - GIVE.dip * gave.dip * shot]
      pose.lean += 0.46 * kick + 0.08 * gave.bent * shot - 0.04 * gave.dip * shot
      const flutter = 0.012 * push * shot * on * Math.sin(t * 29)
      pose.stretch += -0.06 * kick + flutter
      pose.puff += 0.12 * push * shot * on * Math.sin(t * 38 + 0.7)
      pose.tremble = calm + ((0.85 + 0.1 * smooth(span(age, 0, FIRE.brace))) * shot * push - calm) * on
      const stood = (1 - FIRE.skid) * FIRE.shove * shot * gave.ahead
      pose.feet = [[pose.feet[0][0] + stood, pose.feet[0][1] + GIVE.lift * gave.lift * shot], pose.feet[1]]
      // The beam's kick runs up the arms: they are rigid, and shake harder the longer it is held.
      const hard = (2.6 + 1.4 * smooth(span(age, 0.1, 1.2))) * push * shot
      const driven = moved(pose.hands, () => [-16 * kick - 2.5 * gave.bent * shot, 3 * kick, 0])
      // Seen from behind, only what goes across the beam shows: the whole figure shudders sideways, hardest as the beam hits it and at each break of the boss.
      const broke = m.end === undefined ? 0 : BREAKS.reduce((sum, at) => { const d = t - (m.fire! + at * (m.end! - m.fire!)); return sum + (d >= 0 ? Math.exp(-d / SHUDDER.dies) : 0) }, 0)
      const rattle = push * shot * smooth(span(age, 0, 0.03)) * Math.min(SHUDDER.most, SHUDDER.calm + (1 - SHUDDER.calm) * (1 - smooth(span(age, SEEN.hot - 0.1, SEEN.hot + 0.15))) + SHUDDER.hit * broke)
      const beat = t * 2 * Math.PI * SHUDDER.hz
      // The arms are straight and stay as long as they are: the body's kick and lean pull the hands with them.
      const share = held >= 0 ? 1 : smooth(span(fired, (FIRE.coil + FIRE.thrust) / 2, FIRE.thrust))
      const kept = (hands: Hands): Hands => longArms({ ...pose, hands }, FIRE.arm[0], FIRE.arm[1], share).hands
      // The recoil throws the body back, not the hands: the place between the palms stays where the ball was, and the arms give for as long.
      const plane = { x: feet.x, y: feet.y, ground: 0, rise: pose.rise, scale: sc, tip }
      const calmed = longArms({ ...pose, stretch: pose.stretch - flutter, hands: driven }, FIRE.arm[0], FIRE.arm[1], share).hands
      const left = m.fire + lead
      const ball = age > 1e-9 && age < FIRE.hold[1] ? stateOf({ ...i, time: left }).fx.ball : null
      const pin = ball ? 1 - smooth(span(age, FIRE.hold[0], FIRE.hold[1])) : 0
      const mid = handsMid({ ...pose, hands: calmed })
      const goal = ball ? fromPage(plane, ball.x, ball.y, ball.z) : mid
      const still = ball ? was * (Math.sin(left * 47) + Math.sin(left * 47 + 1.3)) / 2 : 0
      const give = (): V3 => [pin * (goal[0] + still - mid[0]), pin * (goal[1] - mid[1]), pin * (goal[2] - mid[2])]
      pose.hands = moved(kept(moved(driven, (n) => [-(was + (hard - was) * on) * Math.sin(t * 47 + n * 1.3) - 0.45 * hard * on * Math.sin(t * 83 + n * 2.1), 0.6 * hard * on * Math.sin(t * 71 + n * 1.7), SHUDDER.arms * rattle * Math.sin(beat + 0.9 + n * 0.7)])), give)
      // The beam leaves from between the hands and is no less steady than it was: it does not take the harder shake.
      const h = handsMid({ ...pose, hands: moved(moved(calmed, (n) => [-(was + (2.5 * push - was) * on) * Math.sin(t * 47 + n * 1.3), 0, 0]), give) })
      const b = toPage(plane, h[0] + 9 * on, h[1], h[2])
      const to = i.target ?? i.button ?? { x: b.x + 800, y: b.y }
      const aim = Math.atan2(to.y - b.y, to.x - b.x)
      // A beam that leaves on the mark opens fastest in its first frame: it is seen at once.
      const grow = (u: number): number => (lead > 0 ? smooth(u) : 1 - (1 - u) ** 3)
      const lit = Math.max(fired - lead, FIRE.first)
      const open = grow(span(lit, 0, FIRE.open)) * push
      // The ball does not go out before the beam is there: it is spent into the beam as it opens.
      const opening = grow(span(lit, 0, FIRE.open))
      orbed = 1 - opening
      if (opening < 1) fx.ball = { x: b.x, y: b.y, z: b.z, size: sc * CHARGE.ball * (CHARGE.least + (1 - CHARGE.least) * shot) * (1 - 0.4 * opening), glow: clamp01(0.35 + 0.65 * shot) * 1.5 * (1 - opening) }
      if (open > 0.002) fx.beam = { x: b.x, y: b.y, z: b.z, aim, open, power: shot, age: lit, keep: i.button ? { x: i.button.x, y: i.button.y, w: i.button.w ?? 110, h: i.button.h ?? (i.button.w ?? 110) * 0.36 } : null }
      fx.aura = CHARGE.aura * shot * push
      fx.crackle = shot * push
      pose.rise += SHUDDER.tip * rattle * Math.sin(beat)
      for (let k = 0; k < 2; k++) {
        const f = POSES.fire.feet[k]!
        const long = back / sc + (k === 0 ? 10 : 4)
        fx.skid.push({ x0: feet.x + sc * (f[0] + long), y0: feet.y + sc * (k === 0 ? 2 : -3), x1: feet.x + sc * (f[0] + (k === 0 ? stood : 0) - 3), y1: feet.y + sc * (k === 0 ? 2 : -3), k: clamp01(back / (12 * sc)) })
      }
      if (over >= 0) {
        // The push falls away under a figure that was leaning on it: it tips forward, catches itself on the front foot, lets its shoulders drop and breathes once.
        const step = span(over, FIRE.tip * 0.7, FIRE.caught)
        pose = mixPose(pose, TIPPED, smooth(span(over, 0, FIRE.tip)))
        pose = mixPose(pose, CAUGHT, inQuad(span(over, FIRE.tip * 0.8, FIRE.caught)))
        pose.feet = [pose.feet[0], [pose.feet[1][0], pose.feet[1][1] + 4.5 * Math.sin(Math.PI * step)]]
        const d = span(over, FIRE.caught, FIRE.caught + FIRE.drop)
        pose = mixPose(pose, EASED, outBack(d, 1.1))
        pose.feet = [[pose.feet[0][0], pose.feet[0][1] + 2.5 * Math.sin(Math.PI * span(over, FIRE.caught, FIRE.caught + 0.18))], pose.feet[1]]
        // The arms swing out their fall.
        const swing = 5 * Math.sin((over - FIRE.caught) * 9) * Math.exp(-(over - FIRE.caught) * 2.6) * (over > FIRE.caught ? 1 : 0)
        pose.hands = moved(pose.hands, (n) => [swing * (n === 0 ? 1 : 0.8), 0, 0])
        pose = breathe(pose, t, smooth(span(over, FIRE.caught + FIRE.drop, FIRE.caught + FIRE.drop + 0.6)))
      }
    }
  }

  if (m.charge !== undefined && t >= m.charge && FILM_CHARGE.on > 0 && filmFrameNow() !== null) {
    const F = FILM_CHARGE
    const cupped = smooth(span(t - m.charge, 0.08, CHARGE.sweep)) * (m.fire === undefined ? 1 : 1 - smooth(span(t - m.fire, 0, Math.max(lead, 0.05))))
    const full = m.fire !== undefined && t >= m.fire ? shot : clamp01(i.charge ?? 0)
    const mid: V3 = [(pose.hands[0][0] + pose.hands[1][0]) / 2 + F.out * cupped * Math.cos(pose.bear ?? 0), (pose.hands[0][1] + pose.hands[1][1]) / 2, (pose.hands[0][2] + pose.hands[1][2]) / 2 + F.out * cupped * Math.sin(pose.bear ?? 0)]
    const H = FILM_HANDS
    const open = clamp01(((pose.gape ?? 0) - 0.95) / 0.5)
    const burns = m.fire !== undefined && t >= m.fire + lead ? (m.end !== undefined && t >= m.end ? 1 - smooth(span(t - m.end, 0, FIRE.close)) : 1) : 0
    const cup = { fan: 0, thumb: 0, root: 0, tip: 0, in: 0, size: 0, long: 0, thin: 0 }
    for (const key of Object.keys(cup) as (keyof typeof cup)[]) cup[key] = H.charge[key] + (H.fire[key] - H.charge[key]) * open
    pose = { ...pose, cup, roll: F.roll * cupped, ...(burns > 0.01 ? { lamp: { at: [mid[0] + H.lamp[2] * Math.cos(pose.bear ?? 0), mid[1], mid[2] + H.lamp[2] * Math.sin(pose.bear ?? 0)] as V3, r: H.lamp[0], k: H.lamp[1] * burns * shot } } : {}), glove: 1 - (1 - F.glove) * cupped, slim: 1 - (1 - F.slim) * cupped, behind: cupped, roots: F.roots, apart: F.apart * cupped, bend: [[F.bend[0][0] * cupped, F.bend[0][1] * cupped], [F.bend[1][0] * cupped, F.bend[1][1] * cupped]], ...(orbed > 0.01 ? { orb: { at: mid, r: (F.orb[0] + (F.orb[1] - F.orb[0]) * full) * (0.6 + 0.4 * orbed), k: clamp01(orbed * 2.5), charge: full } } : {}) }
  }
  if (risen < GETUP) pose = { ...pose, rise: rising.rise, legs: rising.legs, arms: rising.arms, stretch: pose.stretch * rising.stretch }

  let dir = 1
  if (m.walk !== undefined && t >= m.walk) {
    const w = i.walk ?? { x: feet.x, y: feet.y, walked: 0 }
    dir = i.button && i.button.x < w.x ? -1 : 1
    const stride = walkPose(w.walked / sc, dir)
    const moving = smooth(span(t - m.walk, 0, 0.4)) * clamp01(w.pace ?? 1)
    const falling = pose.hands
    pose = mixPose({ ...pose, toes: [dir, dir], knees: [dir, dir] }, stride, moving)
    // The arms go on dropping through the first step.
    const own = smooth(span(t - m.walk, 0.25, 0.85))
    pose.hands = [0, 1].map((n) => falling[n]!.map((v, a) => v + (stride.hands[n]![a]! - v) * own)) as unknown as StandPose['hands']
    feet = { x: w.x, y: w.y }
    pose.ground = 0 - walkSink(w.x, w.y, filmFrameNow(), dir)
    // The button is not walked into: a hand that hangs ahead of the body is held back from its near end.
    if (i.button) {
      const room = (dir * (i.button.x - feet.x) - (i.button.w ?? 110) / 2) / sc - KNEEL.hand
      pose.hands = pose.hands.map((h) => [dir * Math.min(dir * h[0], Math.max(room, 12)), h[1], h[2]]) as unknown as StandPose['hands']
    }
    const landed = stepsBy(w.walked / sc)
    for (let n = Math.max(1, landed - 7); n <= landed; n++) {
      const gone = w.walked - (n - 0.5) * WALK.step * sc
      fx.scuffs.push({ x: w.x - dir * (gone - WALK.reach * sc), y: w.y + sc * (n % 2 === 0 ? 3 : -3), long: 9 * sc })
    }
  }

  if (m.kneel !== undefined && t >= m.kneel) {
    const k = t - m.kneel
    const sway: StandPose = { ...pose, hip: [pose.hip[0] - 2, pose.hip[1] + 2.5], lean: pose.lean + 0.12, stretch: 1.03 }
    let p = mixPose(pose, sway, smooth(span(k, 0, LAST.sway)))
    p = mixPose(p, POSES.kneesLand, inCubic(span(k, LAST.sway, LAST.land)))
    p = mixPose(p, POSES.knees, outBack(span(k, LAST.land, LAST.down), 2))
    // The arms come down after the body, and swing.
    const late = Math.sin((k - LAST.land) * 10) * Math.exp(-(k - LAST.land) * 3) * (k > LAST.land ? 4 : 0)
    p.hands = [[p.hands[0][0] + late, p.hands[0][1] + (k < LAST.land ? 6 * smooth(span(k, LAST.sway, LAST.land)) : 6 * (1 - smooth(span(k, LAST.land, LAST.land + 0.2)))), p.hands[0][2]], [p.hands[1][0] + late, p.hands[1][1] + (k < LAST.land ? 6 * smooth(span(k, LAST.sway, LAST.land)) : 6 * (1 - smooth(span(k, LAST.land, LAST.land + 0.2)))), p.hands[1][2]]]
    // One breath.
    const b = span(k, LAST.down, LAST.down + LAST.breath)
    const air = Math.sin(Math.PI * b) * (b < 0.5 ? 1 : 1) * Math.sin(Math.PI * b)
    p = { ...p, hip: [p.hip[0] - 2.5 * air, p.hip[1] + 5.5 * air], stretch: p.stretch + 0.1 * air, puff: p.puff + 0.42 * air, lean: p.lean + 0.13 * air }
    p.hands = moved(p.hands, () => [-1.5 * air, 3.5 * air, 0])
    pose = p
    if (k >= LAST.land) fx.dust.push({ x: feet.x + 4 * sc, y: feet.y, age: k - LAST.land, size: 30 * sc })

    if (m.fist !== undefined && t >= m.fist) {
      const room = m.press !== undefined ? Math.min(1, (m.press - m.fist) / (LAST.up + LAST.back)) : 1
      const f = (t - m.fist) / Math.max(0.2, room)
      const btn = i.button ?? { x: feet.x + POSES.blow.hands[1][0], y: feet.y - 12 }
      const top = btn.top ?? 8
      const a = STAND.rise * POSES.knees.rise
      const dy = feet.y - btn.y
      // The button's top in the figure's plane, a hand's thickness above it.
      const fistAt: V3 = [(fistX(btn, feet.x, sc) - feet.x) / sc, (dy * Math.cos(a) + (top + 4) * Math.sin(a)) / sc, ((top + 4) * Math.cos(a) - dy * Math.sin(a)) / sc]
      const down: StandPose = { ...POSES.blow, hands: [POSES.blow.hands[0], fistAt] }
      let q = mixPose(pose, POSES.fistDip, smooth(span(f, 0, LAST.dip)))
      q = mixPose(q, POSES.fistUp, outBack(span(f, LAST.dip, LAST.up), 1.8))
      if (m.press !== undefined) {
        const r = t - m.press
        const high: StandPose = { ...POSES.fistUp, hands: [POSES.fistUp.hands[0], [34, 101, 12]], stretch: 1.1, lean: 0.17, hip: [2, 19] }
        q = { ...q, tremble: 0.2 * smooth(span(f, LAST.up, LAST.up + 0.3)) * (r < -LAST.blow ? 1 : 0) }
        q = mixPose(q, high, smooth(span(r, -LAST.back, -LAST.blow)))
        // The fist comes down first and fast. The body is thrown after it: it starts a frame before the fist lands and takes `follow` to come down.
        const fist = mixPose(q, down, inCubic(span(r, -LAST.blow, 0)))
        q = mixPose(q, down, smooth(span(r, -1 / 60, LAST.follow)))
        q.hands = [q.hands[0], fist.hands[1]]
        q.grip = fist.grip
        if (r >= 0) {
          const sag: StandPose = { ...down, hip: [11, 8], lean: -0.62, stretch: 0.86, hands: [[2, 2, 6], fistAt] }
          q = mixPose(q, sag, outBack(span(r, LAST.follow, LAST.follow + LAST.sag), 2.4))
          q = breathe(q, t, 2 * smooth(span(r, LAST.follow + LAST.sag, LAST.follow + LAST.sag + 0.5)))
          q.hands = [q.hands[0], fistAt]
          press = outCubic(span(r, 0, 0.05))
          fx.dust.push({ x: fistX(btn, feet.x, sc), y: btn.y, age: r, size: 46 * sc })
        }
      }
      pose = q
    }
  }
  if (m.end !== undefined && m.fire !== undefined && t >= m.end) {
    const over = t - m.end
    const k = smooth(span(over, 0.05, 0.5)) * (1 - smooth(span(over, FIRE.smoke - 1.2, FIRE.smoke)))
    if (k > 0.01) {
      for (let n = 0; n < 2; n++) {
        const hand = pose.hands[n]!
        const w = toPage({ x: feet.x, y: feet.y, ground: 0, rise: pose.rise, scale: sc, tip }, hand[0], hand[1] - 2, hand[2])
        fx.smoke.push({ x: w.x, y: w.y, z: w.z, k, age: over })
      }
    }
  }
  return { up: true, pose: { ...at(pose, feet.x, feet.y, pose.ground), scale: 1 + ((i.scale ?? SCALE) - 1) * clamp01(pose.legs), tip }, fx, feet, press }
}

export interface FinishEvent { name: string; x: number; y: number }

// The moments a sound belongs to that fall between two steps: after `a.time`, up to `b.time`.
export function finishEvents(a: FinishInput, b: FinishInput): FinishEvent[] {
  const out: FinishEvent[] = []
  const s = finishState(b)
  const hit = (name: string, when: number | undefined, x = s.feet.x, y = s.feet.y): void => {
    if (when !== undefined && a.time < when && b.time >= when) out.push({ name, x, y })
  }
  const pw = b.power
  if (pw) {
    const plan = powerPlan(pw)
    hit('finish-standup', pw.at)
    hit('power-up-rise', pw.at + POWER.lead * plan.quick)
    hit('power-up-burst', pw.at + plan.end)
    hit('finish-liedown', pw.at + plan.end + POWER.burst * plan.quick)
  }
  const m = b.marks ?? {}
  hit('finish-standup', m.arms === undefined ? undefined : m.stand ?? m.arms - LEAD)
  hit('finish-charge', m.charge)
  hit('finish-fire', m.fire === undefined ? undefined : m.fire + beamLead(m.thrust, m.fire))
  hit('finish-beam-end', m.end)
  if (m.walk !== undefined && b.time >= m.walk && b.walk) {
    const before = a.walk ? stepsBy(a.walk.walked / (b.scale ?? SCALE)) : 0
    for (let n = before; n < stepsBy(b.walk.walked / (b.scale ?? SCALE)); n++) out.push({ name: 'finish-step', x: b.walk.x, y: b.walk.y })
  }
  hit('finish-knees', m.kneel === undefined ? undefined : m.kneel + LAST.land)
  hit('finish-fist', m.fist)
  hit('finish-press', m.press, b.button?.x, b.button?.y)
  return out
}
