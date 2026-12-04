import type { CursorPose } from '../../../cursor/body'

// The strips: each comes out from under the cover's edge at the pace the arrow goes in, tail end first, a little after its neighbour (`stagger` seconds), then falls open on the tray's floor within `fall` seconds: `apart` px between neighbours, turned up to `fan` radians, `drift` px down the tray.
// They gather tail to head: within the first `meet` of the gathering they swing into a fan hinged at the end of the tail, open `open` radians to each side, the strips of the middle more than their share of it (`even`) so that the tip is spread as a brush is, `step` of a step out of line and `hop` px off the floor. From `shut` the fan closes over `shutFor`, shut at the tail first and at the tip last, the strips of the wings up to `lag` later than those of the stem, and at `whole` the arrow is whole.
export const SHREDS = { start: 0.05, stagger: 0.05, fall: 0.18, apart: 1.15, fan: 0.21, drift: 9, lift: 5, meet: 0.25, open: 0.34, even: 0.5, step: 0.6, shut: 0.16, lag: 0.04, shutFor: 0.66, whole: 0.87, hop: 6 }

// The arrow as it stood when the cutters first had its tail, for the body the machine draws in its place: none until then.
export const TWIN: { pose: CursorPose | null } = { pose: null }

// A TRIAL of the longer drag: what his two hands do while the cutters have him, by the frames since the sheet was lost. Each key: the frame, where the hand is (east of the mouth's middle, north of the line the rollers meet on, up from the page; or, with `rel`, from its own shoulder), how closed it is, how far the arm is grown, which way its elbow goes in the plane of his body, and, where it is laid on the housing, which way its fingers point and its back faces and how hooked it is. First the west hand, then the east.
// He braces: a fist on the west block and a fist on the apron's crest. He slips: the second blow tears the west hand off, it flies and catches lower on the block's edge by the mouth. He is caught: the third blow tears both off, they come down open on the edges beside his head and slide toward the mouth with each tooth. He is taken: the last pull has him under within four frames and the west hand with him; the east hand catches the inner edge of its block, holds, slips, and is whipped in.
export interface Lay { along: [number, number, number]; back: [number, number, number]; claw: number; hold?: number; blunt?: boolean }
// `el`: the elbow, as how far from the shoulder to the hand it stands, how far off that line, and which way (east, north, up).
export interface HandKey { n: number; p: [number, number, number]; rel?: boolean; grip: number; grown: number; el: [number, number, number, number, number]; lay?: Lay }
const BLOCK = 42.7
const FAR = 20
// A hand on the housing. HOOKED: on the block's top, the fingers over its outer edge and down. UNDER: the wrist below the block's inner edge, the fingers up over it onto the top. FLAT: laid open on the top.
const HOOKED = (side: number): Lay => ({ along: [side, 0, -0.1], back: [0, 0, 1], claw: 1, hold: 0 })
const UNDER = (side: number): Lay => ({ along: [side * 0.75, 0, 0.66], back: [-side * 0.66, 0, 0.75], claw: 1, hold: 0 })
const FLAT = (side: number): Lay => ({ along: [side, -0.15, 0], back: [0, 0, 1], claw: 0.15, hold: 0, blunt: true })
// The laid hand's fingers: closer together, a little bent, shorter and thicker than the glove's.
export const BLUNT = { fan: 0.6, thumb: 0.8, root: 0.15, tip: 0.3, in: 0.2, size: 1, long: 0.7, thin: 1.25 }
// A hand torn off and flung: loose, its fingers trailing behind the wrist against the way it is thrown, its edge to the lens.
const TRAILED = (side: number): Lay => ({ along: [side * 0.97, 0, -0.24], back: [0, 0.8, 0.6], claw: 0.35 })
// A hand the cutters draw in after its arm: loose, its fingers trailing up and outward behind the wrist.
const DRAWN = (side: number): Lay => ({ along: [side * 0.9, 0, 0.44], back: [0, 0.8, 0.6], claw: 0.5 })
const GRAB = (side: number): Lay => ({ along: [side * 0.8, -0.2, -0.57], back: [side * 0.5, -0.2, 0.84], claw: 0.4 })
const CLUNG: [number, number, number, number, number] = [0.4, 26, 0, -0.2, 1]
const THROWN = (side: number): [number, number, number, number, number] => [0.5, 13, -side * 0.55, 0.45, 0.7]
const PAST = (side: number): [number, number, number, number, number] => [0.5, 12, side * 0.7, 0, 0.7]
const LOCKED: [number, number, number, number, number] = [0.5, 3, 0, 0.3, 1]
const WHIPPED = (side: number): [number, number, number, number, number] => [0.45, 18, side * 0.3, -0.1, 0.95]
const HUNG: [number, number, number, number, number] = [0.45, 22, 0, -0.2, 1]
const HAULED: [number, number, number, number, number] = [0.4, 32, 0, -0.2, 1]
const TAUT: [number, number, number, number, number] = [0.45, 9, 0, 0.2, 1]
const slide = (n: number, p: [number, number, number], by: [number, number], teeth: number[], until: number, lay: Lay): HandKey[] => {
  const out: HandKey[] = [{ n, p, grip: 0.2, grown: 1, el: HAULED, lay }]
  teeth.forEach((tooth, i) => {
    out.push({ n: tooth - 1, p: [p[0] + by[0] * i, p[1] + by[1] * i, p[2]], grip: 0.2, grown: 1, el: HAULED, lay })
    out.push({ n: tooth + 1, p: [p[0] + by[0] * (i + 1), p[1] + by[1] * (i + 1), p[2]], grip: 0.2, grown: 1, el: HAULED, lay })
  })
  out.push({ n: until, p: [p[0] + by[0] * teeth.length, p[1] + by[1] * teeth.length, p[2]], grip: 0.2, grown: 1, el: HAULED, lay })
  return out
}
export const BRACED: [HandKey[], HandKey[]] = [
  [
    { n: 36, p: [0, 0, 0], rel: true, grip: 1, grown: 0, el: LOCKED },
    { n: 44, p: [-BLOCK - FAR, 6, 41], grip: 0.6, grown: 1, el: LOCKED, lay: HOOKED(-1) },
    { n: 67, p: [-BLOCK - FAR, 6, 41], grip: 0.6, grown: 1, el: LOCKED, lay: HOOKED(-1) },
    { n: 69, p: [-20, 9, 12], rel: true, grip: 0.4, grown: 1, el: THROWN(-1), lay: TRAILED(-1) },
    { n: 72, p: [-22, 10, 14], rel: true, grip: 0.35, grown: 1, el: THROWN(-1), lay: TRAILED(-1) },
    { n: 73, p: [-34, 14, 20], rel: true, grip: 0.3, grown: 1, el: THROWN(-1), lay: TRAILED(-1) },
    { n: 75, p: [-36, 8, 20], rel: true, grip: 0.32, grown: 1, el: THROWN(-1), lay: GRAB(-1) },
    { n: 80, p: [-34, -3, 18], rel: true, grip: 0.32, grown: 1, el: WHIPPED(-1), lay: GRAB(-1) },
    { n: 84, p: [-BLOCK - 6, -12, 45], grip: 0.15, grown: 1, el: HUNG, lay: HOOKED(-1) },
    { n: 87, p: [-BLOCK - 6, -12, 41], grip: 0.6, grown: 1, el: HUNG, lay: HOOKED(-1) },
    { n: 104.3, p: [-BLOCK - 6, -12, 41], grip: 0.6, grown: 1, el: HUNG, lay: HOOKED(-1) },
    { n: 104.9, p: [-34, 5, 22], rel: true, grip: 1, grown: 1, el: WHIPPED(-1) },
    { n: 106.5, p: [-34, 5, 22], rel: true, grip: 1, grown: 1, el: WHIPPED(-1) },
    { n: 109, p: [-BLOCK + 1.5, -6, 37], grip: 0.6, grown: 1, el: CLUNG, lay: UNDER(-1) },
    { n: 111, p: [-BLOCK + 1.5, -6, 37], grip: 0.6, grown: 1, el: CLUNG, lay: UNDER(-1) },
    { n: 112.2, p: [-BLOCK - 1, -6, 47], grip: 0.6, grown: 1, el: CLUNG, lay: UNDER(-1) },
    ...slide(115, [-BLOCK - 9, -5, 41], [1.6, 0], [117, 123, 129], 132, FLAT(-1)),
    { n: 139, p: [-BLOCK - 9 + 4.8, -5, 41], grip: 0.2, grown: 1, el: HAULED, lay: FLAT(-1) },
    { n: 141, p: [-BLOCK + 1.5, -6, 37], grip: 0.6, grown: 1, el: TAUT, lay: UNDER(-1) },
    { n: 143, p: [-BLOCK + 1.5, -6, 37], grip: 0.6, grown: 1, el: TAUT, lay: UNDER(-1) },
    { n: 145.5, p: [-3, 0, 0], rel: true, grip: 0.4, grown: 0, el: PAST(-1), lay: DRAWN(-1) }
  ],
  [
    { n: 36, p: [0, 0, 0], rel: true, grip: 1, grown: 0, el: LOCKED },
    { n: 45, p: [BLOCK - 1.5, 2, 37], grip: 0.6, grown: 1, el: LOCKED, lay: UNDER(1) },
    { n: 75, p: [BLOCK - 1.5, 2, 37], grip: 0.6, grown: 1, el: LOCKED, lay: UNDER(1) },
    { n: 78, p: [BLOCK + 2, 1, 53], grip: 0.3, grown: 1, el: HUNG, lay: HOOKED(1) },
    { n: 81, p: [BLOCK + 6, 0, 41], grip: 0.6, grown: 1, el: HUNG, lay: HOOKED(1) },
    { n: 104.3, p: [BLOCK + 6, 0, 41], grip: 0.6, grown: 1, el: HUNG, lay: HOOKED(1) },
    { n: 104.9, p: [30, 0, 14], rel: true, grip: 1, grown: 1, el: WHIPPED(1) },
    { n: 106.5, p: [30, 0, 14], rel: true, grip: 1, grown: 1, el: WHIPPED(1) },
    { n: 109, p: [BLOCK - 1.5, -13, 37], grip: 0.6, grown: 1, el: CLUNG, lay: UNDER(1) },
    { n: 111.5, p: [BLOCK - 1.5, -13, 37], grip: 0.6, grown: 1, el: CLUNG, lay: UNDER(1) },
    { n: 112.8, p: [BLOCK - 2.5, -9, 47], grip: 0.35, grown: 1, el: CLUNG, lay: FLAT(1) },
    ...slide(117, [BLOCK - 1, 1, 41], [-1.6, 0], [123, 129], 137, FLAT(1)),
    { n: 139, p: [BLOCK - 4.2, 1, 41], grip: 0.2, grown: 1, el: HAULED, lay: FLAT(1) },
    { n: 141, p: [BLOCK - 1.5, -4, 37], grip: 0.6, grown: 1, el: TAUT, lay: UNDER(1) },
    { n: 155, p: [BLOCK - 1.5, -4, 37], grip: 0.6, grown: 1, el: TAUT, lay: UNDER(1) },
    { n: 156.5, p: [BLOCK - 2.7, -4, 37], grip: 0.5, grown: 1, el: TAUT, lay: UNDER(1) },
    { n: 157.5, p: [BLOCK - 2.7, -4, 37], grip: 0.5, grown: 1, el: TAUT, lay: UNDER(1) },
    { n: 159, p: [BLOCK - 5, -3, 39], grip: 0.25, grown: 1, el: TAUT, lay: UNDER(1) },
    { n: 161.5, p: [3, 0, 0], rel: true, grip: 0.4, grown: 0, el: PAST(1), lay: DRAWN(1) }
  ]
]
// The two keys a hand is between at `n` frames since the loss, and how far from the first to the second; null before the first key and after the last.
export function bracedAt(hand: 0 | 1, n: number): { a: HandKey; b: HandKey; u: number } | null {
  const keys = BRACED[hand]
  if (n < keys[0]!.n || n >= keys[keys.length - 1]!.n) return null
  let i = 1
  while (i < keys.length - 1 && n >= keys[i]!.n) i++
  const a = keys[i - 1]!
  const b = keys[i]!
  const x = (n - a.n) / (b.n - a.n)
  return { a, b, u: x * x * (3 - 2 * x) }
}
