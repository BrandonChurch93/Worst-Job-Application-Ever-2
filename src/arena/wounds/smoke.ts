// (Brandon's change note 013, item 13, December 1: after the finishing blast ends the ground glows redder and hotter, scorched and smoking. The Builder, 7:0x PM MT: the arena helper owns the
// smoke over the channel; the wreck keeps ONE soft column at the cap, as in his approved picture of the button left behind. The Builder, 8:05 PM MT: never across the button, the words
// Click to submit or him; 9:17 PM MT: clearance comes before length: 20 px at 1920 from the words' box on every frame of the walk, the landing and the press.)
// What was tried and not taken, in short: a long thin ribbon (unseen at half size, "a stiff grey shard"); a short curling one ("a thin hooked wisp", "a curl of cigarette smoke"); a wide
// torn plume lying over the scorch's upper edge (MEASURED on render h2 at 10310: a low grey smear 140 px wide, no foot, no drift).
// (The sheet critic, 2:33 AM MT, December 2: "from above, smoke is a soft patch that spreads and thins as it rises toward the lens and drifts one way: widest and faintest at its far
// end, broken into two or three puffs, never one width. No part within 60 px of the button's housing on any walk frame". The Builder, 2:44 AM MT: "the column needs a foot on the
// ground, a width that grows and thins, tone that changes along it and drift from frame to frame".)
// (The sheet critic on sheet 77a, 3:36 AM MT, December 2: "one grey smudge on grey ground, not found at 960 unless one knows where it is. Asked: a dark foot on the hottest place of
// the upper bed, darker than the ground under it, widening and tearing as it drifts one way." MEASURED on draw h6 at 10310: the foot at page (952, 503) stood on dark grey ash, level
// (95, 91, 89), and a smoke of level 115 is not seen on that. The hottest of the upper bed lies at page x 1160 to 1260, y 470 to 545, 60 px from the frame's right edge in the walk's
// lens.) So the foot stands there, near black, on the glowing bed; the puffs rise toward the lens more than they travel: they widen in place to 90 px and more at 960, pale as they
// rise, and lean to the left, up the page. The band between the words' box and the housing left of the bed is 116 px high: nothing wider than that can pass through it, so the
// smoke does not go that way. rim: 60 px from the housing, which stands 7 px outside the button's box. words: the critic's 40 px at 960 under the words' box.
// So it is drawn as smoke is seen from above: a small dark foot on the hot bed above the cap, and puffs that leave it one after another, drift one way (to the right, along the
// scorch's upper edge, under the words and then past their right end), grow, pale and thin out as they go. Each puff is its own soft torn patch, some thick and some thin, so the far end
// stands in two or three puffs with gaps between; they move, so no two frames a second apart are alike.
// Film only: it hangs in the wreck's own group, which is drawn only while the film runs. By day, from the frame the blast ends, through the walk, the landing and the press, on the ground alone.
import * as THREE from 'three'
import { KEEP } from '../clear'
import { PAGE } from '../layout'
import { SIZE } from '../../boss/look1/pose'
import { WORDS } from './arrow'
import { now } from './stuff'

// foot: where it leaves the ground, page px (MEASURED on render h1 at 10238: the red patch of the upper bed nearest the cap lies at page x 905 to 1010, y 490 to 505). end: where a puff
// has thinned to nothing. bow: how a puff gathers way (over 1: slow at the foot, faster as the air takes it, so the puffs stand closer at the foot and apart at the far end).
// high: how far over the floor the smoke stands at the foot and at the end, px. puffs: how many are on the way at once. cross: the frames one takes from the foot to the end.
// r: a puff's radius at the foot and at the end, page px (a page px is 0.985 px of the film at 960 in the home view after the blast); grow: how it gets there. size, thin: each puff's
// own share of that radius and of the thickness (the thin ones are the gaps between the far puffs). sway: how far a puff leaves the straight way to either side by the end, px.
// dense: how thick a puff is at its thickest (1: solid); fade: how it thins with its way. torn: how far its rim is torn in and out, as a share of its radius; grain: the size of one
// tear, px; mottle: how much paler and darker folds show inside it. lit: how much paler its side toward the room's light is.
// root: the foot itself, which stays: its radius, px, and how thick it is. grey: the tone at the foot and at the end (a number of light: 0.18 is drawn near level 115 of 255, 0.36 near 160).
// out: frames the smoke takes to reach its whole length after the blast. rim, words, walk: the least clear ground, page px, between any of it and the Submit button's box, the words'
// box and the arrow's walk. cold: its share of full thickness at the blast's end, when the ground is hottest.
export const SMOKE = {
  foot: [1205, 505], end: [1145, 492], bow: 1.35, high: [5, 30], puffs: 6, cross: 320, r: [15, 46], grow: 0.75, size: [0.8, 1.2], thin: [0.5, 1], sway: 6,
  dense: 0.9, fade: 0.7, torn: 0.3, grain: 22, mottle: 0.3, lit: 0.4, root: { r: 14, dense: 0.85 }, grey: [0.03, 0.34], out: 150, rim: 67, words: 41, walk: 60, cold: 0.7,
} as const

// (The Builder, 5:19 AM MT, December 2: "THE SMOKE of the walk is the arena's from now ... Keep your s3 behind its switch, off; delete nothing.") The switch: with it off none of
// this smoke is drawn on any frame; everything below stays as it was.
export const SMOKE_DRAWN = false
// How much of the smoke is there at a film frame, 0 to 1: nothing before the blast is gone; from there thicker as the ground cools, and it stays.
// (Its own pace, not the ground's heat: the heat stays high through the walk, the critic's ask on sheet 71b, and the smoke must not wait for it.)
export const SMOKE_THICK = [0.8, 200] as const
export const smokeOn = (f: number, gone: number): number => (f <= gone ? 0 : SMOKE.cold + (1 - SMOKE.cold) * SMOKE_THICK[0] * (1 - Math.exp(-(f - gone) / SMOKE_THICK[1])))
// Nothing of a puff lies farther from its middle than this times its radius (its rim is torn in and out by `torn`).
export const SMOKE_REACH = 1.45
// A puff that has gone the share `age` of its way (0 at the foot, 1 at the end): its middle on the straight way, page px, its radius before its own share, and how thick it still is (0 to 1).
export function smokePuff(age: number): { x: number; y: number; r: number; thick: number } {
  const a = Math.max(0, Math.min(1, age)), k = Math.pow(a, SMOKE.bow)
  return {
    x: SMOKE.foot[0] + (SMOKE.end[0] - SMOKE.foot[0]) * k, y: SMOKE.foot[1] + (SMOKE.end[1] - SMOKE.foot[1]) * k,
    r: SMOKE.r[0] + (SMOKE.r[1] - SMOKE.r[0]) * Math.pow(a, SMOKE.grow), thick: Math.pow(1 - a, SMOKE.fade) * Math.min(1, a / 0.06),
  }
}
// The share of its way the puff number k (0: the youngest) has gone, `t` frames after the blast ended. The same sum as in the shader below.
export function smokeAge(k: number, t: number): number {
  const s = (t * SMOKE.puffs) / SMOKE.cross
  return (s - Math.floor(s) + k) / SMOKE.puffs
}
// How far along the way the smoke has come `t` frames after the blast ended, as a share of the way.
export const smokeReach = (t: number): number => 0.15 + Math.max(0, Math.min(1, t / SMOKE.out))
// How far the box of half sizes (hw, hh) about (cx, cy) lies from (px, py), page px; 0 on it.
const offBox = (px: number, py: number, cx: number, cy: number, hw: number, hh: number): number => Math.hypot(Math.max(0, Math.abs(px - cx) - hw), Math.max(0, Math.abs(py - cy) - hh))
// The least clear ground, page px, between any of the smoke and the Submit button's box, the words' box, and the arrow's walk with the place he kneels (the straight line from where
// he stands to where he kneels). Seen from above, counted with the widest puff there can be at every place of the way, swayed as far as a puff sways, and with the foot.
export function smokeClear(): { button: number; words: number; walk: number; foot: number } {
  let button = Infinity, words = Infinity, walk = Infinity
  const ax = KEEP.stand.x, bx = KEEP.kneel.x, y0 = KEEP.kneel.y
  const dx = SMOKE.end[0] - SMOKE.foot[0], dy = SMOKE.end[1] - SMOKE.foot[1], len = Math.hypot(dx, dy)
  const take = (x: number, y: number, r: number): void => {
    button = Math.min(button, offBox(x, y, KEEP.button.x, KEEP.button.y, SIZE.button.w / 2, SIZE.button.h / 2) - r)
    words = Math.min(words, offBox(x, y, WORDS.x, WORDS.y, WORDS.half[0], WORDS.half[1]) - r)
    walk = Math.min(walk, Math.hypot(x - Math.max(ax, Math.min(bx, x)), y - y0) - r)
  }
  for (let i = 0; i <= 200; i++) {
    const p = smokePuff(i / 200), r = SMOKE_REACH * SMOKE.size[1] * p.r
    for (const side of [-1, 0, 1]) take(p.x + (-dy / len) * side * SMOKE.sway * (i / 200), p.y + (dx / len) * side * SMOKE.sway * (i / 200), r)
  }
  take(SMOKE.foot[0], SMOKE.foot[1], SMOKE.root.r * 1.4)
  return { button, words, walk, foot: offBox(SMOKE.foot[0], SMOKE.foot[1], KEEP.button.x, KEEP.button.y, SIZE.button.w / 2, SIZE.button.h / 2) - SMOKE.root.r * 1.4 }
}

// What the smoke reads for the picture now drawn: x how much of it is there (smokeOn times the day), y the film frame the blast ended.
export const smokeNow = { value: new THREE.Vector2(0, 1e9) }

const glf = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n))
const SMOKE_VERTEX = /* glsl */ `
varying vec2 vP;
void main() {
  // (the sheet lies over the ground along the way the smoke drifts, a little higher toward its far end; vP is the place on the ground under it, in the arena's frame)
  vP = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`
const SMOKE_FRAGMENT = /* glsl */ `
uniform float uFrame;
uniform vec2 uOn;
varying vec2 vP;
float sHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float sNoise( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( sHash( i ), sHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( sHash( i + vec2( 0.0, 1.0 ) ), sHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
float sOwn( float n ) { return fract( sin( n * 127.1 + 31.7 ) * 43758.5453 ); }
void main() {
  float t = uFrame - uOn.y;
  if ( t < 0.0 ) discard;
  vec2 foot = vec2( ${glf(SMOKE.foot[0] - PAGE.w / 2)}, ${glf(PAGE.h / 2 - SMOKE.foot[1])} );
  vec2 run = vec2( ${glf(SMOKE.end[0] - SMOKE.foot[0])}, ${glf(SMOKE.foot[1] - SMOKE.end[1])} );
  vec2 nor = normalize( vec2( -run.y, run.x ) );
  float s = t * ${glf(SMOKE.puffs)} / ${glf(SMOKE.cross)}, s0 = floor( s );
  float reach = 0.15 + clamp( t / ${glf(SMOKE.out)}, 0.0, 1.0 );
  // (the foot: a small dark knot where the smoke leaves the bed; it stays, its rim wavering)
  float dr = length( vP - foot ) / ${glf(SMOKE.root.r)} * ( 1.0 + 0.5 * ( sNoise( vP / 7.0 + vec2( 0.0, t * 0.02 ) ) - 0.5 ) );
  float cover = ${glf(SMOKE.root.dense)} * ( 1.0 - smoothstep( 0.3, 1.0, dr ) );
  vec3 col = vec3( ${glf(SMOKE.grey[0] * 0.85)} ) * cover;
  // (the puffs, the youngest first: an older one stands higher, nearer the lens, and lies over the younger)
  for ( int k = 0; k < ${SMOKE.puffs}; k++ ) {
    float id = s0 - float( k );
    float age = ( s - id ) / ${glf(SMOKE.puffs)};
    float h1 = sOwn( id ), h2 = sOwn( id + 0.37 ), h3 = sOwn( id + 0.71 );
    vec2 c = foot + run * pow( age, ${glf(SMOKE.bow)} ) + nor * ${glf(SMOKE.sway)} * ( 2.0 * h1 - 1.0 ) * age;
    float r = ( ${glf(SMOKE.r[0])} + ${glf(SMOKE.r[1] - SMOKE.r[0])} * pow( age, ${glf(SMOKE.grow)} ) ) * mix( ${glf(SMOKE.size[0])}, ${glf(SMOKE.size[1])}, h2 );
    vec2 o = ( vP - c ) / r;
    float d = length( o );
    if ( d > 1.5 ) continue;
    // (its tears go with it and change slowly)
    vec2 q = o * r / ${glf(SMOKE.grain)};
    float n = sNoise( q + vec2( id * 7.3, id * 3.1 + t * 0.004 ) ), n2 = sNoise( q * 2.7 + vec2( id * 1.7 + 9.0, t * 0.006 ) );
    float dd = d * ( 1.0 + ${glf(SMOKE.torn)} * ( 2.0 * ( 0.65 * n + 0.35 * n2 ) - 1.0 ) );
    float a = ${glf(SMOKE.dense)} * pow( 1.0 - age, ${glf(SMOKE.fade)} ) * smoothstep( 0.0, 0.06, age ) * mix( ${glf(SMOKE.thin[0])}, ${glf(SMOKE.thin[1])}, h3 )
      * ( 1.0 - smoothstep( 0.55, 1.0, dd ) ) * ( 1.0 - ${glf(SMOKE.mottle)} * n2 ) * ( 1.0 - smoothstep( reach - 0.15, reach, age ) );
    // (darker at the foot, paling as it goes; its side toward the room's light a little paler, so a puff has a body)
    float g = mix( ${glf(SMOKE.grey[0])}, ${glf(SMOKE.grey[1])}, pow( age, 0.8 ) ) * ( 1.0 + ${glf(SMOKE.lit)} * clamp( ( o.y - o.x ) * 0.7, -1.0, 1.0 ) );
    col = col * ( 1.0 - a ) + vec3( g ) * a;
    cover = cover + ( 1.0 - cover ) * a;
  }
  float alpha = cover * uOn.x;
  if ( alpha <= 0.002 ) discard;
  gl_FragColor = vec4( col / max( cover, 1e-4 ), alpha );
}
`
// The smoke's mesh, in the arena's frame (x right, y up, the page's middle at 0): one sheet along the way the puffs drift, wide enough for the widest of them. The wreck shows it only
// while smokeNow.x is over 0.
export function smokeMesh(): THREE.Mesh {
  const g = new THREE.BufferGeometry()
  const fx = SMOKE.foot[0] - PAGE.w / 2, fy = PAGE.h / 2 - SMOKE.foot[1], dx = SMOKE.end[0] - SMOKE.foot[0], dy = SMOKE.foot[1] - SMOKE.end[1], len = Math.hypot(dx, dy)
  const ux = dx / len, uy = dy / len, wide = SMOKE_REACH * SMOKE.size[1] * SMOKE.r[1] + SMOKE.sway + 2, segs = 12
  const at: number[] = [], index: number[] = []
  for (let i = 0; i <= segs; i++) {
    const along = -wide + ((len + 2 * wide) * i) / segs, z = SMOKE.high[0] + (SMOKE.high[1] - SMOKE.high[0]) * Math.max(0, Math.min(1, along / len))
    for (const side of [-1, 1]) at.push(fx + ux * along - uy * side * wide, fy + uy * along + ux * side * wide, z)
    if (i < segs) index.push(2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2)
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setIndex(index)
  const m = new THREE.ShaderMaterial({ uniforms: { uFrame: now.frame, uOn: smokeNow }, vertexShader: SMOKE_VERTEX, fragmentShader: SMOKE_FRAGMENT, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  const mesh = new THREE.Mesh(g, m)
  mesh.frustumCulled = false
  return mesh
}
