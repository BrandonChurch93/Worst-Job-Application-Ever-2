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
import { lightsOf, seenBy, shapeOf, shotsOf, type Strike } from './beams'

export interface Place { x: number; y: number; z: number }
export interface Clock { at: (place: string) => number; fps: number }
/** A contact's place on the page and over the floor, and (where its owner knows it) where the blow comes from on the page. */
export interface Touch extends Place { from?: { x: number; y: number } }
/**
 * What the owners' cells say of this frame (the thin cell hands it over). `at`: the place of each contact by its name in the music.
 * `palms`: the place between his hands (the light that grows there before the blast of 33.4). `plate`: the place on the machine the blast
 * goes into. `he`: his middle (the blast's sparks fly back to him). `shoes`: his shoes on the floor (the sparks of 34.2+). `pose`: the
 * camera of the frame (the flashes and the sparks keep their size in the picture).
 */
export interface Who {
  at?: Readonly<Record<string, Touch | null | undefined>>
  palms?: Place | null
  plate?: Place | null
  he?: { x: number; y: number } | null
  shoes?: Place | null
  pose?: { eye: readonly number[]; target: readonly number[]; fov: number } | null
}

export const EVEN = { on: false }
// The names of the shapes: their own, so none takes the place of a beams cell's shape or of another blow's light on the same frame.
export const EVEN_ID = { blast: 'fight-even-blast', palms: 'fight-even-palms', shoes: 'fight-even-shoes' } as const

// THE CONTACTS, as the plan's rows name them. `him`: it lands on him, so its white carries no lamp (his face is never brighter); the
// others land on the machine and keep the lamp. `frames`: how long its sparks live; the three fists of bar 29 fall an eighth apart, so
// theirs live 12 frames and a gap shows before the next touch. `way`: the way the blow travels on the page where its owner hands in no
// `from` (only the way counts: the sparks leave to its two sides); PICKED from the rows: the uppercut comes from below, which on the page
// is from down it; his fists and his kick come from his side, the left; the rocket comes from the machine's side; the foot comes from
// straight above, which on the page is from up it. `stand`: the row's own measured place, or none.
//   29.1  the flying uppercut under the leaned chin: the chin as the machine's owner measured it (STATED to me).
//   29.3+, 29.4, 29.4+  the three fists on the leaned helm beside the eye: no place in the row.
//   30.2+ the kick in the eye: no place in the row.
//   31.4+ the rocket on his crossed forearms: the row's place (STATED, an about).
//   32.4+ the sole on his back in the air: as the machine's owner measured it (STATED to me).
//   34.2+ the barrel across his chest; 34.3 the tear at the pivot: no place in the row.
interface Row { on: string; him: boolean; frames?: number; way: readonly [number, number]; stand: Place | null }
export const ROWS: readonly Row[] = [
  { on: '29.1', him: false, way: [0, -1], stand: { x: 734, y: 538, z: 179 } },
  { on: '29.3+', him: false, frames: 12, way: [1, 0], stand: null },
  { on: '29.4', him: false, frames: 12, way: [1, 0], stand: null },
  { on: '29.4+', him: false, frames: 12, way: [1, 0], stand: null },
  { on: '30.2+', him: false, way: [1, 0], stand: null },
  { on: '31.4+', him: true, way: [-0.82, -0.57], stand: { x: 483, y: 308, z: 60 } },
  { on: '32.4+', him: true, way: [0, 1], stand: { x: 470, y: 527, z: 89 } },
  { on: '34.2+', him: true, way: [-1, 0], stand: null },
  { on: '34.3', him: false, way: [1, 0], stand: null }
]
// How far off a blow's `from` is laid along its way: of no weight (only the way counts).
const OFF = 100
// THE BLAST OF 33.4 (ONE, from both palms, across the floor into the thigh plate of the leg the machine stands on). The light between
// his hands grows from `from` until the ball leaves, `r` px in radius and `k` strong, first to last (smaller than the gathering of bar
// 45: a hand blast, not the finish), and is gone within `gone` frames of that. The ball (his hand shot, as the kit has it) leaves his
// palms `fly` frames before `on` and is seen on each of those frames on its way, straight from the palms to the plate; ON `on` it lands
// and the plate takes his hand blast's own landing (the kit's burst and sparks). `fly` nought: point blank, no ball. `lamp`: the landing's white lights what
// stands near, as it always has (it lands on the machine); false puts that lamp out, should his face brighten beside it. All PICKED; to be
// set on a strip in motion.
export const BLAST = { from: '33.3', on: '33.4', fly: 5, r: [8, 40], k: [0.35, 1], gone: 3, lamp: true }
// THE SPARKS UNDER HIS SHOES (34.2+): they stream as the shoes bite, and die: the sparks of his beam's strike, `z` px over the floor, thrown
// from his shoes toward what shoves him (the blow's `from`; left out, the machine's side, the right), alive `frames` frames and thinning
// over the last `out` of them (PICKED).
export const SHOES = { on: '34.2+', z: 4, frames: 20, out: 12 } as const

const mix = (a: number, b: number, k: number): number => a + (b - a) * k
const clamp = (x: number, least: number, most: number): number => Math.min(most, Math.max(least, x))
const none = { his: null, its: null, ball: null, dome: null, white: null, spark: null } as const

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
    const given = who.at?.[row.on], at = given ?? row.stand
    if (!at) continue
    const from = given?.from ?? { x: at.x - row.way[0] * OFF, y: at.y - row.way[1] * OFF }
    strikes.push({ frame: f(row.on), x: at.x, y: at.y, z: at.z, from, him: row.him, frames: row.frames })
  }
  const out: Shape[] = lightsOf(n, fps, strikes, seen)

  // THE LIGHT BETWEEN HIS HANDS, from 33.3 until the ball leaves, and gone at once after that.
  const grows = f(BLAST.from), lands = f(BLAST.on), fires = lands - Math.max(0, BLAST.fly)
  if (who.palms && n >= grows && n < fires + BLAST.gone) {
    const grown = fires > grows ? clamp((n - grows) / (fires - grows), 0, 1) : 1
    const left = n < fires ? 1 : 1 - (n - fires + 1) / (BLAST.gone + 1)
    out.push({ ...shapeOf({ ...none, spark: { ...who.palms, r: mix(BLAST.r[0], BLAST.r[1], grown) * left, k: mix(BLAST.k[0], BLAST.k[1], grown) * left } }), id: EVEN_ID.palms })
  }
  // THE BLAST: the ball on its way from his palms to the plate, then his hand blast's own landing, at the plate.
  if (who.plate && n >= fires) {
    const u = lands > fires ? (n - fires) / (lands - fires) : 1, p = who.palms, q = who.plate
    const flying = p && u < 1 ? [{ x: mix(p.x, q.x, u), y: mix(p.y, q.y, u), z: mix(p.z, q.z, u), u, lands }] : []
    const landed = shotsOf(n, fps, flying, [{ frame: lands, x: q.x, y: q.y, z: q.z }], null, who.he ?? null)
    // The kit's list is one longer, with a 1 there, where the white has no lamp.
    if (landed) out.push({ ...landed, id: EVEN_ID.blast, v: lamp ? landed.v : [...(landed.v ?? []), 1] })
  }
  // THE SPARKS UNDER HIS SHOES: only where they are on the floor.
  const bites = n - f(SHOES.on)
  if (who.shoes && bites >= 0 && bites < SHOES.frames && who.shoes.z < 1) {
    const struck = who.at?.[SHOES.on], from = struck?.from ?? (struck ? { x: struck.x + OFF, y: struck.y } : { x: who.shoes.x + OFF, y: who.shoes.y })
    out.push({ ...shapeOf({ ...none, sparks: { x: who.shoes.x, y: who.shoes.y, z: SHOES.z, back: Math.atan2(from.y - who.shoes.y, from.x - who.shoes.x), age: bites / fps, k: Math.min(1, (SHOES.frames - bites) / SHOES.out) } }), id: EVEN_ID.shoes })
  }
  return out
}
