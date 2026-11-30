// Lava on the floor of the boss arena, for the film only: the seams fill, flow and spill over their lips, and geysers break out at the film's beats.
// Everything here is a pure function of the film frame (filmFrameNow) and the seed. Outside a frame of the real film nothing of it is made or drawn.
// Frame of `object`: the arena's own. x = page x - 960, y = 540 - page y, z = 0 on the page surface, in page px.
import * as THREE from 'three'
import { CUE, SCENE, filmFrameNow, type CueName } from '../../boss/film/cues'
import { FILM_BREAKS } from '../../boss/film/breaks'
import type { Emitter } from '../../real/types'
import { ARENA, EYE, SEAMS, type Pt } from '../layout'
import { roomDimNow, roomLightNow } from '../roomlight'

export type Light = (e: Emitter) => void

// Every number of the lava, in seconds from a cue or in page px. No film frame is written here: every time is a cue's name.
export const LAVA = {
  // How full the seams stand, cue by cue, 0 the bed to 1 the brim. Before the slam cracks the slabs there is no lava (the seams only glow, as the arena has them).
  level: [['SLAM', 0], ['HIT2', 0.2], ['POWERUP', 0.34], ['ROUND2', 0.5], ['HIT3', 0.64], ['STAGE2', 1]] as readonly (readonly [CueName, number])[],
  // How far it has spilt over the lips, 0 to 1 of `reach`.
  spill: [['STAGE2', 0], ['GALLOP', 0.3], ['BEAMS3', 0.42], ['VOLLEY', 0.62], ['FALL', 0.74], ['FIRE', 0.86], ['GONE', 1]] as readonly (readonly [CueName, number])[],
  // How far it has crusted over, 0 molten to 1 all crust: still molten under the blast, crusting through the walk, and what it is at the last frame of the scene.
  cool: [['WALK', 0], ['PRESS', 0.5]] as readonly (readonly [CueName, number])[],
  coolAtEnd: 0.62,
  // The widest a spill reaches past the lip of a seam.
  // Round one: the seams come to glow over so many seconds from the cue the boss has formed at; after the crack the first
  // lava is there within so many frames.
  glowIn: 1.2,
  wellUp: 14,
  reach: 78,
  flow: 34,
  // The bed of a seam is narrower than its mouth: the share of the width the lava has at the bed.
  bed: 0.3,
  geyser: { rise: 0.22, gravity: 1700, blobs: 96, rounds: 3, smoke: 12 },
  // The health bar, with room round it: no jet may lean across it as the picture from above shows it.
  bar: { x0: ARENA.bar.x0 - 30, y0: ARENA.bar.y0 - 50, x1: ARENA.bar.x1 + 30, y1: ARENA.bar.y1 + 30 }
} as const

const wx = (x: number): number => x - 960
const wy = (y: number): number => 540 - y
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => { const k = clamp01(v); return k * k * (3 - 2 * k) }
const hash = (a: number, b = 0, c = 0): number => {
  const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453
  return s - Math.floor(s)
}
const seconds = (frame: number, from: number): number => (frame - from) / SCENE.fps

// A geyser: where (page px), when it breaks out, how long it jets at full height, how tall and how wide. After it the jet sinks to a low fountain that stays.
export interface Geyser { x: number; y: number; frame: number; jet: number; height: number; width: number }

const onSeam = (id: string, share: number): Pt => {
  const s = SEAMS.find((q) => q.id === id) ?? SEAMS[0]!
  const want = share * s.length
  let i = 1
  while (i < s.points.length - 1 && s.along[i]! < want) i++
  const a = s.points[i - 1]!, b = s.points[i]!
  const k = clamp01((want - s.along[i - 1]!) / Math.max(1e-6, s.along[i]! - s.along[i - 1]!))
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }
}

// The geysers of the scene: the one place where they are put. Each stands on a seam and is timed from a cue.
// They burst where the arrow has just been, never on it: STATED by the camera helper, the pointer is at (440, 660) from HIT3 to GALLOP, at (1400, 500) from BEAMS3 to VOLLEY and at (1340, 240) at FALL. When its path by film frame is in, these rows are read against it.
const ROWS: readonly (readonly [seam: string, share: number, cue: CueName, after: number, jet: number, height: number, width: number])[] = [
  // The second stage: four that walk down the left of the floor toward the arrow; the last breaks out a slab's width from it.
  ['tl', 0.3, 'STAGE2', 0.45, 1.5, 330, 18],
  ['o.l1', 0.45, 'STAGE2', 0.8, 1.6, 390, 21],
  ['l', 0.45, 'STAGE2', 1.15, 1.7, 430, 22],
  ['o.l2', 0.02, 'STAGE2', 1.5, 1.9, 470, 25],
  // The charge: one where the arrow lay a moment ago, one on the far side.
  ['o.l2', 0.3, 'BEAMS3', 0.1, 1.6, 430, 22],
  ['o.r1', 0.55, 'GALLOP', 0.5, 1.5, 370, 20],
  // The three beams.
  ['o.b1', 0.4, 'BEAMS3', 0.5, 1.6, 400, 21],
  ['o.b2', 0.6, 'BEAMS3', 1.0, 1.8, 400, 23],
  // The last volley is fired between two.
  ['o.r1', 0.3, 'VOLLEY', 0.1, 2.0, 420, 24],
  ['o.r2', 0.72, 'VOLLEY', 0.25, 2.0, 420, 24],
  // The fall: lava wells up round the wreck.
  ['bl', 0.5, 'FALL', 0.3, 1.4, 360, 22],
  ['br', 0.8, 'FALL', 0.42, 1.4, 200, 23],
  ['tr', 0.7, 'FALL', 0.55, 1.3, 310, 21]
]

export function geysers(): Geyser[] {
  return ROWS.map(([seam, share, cue, after, jet, height, width]) => ({ ...onSeam(seam, share), frame: CUE[cue] + after * SCENE.fps, jet, height, width }))
}

// Where the head of a jet is drawn as the picture from above shows it: everything that stands leans up the screen and to the left.
export const headOf = (g: Geyser): Pt => ({ x: g.x + (ARENA.leanX - wx(g.x) / EYE) * g.height, y: g.y - (ARENA.lean - wy(g.y) / EYE) * g.height })

// How tall a geyser stands at a film frame, as a share of its height: 0 before it, 1 while it jets, a low fountain after.
export function geyserUp(g: Geyser, frame: number): number {
  const t = seconds(frame, g.frame)
  if (t <= 0) return 0
  const up = smooth(t / LAVA.geyser.rise)
  const down = smooth((t - g.jet) / 0.7)
  const low = 0.16 + 0.04 * Math.sin(t * 5.1 + g.x)
  return up * (1 + (low - 1) * down) * (1 + 0.06 * Math.sin(t * 23 + g.y))
}

const keyed = (keys: readonly (readonly [CueName, number])[], frame: number, eased: boolean): number => {
  if (frame <= CUE[keys[0]![0]]) return keys[0]![1]
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1]!, b = keys[i]!
    if (frame <= CUE[b[0]]) {
      const k = (frame - CUE[a[0]]) / Math.max(1, CUE[b[0]] - CUE[a[0]])
      return a[1] + (b[1] - a[1]) * (eased ? smooth(k) : k)
    }
  }
  return keys[keys.length - 1]![1]
}

// The frame the slam cracks the first slab: the list of breaks says it.
const CRACKED = Math.min(...FILM_BREAKS.filter((b) => b.thing === 'slab' && b.how === 'cracked').map((b) => b.frame), CUE.HIT2)

// The state of the seams at a film frame: how full (0 the bed, 1 the brim), how far spilt (0 to 1), how far crusted over (0 to 1).
export function lavaAt(frame: number): { fill: number; spill: number; cool: number; on: boolean; glow: number; lava: number } {
  if (frame <= CUE.FORMED || frame > SCENE.last) return { fill: 0, spill: 0, cool: 0, on: false, glow: 0, lava: 0 }
  // Round one: no lava, the seams only glow from below.
  const glow = smooth(seconds(frame, CUE.FORMED) / LAVA.glowIn)
  if (frame <= CRACKED) return { fill: 0, spill: 0, cool: 0, on: true, glow, lava: 0 }
  const lava = smooth((frame - CRACKED) / LAVA.wellUp)
  // The first of it wells up from the frame of the crack, not from the cue before it.
  const first = LAVA.level[1]!
  const fill = frame <= CUE[first[0]] ? first[1] * smooth((frame - CRACKED) / Math.max(1, CUE[first[0]] - CRACKED)) : keyed(LAVA.level, frame, true)
  const spill = keyed(LAVA.spill, frame, false)
  const last = LAVA.cool[LAVA.cool.length - 1]!
  const cool = frame <= CUE[last[0]] ? keyed(LAVA.cool, frame, false) : last[1] + (LAVA.coolAtEnd - last[1]) * clamp01((frame - CUE[last[0]]) / Math.max(1, SCENE.last - CUE[last[0]]))
  return { fill, spill, cool, on: true, glow, lava }
}

const NOISE = /* glsl */ `
float lavaHash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
vec2 lavaHash2( vec2 p ) { float n = lavaHash( p ); return vec2( n, lavaHash( p + n * 91.7 ) ); }
float lavaNoise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( lavaHash( i ), lavaHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( lavaHash( i + vec2( 0.0, 1.0 ) ), lavaHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
float lavaFbm( vec2 p ) { return 0.5 * lavaNoise( p ) + 0.27 * lavaNoise( p * 2.07 + 13.1 ) + 0.15 * lavaNoise( p * 4.13 + 7.7 ) + 0.08 * lavaNoise( p * 8.3 + 3.3 ); }
// Distance to the nearest edge between cells: the cracks between plates of crust.
float lavaPlates( vec2 p, out float id ) {
  vec2 n = floor( p ), f = fract( p );
  vec2 mg, mr;
  float md = 8.0;
  for ( int j = -1; j <= 1; j++ ) for ( int i = -1; i <= 1; i++ ) {
    vec2 g = vec2( float( i ), float( j ) );
    vec2 o = lavaHash2( n + g );
    vec2 r = g + o - f;
    float d = dot( r, r );
    if ( d < md ) { md = d; mr = r; mg = g; }
  }
  id = lavaHash( n + mg + 5.5 );
  md = 8.0;
  for ( int j = -2; j <= 2; j++ ) for ( int i = -2; i <= 2; i++ ) {
    vec2 g = mg + vec2( float( i ), float( j ) );
    vec2 o = lavaHash2( n + g );
    vec2 r = g + o - f;
    if ( dot( mr - r, mr - r ) > 0.00001 ) md = min( md, dot( 0.5 * ( mr + r ), normalize( r - mr ) ) );
  }
  return md;
}
// Heat to light: dark crust, deep red, orange, yellow. No white: that is kept for the hero's beam and the boss's core. Above 1 so the lens glows on it.
vec3 lavaRamp( float t ) {
  vec3 c = mix( vec3( 0.02, 0.012, 0.01 ), vec3( 0.4, 0.026, 0.004 ), smoothstep( 0.0, 0.3, t ) );
  c = mix( c, vec3( 1.35, 0.24, 0.015 ), smoothstep( 0.25, 0.52, t ) );
  c = mix( c, vec3( 2.2, 0.66, 0.05 ), smoothstep( 0.5, 0.76, t ) );
  return mix( c, vec3( 2.7, 1.5, 0.26 ), smoothstep( 0.76, 1.0, t ) );
}
`

// The lava that lies: one stuff for the seams, the joints and the pools at the feet of the geysers.
// aLava: x the distance from the middle line (signed, px), y the way along (px), z the half width of the channel (px), w the most it may reach past the channel (px).
// aOut: the direction away from the middle line on the floor, for the light on the rim.
// It is drawn twice. The first pass draws each body whole, with its dark rim and what it does to the floor beside it; the second draws only the inside of each over that, so where two bodies meet (a joint, a pool on a seam) no rim crosses the lava.
type Uniforms = Record<string, THREE.IUniform>
const lyingUniforms = (): Uniforms => ({
  uTime: { value: 0 }, uFill: { value: 0 }, uSpill: { value: 0 }, uCool: { value: 0 }, uRoom: { value: 0 },
  uDeep: { value: ARENA.seamDepth }, uLean: { value: new THREE.Vector2(ARENA.leanX, ARENA.lean) }, uFlow: { value: LAVA.flow }, uBed: { value: LAVA.bed }, uJet: { value: 0 }, uGlow: { value: 1 }, uLava: { value: 1 }
})
function lyingStuff(shared: Uniforms, pass: 0 | 1, round = false): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, uPass: { value: pass }, uRound: { value: round ? 1 : 0 } },
    vertexShader: /* glsl */ `
      attribute vec4 aLava;
      attribute vec4 aOut;
      attribute float aEnd;
      varying float vEnd;
      uniform float uFill, uDeep, uBed, uRound;
      uniform vec2 uLean;
      varying vec4 vLava;
      varying vec4 vOut;
      varying vec2 vAt;
      void main() {
        vLava = aLava;
        vOut = aOut;
        vEnd = aEnd;
        vAt = position.xy;
        // In its channel the lava stands as deep as it has filled; past the lips it lies on the floor.
        bool channel = abs( aLava.x ) <= aLava.z + 0.01;
        float z = channel ? mix( -uDeep + 3.0, 1.1, uFill ) : 1.1;
        // The channel is a trench that narrows to its bed: the lava is as wide as the trench is where it stands.
        float narrow = channel ? ( 1.0 - mix( uBed, 1.0, uFill ) ) * ( 1.0 - uRound ) : 0.0;
        vec3 p = vec3( position.xy - aOut.xy * abs( aLava.x ) * narrow + uLean * min( z, 0.0 ), z );
        gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uFill, uSpill, uCool, uRoom, uFlow, uPass, uRound, uJet, uGlow, uLava;
      varying vec4 vLava;
      varying vec4 vOut;
      varying vec2 vAt;
      varying float vEnd;
      ${NOISE}
      void main() {
        float d = abs( vLava.x );
        float half_ = vLava.z;
        // The edge of the lava: the lips of the channel, and past them lobes that grow with the spill.
        float lobe = lavaFbm( vAt * 0.011 + 3.7 );
        lobe = smoothstep( 0.28, 0.78, lobe );
        float crinkle = ( lavaFbm( vAt * 0.07 ) - 0.5 ) * 9.0 * uSpill;
        float full = smoothstep( 0.82, 1.0, uFill );
        float edge = half_ + full * ( 2.5 + vLava.w * uSpill * ( 0.16 + 0.84 * lobe ) + crinkle );
        float inside = edge - d;
        // What the lava does to the floor beside it: it chars a rim and throws its light, more as the room darkens.
        if ( inside < 0.0 ) {
          if ( uPass > 0.5 ) discard;
          float away = -inside;
          float lit = 0.25 + 0.75 * uRoom;
          float far = clamp( ( half_ + vLava.w + 150.0 - d ) / 110.0, 0.0, 1.0 );
          float glow = ( 0.5 * exp( -away / 9.0 ) + ( 0.17 * exp( -away / 42.0 ) + uJet * 0.5 * exp( -away / 85.0 ) ) * far * far * vEnd ) * lit * ( 1.0 - 0.7 * uCool ) * max( uFill, 0.16 * uGlow * ( 1.0 - uLava ) );
          float low = dot( vOut.xy, vec2( 0.55, -0.83 ) ) * 0.5 + 0.5;
          float charred = full * ( 0.62 * exp( -away / 3.0 ) + 0.3 * low * exp( -away / 8.0 ) );
          gl_FragColor = vec4( vec3( 1.9, 0.52, 0.05 ) * glow, charred );
          if ( gl_FragColor.a + glow < 0.004 ) discard;
          return;
        }
        // 0 at the edge, 1 over the channel.
        float core = 1.0 - smoothstep( half_ * 0.5, half_ + 16.0, d );
        float span = clamp( inside / max( 1.0, edge - half_ ), 0.0, 1.0 );
        // The lava runs along its channel, fastest in the middle; what has spilt creeps outward.
        vec2 along = vOut.zw;
        vec2 run = along * uTime * uFlow * ( 0.25 + 0.75 * core ) + vOut.xy * uTime * 5.0 * ( 1.0 - core );
        vec2 q = vAt - run;
        q += 7.0 * vec2( lavaNoise( q * 0.03 + uTime * 0.11 ), lavaNoise( q * 0.03 + 9.1 - uTime * 0.09 ) );
        float id;
        float gap = lavaPlates( q / 30.0, id ) * 30.0;
        float id2;
        float gap2 = lavaPlates( ( q + 40.0 ) / 7.5, id2 ) * 7.5;
        // How much of it has crusted: more toward the edge and as it cools; the channel stays open.
        float crust = clamp( 0.3 + 0.5 * ( 1.0 - core ) - 0.42 * core + uCool * 0.9 + ( id - 0.5 ) * 1.5, 0.0, 1.0 );
        crust = smoothstep( 0.3, 0.75, crust );
        float crack = 1.0 - smoothstep( 0.4, 1.9 + 2.2 * ( 1.0 - crust ), gap );
        float fine = 1.0 - smoothstep( 0.3, 1.4, gap2 );
        float swirl = lavaFbm( q * 0.045 + vec2( uTime * 0.2, 0.0 ) );
        // The hot line: the fastest of the flow, wandering from lip to lip along the channel; in a round body it is the middle.
        float wander = half_ * 0.62 * ( 2.0 * lavaNoise( vec2( vLava.y * 0.014 - uTime * 0.16, vLava.z * 3.1 ) ) - 1.0 );
        float off = mix( abs( vLava.x - wander ), d * 0.45, uRound );
        float line = exp( -off * off / 9.0 ) * ( 1.0 - uCool );
        float lip = smoothstep( half_ * 0.4, half_, d ) * step( d, half_ + 1.0 );
        // Plates of crust drift down the channel beside the hot line.
        crust = mix( crust, smoothstep( 0.42, 0.6, id + 0.25 * lip - 0.5 * line + 0.5 * uCool ), core );
        float heat = mix( 0.5 + 0.2 * swirl + 0.1 * core, 0.05 + 0.12 * swirl, crust );
        heat = max( heat, crack * ( 0.66 + 0.1 * core - 0.4 * uCool ) );
        heat = max( heat, fine * 0.42 * ( 1.0 - crust * 0.5 ) * ( 1.0 - uCool ) );
        heat = mix( heat, max( heat, 0.55 + 0.45 * line ), smoothstep( 0.05, 0.4, line ) * ( 1.0 - 0.6 * crust ) );
        // A darker edge under the lips.
        heat *= 1.0 - 0.45 * lip * ( 1.0 - crack );
        // The rim: a dark rolled edge with the room's light on the side that faces it, so the lava has a height.
        float rim = 1.0 - smoothstep( 0.0, 5.0, inside );
        heat *= 1.0 - 0.94 * rim * full;
        heat *= 0.35 + 0.65 * uFill;
        // Before the slabs crack there is no lava: a dull glow from below, deep in the seam.
        heat = mix( ( 0.2 + 0.16 * swirl ) * uGlow * ( 1.0 - 0.8 * smoothstep( 0.0, half_, d ) ), heat, uLava );
        vec3 c = lavaRamp( clamp( heat, 0.0, 1.0 ) );
        float facing = max( 0.0, dot( vOut.xy, vec2( -0.55, 0.83 ) ) );
        c += vec3( 0.17, 0.15, 0.14 ) * rim * full * facing * ( 1.0 - 0.6 * uRoom ) * smoothstep( 0.0, 1.5, inside );
        // The crust is rough: a grain on the dark plates.
        c *= 1.0 + ( lavaHash( floor( q * 1.3 ) ) - 0.5 ) * 0.5 * step( heat, 0.3 );
        float cover = uPass > 0.5 ? smoothstep( 2.0, 8.0, inside ) : 1.0;
        gl_FragColor = vec4( c * cover, cover );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  })
}

function ribbons(): THREE.BufferGeometry {
  const half = ARENA.seamHalf
  const reach = LAVA.reach
  const cols = [-(half + reach + 150), -(half + reach + 75), -(half + reach), -(half + reach * 0.5), -(half + 12), -half, -half * 0.5, 0, half * 0.5, half, half + 12, half + reach * 0.5, half + reach, half + reach + 75, half + reach + 150]
  const pos: number[] = [], lava: number[] = [], out: number[] = [], end: number[] = [], index: number[] = []
  for (const seam of SEAMS) {
    const p = seam.points
    const base = pos.length / 3
    for (let i = 0; i < p.length; i++) {
      const a = p[Math.max(0, i - 1)]!, b = p[Math.min(p.length - 1, i + 1)]!
      const l = Math.hypot(b.x - a.x, b.y - a.y) || 1
      // In the arena's frame y points up the screen.
      const tx = (b.x - a.x) / l, ty = -(b.y - a.y) / l
      const nx = -ty, ny = tx
      for (const d of cols) {
        pos.push(wx(p[i]!.x) + nx * d, wy(p[i]!.y) + ny * d, 0)
        lava.push(d, seam.along[i]!, half, reach)
        const s = d < 0 ? -1 : 1
        out.push(nx * s, ny * s, tx, ty)
        // The far light of a seam dies toward its two ends, where the joint throws its own.
        end.push(smooth(Math.min(seam.along[i]!, seam.length - seam.along[i]!) / 110))
      }
    }
    const n = cols.length
    for (let i = 0; i < p.length - 1; i++) {
      for (let c = 0; c < n - 1; c++) {
        const a = base + i * n + c, b = a + 1, d = a + n, e = d + 1
        index.push(a, d, b, b, d, e)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('aLava', new THREE.Float32BufferAttribute(lava, 4))
  g.setAttribute('aOut', new THREE.Float32BufferAttribute(out, 4))
  g.setAttribute('aEnd', new THREE.Float32BufferAttribute(end, 1))
  g.setIndex(index)
  return g
}

// A round of lava: the joints of the seams and the pools at the feet of the geysers. `r` is its channel, `reach` what it may spill.
function round(list: { x: number; y: number; r: number; reach: number }[]): THREE.BufferGeometry {
  const pos: number[] = [], lava: number[] = [], out: number[] = [], end: number[] = [], index: number[] = []
  const spokes = 28
  for (const o of list) {
    const rings = [0, o.r * 0.5, o.r, o.r + 12, o.r + o.reach * 0.5, o.r + o.reach, o.r + o.reach + 75, o.r + o.reach + 150]
    const base = pos.length / 3
    for (let k = 0; k < rings.length; k++) {
      for (let s = 0; s < spokes; s++) {
        const a = (s / spokes) * Math.PI * 2
        const cx = Math.cos(a), cy = Math.sin(a)
        pos.push(wx(o.x) + cx * rings[k]!, wy(o.y) + cy * rings[k]!, 0)
        lava.push(rings[k]!, a * o.r, o.r, o.reach)
        out.push(cx, cy, -cy, cx)
        end.push(1)
      }
    }
    for (let k = 0; k < rings.length - 1; k++) {
      for (let s = 0; s < spokes; s++) {
        const a = base + k * spokes + s, b = base + k * spokes + ((s + 1) % spokes), d = a + spokes, e = b + spokes
        index.push(a, b, d, b, e, d)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('aLava', new THREE.Float32BufferAttribute(lava, 4))
  g.setAttribute('aOut', new THREE.Float32BufferAttribute(out, 4))
  g.setAttribute('aEnd', new THREE.Float32BufferAttribute(end, 1))
  g.setIndex(index)
  return g
}

// The jet of a geyser: a column of lava that stands, widest at its foot, torn at its head.
function jetStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uHeight: { value: 1 }, uWidth: { value: 1 }, uUp: { value: 0 }, uSeed: { value: 0 } },
    vertexShader: /* glsl */ `
      uniform float uTime, uHeight, uWidth, uUp, uSeed;
      varying vec2 vJet;
      varying float vFace;
      ${NOISE}
      void main() {
        // position: a unit column, xy on the unit circle, z from 0 to 1.
        float v = position.z;
        float a = atan( position.y, position.x );
        float wide = uWidth * ( 0.5 + 0.9 * pow( 1.0 - v, 3.0 ) + 0.75 * v * v ) * ( 0.75 + 0.5 * lavaNoise( vec2( a * 1.3 + uSeed, v * 6.0 - uTime * 7.0 ) ) );
        vec2 sway = uWidth * 0.9 * v * v * vec2( sin( uTime * 6.3 + uSeed + v * 4.0 ), cos( uTime * 5.1 + uSeed * 1.7 + v * 3.0 ) );
        vec3 p = vec3( position.xy * wide + sway, v * uHeight * uUp );
        vJet = vec2( a, v );
        vec4 mv = modelViewMatrix * vec4( p, 1.0 );
        vec3 n = normalize( normalMatrix * vec3( position.xy, 0.0 ) );
        vFace = abs( n.z );
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uHeight, uUp, uSeed;
      varying vec2 vJet;
      varying float vFace;
      ${NOISE}
      void main() {
        float v = vJet.y;
        float run = v * uHeight * uUp / 26.0 - uTime * 9.0;
        float n = lavaFbm( vec2( vJet.x * 1.6 + uSeed, run ) );
        float torn = smoothstep( 0.5, 1.0, v ) * 1.25;
        if ( n < torn - 0.12 ) discard;
        float heat = 0.72 + 0.5 * n + 0.2 * vFace - 0.4 * v;
        // Clots of cooler lava ride up in it.
        heat -= 0.5 * smoothstep( 0.66, 0.82, lavaNoise( vec2( vJet.x * 3.0 + uSeed * 2.0, run * 1.7 ) ) );
        vec3 c = lavaRamp( clamp( heat, 0.2, 1.0 ) );
        gl_FragColor = vec4( c * ( 0.8 + 0.5 * vFace ), 1.0 );
      }`,
    // Drawn with the lava that lies, after whatever shades the room.
    transparent: true,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  })
}

export interface Lava {
  object: THREE.Group
  // What stands (the jets and the blobs): the arena stands it upright with its pillars for a low lens.
  standing: THREE.Group
  pose(light?: Light): void
  dispose(): void
}

export function makeLava(seed: number): Lava {
  const root = new THREE.Group()
  root.name = 'arena-lava'
  const standing = new THREE.Group()
  standing.name = 'arena-lava-standing'
  const list = geysers()

  const shared = lyingUniforms()
  const stuffs = [lyingStuff(shared, 0), lyingStuff(shared, 1)]
  const jointStuff = lyingStuff(shared, 0, true)
  const lying: THREE.Mesh[] = []
  // The order they are drawn in: the seams whole, the joints, the pools, then the insides of the seams over all of them.
  const lay = (g: THREE.BufferGeometry, pair: THREE.ShaderMaterial[], order = 6): void => {
    pair.forEach((m, pass) => {
      const mesh = new THREE.Mesh(g, m)
      mesh.frustumCulled = false
      mesh.renderOrder = pass ? 7 : order
      // The page's view gives every mesh its part's order unless the mesh says its own.
      mesh.userData.order = mesh.renderOrder
      lying.push(mesh)
      root.add(mesh)
    })
  }
  const seamsGeo = ribbons()
  lay(seamsGeo, stuffs)
  // The joints, where three seams meet.
  const ends = new Map<string, Pt>()
  for (const s of SEAMS) for (const p of [s.points[0]!, s.points[s.points.length - 1]!]) ends.set(`${Math.round(p.x)},${Math.round(p.y)}`, p)
  const inPage = [...ends.values()].filter((p) => p.x > 4 && p.x < 1916 && p.y > 4 && p.y < 1076)
  const jointsGeo = round(inPage.map((p) => ({ x: p.x, y: p.y, r: ARENA.seamHalf + 12, reach: LAVA.reach * 1.2 })))
  lay(jointsGeo, [jointStuff], 6.2)

  // The pool at the foot of every geyser: its own stuff, because each wells up at its own time.
  const pools = list.map((g) => {
    const own = lyingUniforms()
    const pair = [lyingStuff(own, 0, true)]
    const geo = round([{ x: g.x, y: g.y, r: g.width * 1.6, reach: g.height * 0.36 }])
    const from = lying.length
    lay(geo, pair, 6.4)
    return { meshes: lying.slice(from), geo, pair, u: own }
  })

  // The jets.
  const column = new THREE.CylinderGeometry(1, 1, 1, 18, 26, true)
  column.rotateX(Math.PI / 2)
  column.translate(0, 0, 0.5)
  const jets = list.map((g, i) => {
    const m = jetStuff()
    m.uniforms.uSeed!.value = hash(seed, i, 3) * 40
    m.uniforms.uHeight!.value = g.height
    m.uniforms.uWidth!.value = g.width
    const mesh = new THREE.Mesh(column, m)
    mesh.frustumCulled = false
    mesh.renderOrder = 9
    mesh.userData.order = 9
    const lean = new THREE.Group()
    lean.matrixAutoUpdate = false
    // What stands leans as the pillars do: the picture looks a little from below and from the right.
    lean.matrix.set(1, 0, ARENA.leanX - wx(g.x) / EYE, wx(g.x), 0, 1, ARENA.lean - wy(g.y) / EYE, wy(g.y), 0, 0, 1, 0, 0, 0, 0, 1)
    lean.add(mesh)
    standing.add(lean)
    return { mesh, stuff: m, lean }
  })

  // The blobs every jet throws: balls of lava on thrown paths, read off the frame.
  const per = LAVA.geyser.blobs
  const blobStuff = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false, transparent: true })
  const blobs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), blobStuff, list.length * per)
  blobs.frustumCulled = false
  blobs.renderOrder = 10
  blobs.userData.order = 10
  blobs.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  const tint = new THREE.Color()
  for (let i = 0; i < list.length * per; i++) blobs.setColorAt(i, tint.setRGB(1, 1, 1))
  standing.add(blobs)
  root.add(standing)
  root.visible = false

  const m4 = new THREE.Matrix4()
  const at = new THREE.Vector3(), size = new THREE.Vector3(), turn = new THREE.Quaternion()
  const ahead = new THREE.Vector3(), zAxis = new THREE.Vector3(0, 0, 1)

  const pose = (light?: Light): void => {
    const frame = filmFrameNow()
    const s = frame === null ? null : lavaAt(frame)
    root.visible = !!s && s.on
    if (frame === null || !s || !s.on) return
    const time = seconds(frame, CUE.STAGE2)
    const room = roomLightNow()
    const u = shared
    u.uTime!.value = time
    u.uFill!.value = s.fill
    u.uSpill!.value = s.spill
    u.uCool!.value = s.cool
    u.uRoom!.value = room
    u.uGlow!.value = s.glow
    u.uLava!.value = s.lava
    let n = 0
    list.forEach((g, i) => {
      const t = seconds(frame, g.frame)
      const up = geyserUp(g, frame)
      const jet = jets[i]!, pool = pools[i]!
      jet.mesh.visible = up > 0.01
      pool.meshes.forEach((m) => { m.visible = t > 0 })
      if (t > 0) {
        const pu = pool.u
        pu.uTime!.value = time
        pu.uFill!.value = 1
        // The pool grows while the geyser jets and keeps what it has.
        pu.uSpill!.value = 0.2 + 0.8 * (1 - Math.exp(-t / (g.jet * 0.8)))
        pu.uCool!.value = s.cool
        pu.uRoom!.value = room
        pu.uJet!.value = up
      }
      if (jet.mesh.visible) {
        jet.stuff.uniforms.uTime!.value = time
        jet.stuff.uniforms.uUp!.value = up
        light?.({ x: g.x, y: g.y, z: 40 + g.height * up * 0.35, colour: [1, 0.42, 0.08], power: (0.45 + 0.75 * room) * Math.min(1.2, up * 1.1) * (1 - 0.5 * s.cool), reach: 260 + g.height * 1.4 })
      }
      // The crown: blobs thrown up and outward from the foot again and again while the geyser jets, falling back in
      // arcs to a ring round it. Each is read off the frame.
      const G = LAVA.geyser.gravity
      const where = (px: number, py: number, z: number, v: THREE.Vector3): THREE.Vector3 =>
        v.set(wx(px) + (ARENA.leanX - wx(px) / EYE) * z, wy(py) + (ARENA.lean - wy(py) / EYE) * z, z)
      for (let k = 0; k < per; k++, n++) {
        const id = i * 131 + k
        const every = 0.5 + 0.45 * hash(seed, id, 1)
        const first = hash(seed, id, 2) * every
        const since = t - first
        const round = Math.floor(since / every)
        const born = first + round * every
        const age = t - born
        const vz = Math.sqrt(2 * G * g.height) * (0.55 + 0.5 * hash(seed, id, 5 + round))
        const air = (2 * vz) / G
        if (since < 0 || born > g.jet + 0.2 || age > air) {
          m4.makeScale(0, 0, 0)
          blobs.setMatrixAt(n, m4)
          continue
        }
        const a = hash(seed, id, 3 + round) * Math.PI * 2
        // It lands on a ring: near the foot the pool, far out the spatter.
        const ring = g.height * (0.22 + 0.34 * Math.sqrt(hash(seed, id, 4 + round)))
        const out = ring / air
        const cx = Math.cos(a) * out, cy = Math.sin(a) * out
        const z = vz * age - 0.5 * G * age * age
        where(g.x + cx * age, g.y + cy * age, z, at)
        const dt = 0.012
        where(g.x + cx * (age + dt), g.y + cy * (age + dt), vz * (age + dt) - 0.5 * G * (age + dt) * (age + dt), ahead)
        ahead.sub(at)
        const speed = ahead.length() / dt
        turn.setFromUnitVectors(zAxis, ahead.normalize())
        const r = (2.6 + 5.2 * hash(seed, id, 6 + round)) * (1 - 0.35 * clamp01(age / air))
        // Drawn out along its flight.
        size.set(r, r, r * (1.2 + speed / 260))
        m4.compose(at, turn, size)
        blobs.setMatrixAt(n, m4)
        const hot = 1 - 0.7 * clamp01(age / air)
        blobs.setColorAt(n, tint.setRGB(1.1 + 1.9 * hot, 0.2 + 1.0 * hot * hot, 0.02 + 0.14 * hot * hot * hot))
      }
    })
    blobs.instanceMatrix.needsUpdate = true
    if (blobs.instanceColor) blobs.instanceColor.needsUpdate = true
    // The light of the lava in the seams on what stands near it.
    if (light && s.fill > 0.05) {
      const power = (0.16 + 0.4 * room) * s.fill * (1 - 0.6 * s.cool) * (1 + 0.08 * Math.sin(time * 7.3))
      for (const p of inPage) light({ x: p.x, y: p.y, z: 14, colour: [1, 0.4, 0.07], power, reach: 430 })
    }
  }

  return {
    object: root,
    standing,
    pose,
    dispose(): void {
      seamsGeo.dispose()
      jointsGeo.dispose()
      stuffs.forEach((m) => m.dispose())
      jointStuff.dispose()
      pools.forEach((p) => { p.geo.dispose(); p.pair.forEach((m) => m.dispose()) })
      column.dispose()
      jets.forEach((j) => j.stuff.dispose())
      blobs.geometry.dispose()
      blobStuff.dispose()
      blobs.dispose()
    }
  }
}
