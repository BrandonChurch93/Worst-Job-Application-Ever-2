// The kept ground. (The sheet critic on sheet 70, December 1, 7:55 PM MT: "under the button, in the slit, in both rings and along his walk the ground stays the join's own ground, pixel for
// pixel, and your ground is feathered in over the next 20 to 30 px.") Note 013, item 14: the walk, the landing and the press do not change. So where the figure walks, where the button lies
// and where the words stand, the ground is the one of the join (cb4be3a6), drawn with its own stuff (old.ts); the new ground of item 13 lies everywhere else and meets it in a soft edge.
// Arena px here: x to the right from the page's middle, y up from it.
import { PAGE } from '../layout'
import { KEEP, walkLine, wordsBox } from '../clear'
import { SIZE } from '../../boss/look1/pose'

// `button`: px round the button's outline (its housing is 9 px, the ring round it up to 24 page px at the widest lens). `words`: px round the words' own letters.
// `walk`: the figure's body about the line its feet walk: its middle lies `shift` px off the line (page px); walking, nothing of it with its ring of 10 px lies farther than `r` px from
// that line; where he kneels at the button he stands taller and wider: `end` px round the line's end. (MEASURED in the join's pictures at 10166, 10237, 10310 and 10370.) `soft`: px over which the two grounds meet.
// `along`: so that it does not read as an island the soft edge is drawn out along the track of the blast, which runs through the button and the walk: a px along the page counts this
// much of a px across it. `ragged`: the edge wanders outward by up to so many px, in tongues. Both lie outside the kept ground proper, which is whole.
// `from`, `over`: the film frames after the boss is gone at which the kept ground starts to come in, and how many frames it takes (0: at once).
export const KEPT = { button: 32, words: { half: [96, 16], more: 24 }, walk: { shift: [10, -30], r: 64, end: 78 }, soft: 40, along: 0.3, ragged: 24, from: 0, over: 0 } as const

const glf = (v: number): string => v.toFixed(1)
const ax = (x: number): number => x - PAGE.w / 2, ay = (y: number): number => PAGE.h / 2 - y

interface Zone { button: [number, number]; half: [number, number]; words: [number, number]; wordsHalf: [number, number]; a: [number, number]; b: [number, number] }
let zone: Zone | null = null
// The three shapes in arena px: the button's box, the words' box and the line of the walk.
export function keptZone(): Zone {
  if (zone) return zone
  const w = walkLine(), wb = wordsBox()
  zone = {
    button: [ax(KEEP.button.x), ay(KEEP.button.y)], half: [SIZE.button.w / 2, SIZE.button.h / 2],
    words: [ax((wb.x0 + wb.x1) / 2), ay((wb.y0 + wb.y1) / 2)], wordsHalf: [KEPT.words.half[0], KEPT.words.half[1]],
    a: [ax(w.from.x + KEPT.walk.shift[0]), ay(w.from.y + KEPT.walk.shift[1])], b: [ax(w.to.x + KEPT.walk.shift[0]), ay(w.to.y + KEPT.walk.shift[1])]
  }
  return zone
}

const boxOff = (x: number, y: number, c: readonly [number, number], h: readonly [number, number]): number => Math.hypot(Math.max(Math.abs(x - c[0]) - h[0], 0), Math.max(Math.abs(y - c[1]) - h[1], 0))
// How far outside the kept ground a place lies, arena px; 0 or less inside it. The shader's wKeptD is this, line for line.
export function keptOff(x: number, y: number): number {
  const z = keptZone()
  const dx = z.b[0] - z.a[0], dy = z.b[1] - z.a[1]
  const t = Math.min(1, Math.max(0, ((x - z.a[0]) * dx + (y - z.a[1]) * dy) / (dx * dx + dy * dy)))
  return Math.min(boxOff(x, y, z.button, z.half) - KEPT.button, boxOff(x, y, z.words, z.wordsHalf) - KEPT.words.more, Math.hypot(x - z.a[0] - dx * t, y - z.a[1] - dy * t) - KEPT.walk.r, Math.hypot(x - z.b[0], y - z.b[1]) - KEPT.walk.end)
}
// The same for the soft edge: drawn out along the track (no tongues here; the shader's edge wanders outward of this by up to KEPT.ragged px). Never more than keptOff.
export function keptSoft(x: number, y: number): number {
  const z = keptZone(), A = KEPT.along
  const dx = z.b[0] - z.a[0], dy = z.b[1] - z.a[1], long = Math.hypot(dx, dy)
  const s = ((x - z.a[0]) * dx + (y - z.a[1]) * dy) / long, across = Math.abs((x - z.a[0]) * dy - (y - z.a[1]) * dx) / long
  const walk = Math.min(Math.hypot(Math.max(-s, s - long, 0) * A, across) - KEPT.walk.r, Math.hypot(Math.max(s - long, 0) * A, Math.max(0, long - s), across) - KEPT.walk.end)
  const button = Math.hypot(Math.max(Math.abs(x - z.button[0]) - z.half[0], 0) * A, Math.max(Math.abs(y - z.button[1]) - z.half[1], 0)) - KEPT.button
  return Math.min(button, boxOff(x, y, z.words, z.wordsHalf) - KEPT.words.more, walk)
}
const smooth = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
// How much of the new ground is drawn at a place (1: all of it, 0: none), and how much of the join's, when the kept ground is in by `k` (0 to 1).
// The join's ground stays whole under the first half of the soft edge while the new one comes in over it; over the second half the join's goes out under the new one. So the floor never shows through between them.
export const keptNew = (x: number, y: number, k = 1): number => 1 - Math.min(1, Math.max(0, 2 * k - 1)) * (1 - smooth(0, KEPT.soft / 2, keptSoft(x, y)))
export const keptOld = (x: number, y: number, k = 1): number => Math.min(1, Math.max(0, 2 * k)) * (1 - smooth(KEPT.soft / 2, KEPT.soft, keptSoft(x, y)))
// How far the kept ground is in at a film frame: 0 until the boss is gone, 1 from `over` frames after.
export const keptIn = (f: number, gone: number): number => (f < gone + KEPT.from ? 0 : KEPT.over <= 0 ? 1 : Math.min(1, (f - gone - KEPT.from) / KEPT.over))
// Set at each film frame (index.ts); 0 on every frame before the boss is gone.
export const keptNow = { value: 0 }

// For the shaders. wKeptPick: for what is drawn solid (a crater, a crack): which of the two grounds a px is, in grains across the soft edge; `margin` lets the new one overlap the old by a grain rather than leave a hole.
export function keptGlsl(): string {
  const z = keptZone()
  const v2 = (p: readonly [number, number]): string => `vec2( ${glf(p[0])}, ${glf(p[1])} )`
  return /* glsl */ `
uniform float uKept;
float wKeptD( vec2 p ) {
  vec2 ka = ${v2(z.a)}, kb = ${v2(z.b)};
  float kt = clamp( dot( p - ka, kb - ka ) / dot( kb - ka, kb - ka ), 0.0, 1.0 );
  return min( min( length( max( abs( p - ${v2(z.button)} ) - ${v2(z.half)}, 0.0 ) ) - ${glf(KEPT.button)}, length( max( abs( p - ${v2(z.words)} ) - ${v2(z.wordsHalf)}, 0.0 ) ) - ${glf(KEPT.words.more)} ), min( distance( p, ka + ( kb - ka ) * kt ) - ${glf(KEPT.walk.r)}, distance( p, kb ) - ${glf(KEPT.walk.end)} ) );
}
// (the soft edge: drawn out along the track, wandering outward in tongues; never inside the kept ground proper)
float wKeptHash( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
float wKeptNoise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( wKeptHash( i ), wKeptHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( wKeptHash( i + vec2( 0.0, 1.0 ) ), wKeptHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
float wKeptSoft( vec2 p ) {
  vec2 ka = ${v2(z.a)}, kb = ${v2(z.b)};
  vec2 kd = normalize( kb - ka );
  float ks = dot( p - ka, kd ), kc = abs( kd.x * ( p.y - ka.y ) - kd.y * ( p.x - ka.x ) );
  float kl = distance( ka, kb );
  float walk = min( length( vec2( max( max( -ks, ks - kl ), 0.0 ) * ${glf(KEPT.along)}, kc ) ) - ${glf(KEPT.walk.r)}, length( vec3( max( ks - kl, 0.0 ) * ${glf(KEPT.along)}, max( 0.0, kl - ks ), kc ) ) - ${glf(KEPT.walk.end)} );
  float button = length( max( abs( p - ${v2(z.button)} ) - ${v2(z.half)}, 0.0 ) * vec2( ${glf(KEPT.along)}, 1.0 ) ) - ${glf(KEPT.button)};
  float words = length( max( abs( p - ${v2(z.words)} ) - ${v2(z.wordsHalf)}, 0.0 ) ) - ${glf(KEPT.words.more)};
  float e = min( min( button, words ), walk );
  vec2 q = vec2( dot( p, kd ), kd.x * p.y - kd.y * p.x );
  return e - ${glf(KEPT.ragged)} * ( 0.62 * wKeptNoise( q * vec2( 0.008, 0.026 ) + 3.0 ) + 0.38 * wKeptNoise( q * vec2( 0.03, 0.07 ) + 17.0 ) );
}
float wKeptNew( vec2 p ) { return 1.0 - clamp( 2.0 * uKept - 1.0, 0.0, 1.0 ) * ( 1.0 - smoothstep( 0.0, ${glf(KEPT.soft / 2)}, wKeptSoft( p ) ) ); }
float wKeptOld( vec2 p ) { return clamp( 2.0 * uKept, 0.0, 1.0 ) * ( 1.0 - smoothstep( ${glf(KEPT.soft / 2)}, ${glf(KEPT.soft)}, wKeptSoft( p ) ) ); }
float wKeptPick( vec2 p, float margin ) {
  float grain = wKeptHash( floor( p * 2.0 ) );
  return step( grain * 0.96 + 0.02 + margin, uKept * ( 1.0 - smoothstep( 0.0, ${glf(KEPT.soft)}, wKeptSoft( p ) ) ) );
}
`
}
