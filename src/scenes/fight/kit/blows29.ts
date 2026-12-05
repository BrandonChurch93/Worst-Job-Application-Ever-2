// FIGHT SCENE, THE EVEN FIGHT'S LIGHT: the light of the blows of bars 29 to 34 of the plan of 53 bars, as ONE function of the finish
// helper's for the thin cell that wiring writes in the new sequence's folder. The cell calls lightsOfEven and nothing else.
// SCRATCH, UNREAD: behind its switch, off. Tested, not drawn. No new look: every contact is the kit's light of a blow (the small white on
// its frame and the next, the sparks of one hit); the blast of 33.4 is his hand blast's own landing with the light between his hands
// before it; the sparks under his shoes are the sparks of his beam's strike. Only the places and the times are set here.
// A plain function of the frame: nothing is kept from frame to frame. No frame is typed: every place in the music is asked of the clock the
// cell stands under, by its name ('29.3+').
// THE PLACES ARE THE OWNERS': a contact is drawn where the cell hands its place in (his fist, shoe or body from his keys; the machine's
// point from its own measures). Where the plan's row gives a measured place it stands in until then; where it gives none, NOTHING is drawn
// for that contact: no place is guessed here.
import type { Shape } from '../../../stage/types'
import { CHIPS, SEEN_SMALL, STRIKE, lightsOf, seenBy, shapeOf, shotsOf, type Strike } from './beams'

export interface Place { x: number; y: number; z: number }
export interface Clock { at: (place: string) => number; fps: number }
/** A contact's place on the page and over the floor, and (where its owner knows it) where the blow comes from on the page. */
export interface Touch extends Place { from?: { x: number; y: number } }
/**
 * What the owners' cells say of this frame (the thin cell hands it over). `at`: the place of each contact by its name in the music.
 * `knocks`: the rockets of the volley that MOVE him (a burst beside him that knocks him off his line, a burst at his heels that throws
 * him), each with the frame it lands on and its place, out of the one table both bodies are keyed from; a rocket that only lands near
 * him is not one of them (its own burst is its light). `gutters`: the frames the machine's eye gutters in its shake after the kick,
 * each with the eye's place on that frame, from the machine's owner: sparks fly from the eye on each.
 * `palms`: the place between his hands (the light that grows there before the blast of 33.4). `glow`: how strong that light is on this
 * frame, nought to 1, where his body's owner says it (left out: it grows by the clock, as BLAST says). `shot`: the ball of 33.4 on this
 * frame where his body's owner lays it, its place and how far along it is (1: landed; null: none); left out, the ball is laid here,
 * straight from the palms to the plate. `plate`: the place on the machine the blast
 * goes into. `he`: his middle (read only for the way a knock travels: from its burst toward him). `shoes`: his shoes on the floor (the sparks of 34.2+). `pose`: the
 * camera of the frame (the flashes and the sparks keep their size in the picture).
 */
export interface Who {
  at?: Readonly<Record<string, Touch | null | undefined>>
  knocks?: readonly (Touch & { frame: number })[] | null
  gutters?: readonly (Place & { frame: number })[] | null
  palms?: Place | null
  glow?: number
  shot?: (Place & { u: number }) | null
  plate?: Place | null
  he?: { x: number; y: number } | null
  shoes?: Place | null
  pose?: { eye: readonly number[]; target: readonly number[]; fov: number } | null
}

export const EVEN = { on: false }
// The names of the shapes: their own, so none takes the place of a beams cell's shape or of another blow's light on the same frame.
export const EVEN_ID = { blast: 'fight-even-blast', palms: 'fight-even-palms', shoes: 'fight-even-shoes', eye: 'fight-even-eye-' } as const

// THE CONTACTS, as the plan's rows name them. `him`: it lands on him, so its white carries no lamp (his face is never brighter); the
// others land on the machine and keep the lamp. `frames`: how long its sparks live; the three fists of bar 29 fall an eighth apart, so
// theirs live 12 frames and a gap shows before the next touch. `way`: the way the blow travels on the page where its owner hands in no
// `from` (only the way counts: the sparks leave to its two sides); PICKED from the rows: the uppercut comes from below, which on the page
// is from down it; his fists and his kick come from his side, the left; the rocket comes from the machine's side; the foot comes from
// straight above, which on the page is from up it. `stand`: the row's own measured place, or none. Every one of them is a limb, a body
// or a rocket striking, so its white is small on the frame of contact and whole on the next (the kit's SEEN_SMALL): the limb is seen.
//   29.1  the flying uppercut under the leaned chin: the chin as the machine's owner measured it (STATED to me).
//   29.3+, 29.4, 29.4+  the three fists on the leaned helm beside the eye: no place in the row.
//   30.2+ the kick in the eye: no place in the row.
//   31.4+ the rocket on his crossed forearms: where the two bodies' owners have it (STATED to me). Its sparks are out within 8 frames.
//   32.1  he meets the pillar and it stops half of him: the flash at his height on the pillar; no place in the row. He comes to it
//         backward, to the left along the page's width (the row's own way).
//   32.4+ the sole on him: as the machine's owner measured it (STATED to me). ON ITS OWN FRAME the sole meets his raised hands in the
//         air, and the white stands there, at the handed place and height, for that one frame. FROM THE NEXT FRAME he is flat under
//         it and the light lies ON THE FLOOR (`floor` px over it) for `frames` frames, so no white stands above him: a second white
//         and its sparks. The handed place is the middle of the sole; the sole's print on the floor reaches `rim` px each way from
//         it along the page's width and its height (the box of the sole, STATED to me by the machine's owner), and with the camera
//         handed in the floor's light lies at the point of that print's edge nearest the lens, so it is not drawn over the foot.
//         With no camera it lies under the middle.
//   34.2+ the barrel across his chest; 34.3 the tear at the pivot: no place in the row.
// THE THREE FISTS GROW: the white of each is `GROW` times as wide as the white of the fist before it, on both of its frames, so the
// third reads as the hardest (PICKED; to be set on a strip in motion). `flash` in a row: its white's two sizes, in place of the small one.
export const GROW = 4 / 3
const grown = (times: number): readonly [number, number] => [SEEN_SMALL[0] * GROW ** times, SEEN_SMALL[1] * GROW ** times]
interface Row { on: string; him: boolean; frames?: number; flash?: readonly [number, number]; floor?: number; rim?: readonly [number, number]; way: readonly [number, number]; stand: Place | null }
export const ROWS: readonly Row[] = [
  { on: '29.1', him: false, way: [0, -1], stand: { x: 734, y: 538, z: 179 } },
  { on: '29.3+', him: false, frames: 12, flash: grown(0), way: [1, 0], stand: null },
  { on: '29.4', him: false, frames: 12, flash: grown(1), way: [1, 0], stand: null },
  { on: '29.4+', him: false, frames: 12, flash: grown(2), way: [1, 0], stand: null },
  { on: '30.2+', him: false, way: [1, 0], stand: null },
  { on: '31.4+', him: true, frames: 8, way: [-0.82, -0.57], stand: { x: 483, y: 308, z: 115 } },
  { on: '32.1', him: true, way: [-1, 0], stand: null },
  { on: '32.4+', him: true, frames: 8, floor: 2, rim: [27, 25], way: [0, 1], stand: { x: 470, y: 527, z: 89 } },
  { on: '34.2+', him: true, way: [-1, 0], stand: null },
  { on: '34.3', him: false, way: [1, 0], stand: null }
]
// How far off a blow's `from` is laid along its way: of no weight (only the way counts).
const OFF = 100
// A KNOCK's way where nothing says it: as the volley flies, from the machine's side (PICKED). It bursts on the floor by him, so what it
// throws up is chips of the floor in the floor's grey, as the rockets of bar 11 throw them, and they are down within `frames` frames.
export const KNOCK = { way: [-0.82, -0.57], frames: 8, chips: CHIPS.grey } as const
// THE BLAST OF 33.4 (ONE, from both palms, across the floor into the thigh plate of the leg the machine stands on). The light between
// his hands grows from `from` until the ball leaves, `r` px in radius and `k` strong, first to last (smaller than the gathering of bar
// 45: a hand blast, not the finish), and is gone within `gone` frames of that. The ball (his hand shot, as the kit has it) leaves his
// palms `fly` frames before `on` and is seen on each of those frames on its way, straight from the palms to the plate; ON `on` it lands:
// the kit's white of a blow stands at the plate for `white` frames, and nothing more of this light is laid on the plate (the plate's
// bursting, its sparks and its glint are the machine's own fire, on the frame after). `fly` nought: point blank, no ball. `lamp`: that white lights what
// stands near, as it always has (it lands on the machine); false puts that lamp out, should his face brighten beside it. All PICKED; to be
// set on a strip in motion.
export const BLAST = { from: '33.3', on: '33.4', fly: 6, white: 1, r: [8, 40], k: [0.35, 1], gone: 3, lamp: true }
// THE SPARKS UNDER HIS SHOES (34.2+): they stream as the shoes bite, and die: the sparks of his beam's strike, `z` px over the floor, thrown
// from his shoes toward what shoves him (the blow's `from`; left out, the machine's side, the right), alive `frames` frames and thinning
// over the last `out` of them (PICKED).
export const SHOES = { on: '34.2+', z: 4, frames: 20, out: 12 } as const
// THE SPARKS AT ITS EYE (the shake after the kick of 30.2+): on each frame the eye gutters a small burst of the same sparks leaves the
// eye, `k` strong, toward him where his middle is handed in, else along `way` (the machine faces the page's left there), alive `frames`
// frames and thinning over the last `out` of them; at most `most` bursts (PICKED). No white and no lamp: sparks alone.
export const EYE = { frames: 9, out: 6, k: 0.7, way: [-1, 0], most: 4 } as const

const mix = (a: number, b: number, k: number): number => a + (b - a) * k
const clamp = (x: number, least: number, most: number): number => Math.min(most, Math.max(least, x))
const none = { his: null, its: null, ball: null, dome: null, white: null, spark: null } as const

// The point of a print's edge nearest the lens, on the page: the print reaches `rim` px each way from its middle, and the lens stands
// over the page place under its eye.
function nearest(mid: { x: number; y: number }, rim: readonly [number, number], eye: readonly number[]): { x: number; y: number } {
  const within = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))
  return { x: within(eye[0]! + 960, mid.x - rim[0], mid.x + rim[0]), y: within(540 - eye[1]!, mid.y - rim[1], mid.y + rim[1]) }
}
/**
 * The shapes of the light of bars 29 to 34 for a frame of the scene: none, or as many as are alight (two contacts at most, the blast, the
 * light between his hands, the sparks under his shoes), each under its own name. `n`: the acted frame. `clock`: the clock's own `at` and
 * frames a second. `who`: the places of the frame (Who). `lamp`: whether the blast's white lights what stands near.
 */
export function lightsOfEven(n: number, clock: Clock, who: Who = {}, on: boolean = EVEN.on, lamp: boolean = BLAST.lamp): Shape[] {
  if (!on) return []
  const f = clock.at, fps = clock.fps
  const seen = (p: Place): number => seenBy(who.pose, p)
  // THE CONTACTS: each where its owner says it is, else where the row measured it, else not at all.
  const strikes: Strike[] = []
  for (const row of ROWS) {
    const given = who.at?.[row.on], mid = given ?? row.stand
    if (!mid) continue
    const way = (p: { x: number; y: number }): { x: number; y: number } => given?.from ?? { x: p.x - row.way[0] * OFF, y: p.y - row.way[1] * OFF }
    if (row.floor === undefined) {
      strikes.push({ frame: f(row.on), x: mid.x, y: mid.y, z: mid.z, from: way(mid), him: row.him, frames: row.frames, flash: row.flash ?? SEEN_SMALL })
      continue
    }
    // A blow that drives him to the floor: one frame of white at the contact in the air, then the floor's own light from the frame after.
    const at = row.rim && who.pose ? nearest(mid, row.rim, who.pose.eye) : mid
    strikes.push({ frame: f(row.on), x: mid.x, y: mid.y, z: mid.z, from: way(mid), him: row.him, frames: 1, flash: row.flash ?? SEEN_SMALL })
    strikes.push({ frame: f(row.on) + 1, x: at.x, y: at.y, z: row.floor, from: way(at), him: row.him, frames: row.frames, flash: row.flash ?? SEEN_SMALL })
  }
  // THE KNOCKS: a rocket that moves him is a blow on him: its white carries no lamp and is small on its frame. It travels from its
  // burst toward him; where neither a `from` nor his middle is handed in, the way the volley comes (PICKED, the rocket's row).
  for (const k of who.knocks ?? []) {
    const far = who.he ? Math.hypot(who.he.x - k.x, who.he.y - k.y) : 0
    const way = who.he && far > 1e-6 ? [(who.he.x - k.x) / far, (who.he.y - k.y) / far] : KNOCK.way
    strikes.push({ frame: k.frame, x: k.x, y: k.y, z: k.z, from: k.from ?? { x: k.x - way[0]! * OFF, y: k.y - way[1]! * OFF }, him: true, frames: KNOCK.frames, chips: KNOCK.chips, flash: SEEN_SMALL })
  }
  const out: Shape[] = lightsOf(n, fps, strikes, seen)

  // THE LIGHT BETWEEN HIS HANDS, from 33.3 until the ball leaves, and gone at once after that.
  const grows = f(BLAST.from), lands = f(BLAST.on), fires = lands - Math.max(0, BLAST.fly)
  if (who.palms && who.glow !== undefined) {
    const g = clamp(who.glow, 0, 1)
    if (g > 0) out.push({ ...shapeOf({ ...none, spark: { ...who.palms, r: mix(BLAST.r[0], BLAST.r[1], g), k: mix(BLAST.k[0], BLAST.k[1], g) } }), id: EVEN_ID.palms })
  } else if (who.palms && n >= grows && n < fires + BLAST.gone) {
    const grown = fires > grows ? clamp((n - grows) / (fires - grows), 0, 1) : 1
    const left = n < fires ? 1 : 1 - (n - fires + 1) / (BLAST.gone + 1)
    out.push({ ...shapeOf({ ...none, spark: { ...who.palms, r: mix(BLAST.r[0], BLAST.r[1], grown) * left, k: mix(BLAST.k[0], BLAST.k[1], grown) * left } }), id: EVEN_ID.palms })
  }
  // THE BLAST: the ball on its way from his palms to the plate; where it lands, the white of a blow on the frame of contact, no more.
  if (who.shot !== undefined) {
    const s = who.shot
    const flying = s && s.u < 1 && n < lands ? shotsOf(n, fps, [{ x: s.x, y: s.y, z: s.z, u: s.u, lands }], [], null, null) : null
    if (flying) out.push({ ...flying, id: EVEN_ID.blast })
  }
  if (who.plate && n >= fires) {
    const u = lands > fires ? (n - fires) / (lands - fires) : 1, p = who.palms, q = who.plate
    if (u < 1) {
      const flying = p && who.shot === undefined ? shotsOf(n, fps, [{ x: mix(p.x, q.x, u), y: mix(p.y, q.y, u), z: mix(p.z, q.z, u), u, lands }], [], null, null) : null
      if (flying) out.push({ ...flying, id: EVEN_ID.blast })
    } else if (Math.floor(n - lands + 1e-6) < BLAST.white) {
      const F = STRIKE.flash
      // The kit's list is one longer, with a 1 there, where the white has no lamp.
      out.push({ ...shapeOf({ ...none, white: { ...q, r: clamp(F.seen[0] / seen(q), F.least, F.most), alpha: F.alpha[0] }, ...(lamp ? {} : { whiteLamp: false }) }), id: EVEN_ID.blast })
    }
  }
  // THE SPARKS UNDER HIS SHOES: only where they are on the floor.
  const bites = n - f(SHOES.on)
  if (who.shoes && bites >= 0 && bites < SHOES.frames && who.shoes.z < 1) {
    const struck = who.at?.[SHOES.on], from = struck?.from ?? (struck ? { x: struck.x + OFF, y: struck.y } : { x: who.shoes.x + OFF, y: who.shoes.y })
    out.push({ ...shapeOf({ ...none, sparks: { x: who.shoes.x, y: who.shoes.y, z: SHOES.z, back: Math.atan2(from.y - who.shoes.y, from.x - who.shoes.x), age: bites / fps, k: Math.min(1, (SHOES.frames - bites) / SHOES.out) } }), id: EVEN_ID.shoes })
  }
  // THE SPARKS AT ITS EYE: one small burst from each frame it gutters, each under its own name.
  ;(who.gutters ?? []).slice(0, EYE.most).forEach((g, i) => {
    const t = n - g.frame
    if (t < 0 || t >= EYE.frames) return
    const far = who.he ? Math.hypot(who.he.x - g.x, who.he.y - g.y) : 0
    const back = who.he && far > 1e-6 ? Math.atan2(who.he.y - g.y, who.he.x - g.x) : Math.atan2(EYE.way[1], EYE.way[0])
    out.push({ ...shapeOf({ ...none, sparks: { x: g.x, y: g.y, z: g.z, back, age: t / fps, k: EYE.k * Math.min(1, (EYE.frames - t) / EYE.out) } }), id: EVEN_ID.eye + i })
  })
  return out
}
