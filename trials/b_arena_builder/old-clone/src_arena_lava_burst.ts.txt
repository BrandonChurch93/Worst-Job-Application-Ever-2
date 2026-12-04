// The slam's jet as the lens from above has it, for the film only (the sheet critic, 07:19Z Dec 2: "a boiling pale-cored round ... with
// spray thrown outward all round in streaks ... of unlike length"; "What goes up comes down"; "It lights"; "never a band").
// A column of thrown lava is a body for a lens that looks along the floor. A lens that looks down on its foot sees a boil: a round
// of pale lava that heaves, a gout in its middle, clots thrown out from it on every side, each
// coming down round it as small splashes that cool, and its light on what stands beside it.
// Everything here is a pure function of the film frame and the seed. Frame: the arena's own (x = page x - 960, y = 540 - page y).
import * as THREE from 'three'
import { CUE, SCENE, type CueName } from '../../boss/film/cues'
import { arrowAt } from '../../boss/film/path'
import type { Emitter } from '../../real/types'
import type { Pt } from '../layout'
import { slabCarry } from './slabs'

// Every number of it, in page px and seconds. No film frame is written here: its times hang on the slam's own event and a cue's name.
export const BURST = {
  // Where it breaks out: on this seam, at this share of its length. The one place to move it. It stands on the far side of the
  // arrow as the lens from above has him, never between him and that lens.
  seam: 'o.l1', share: 0.36,
  // `after`: the frames after the slam's blow at which it breaks out. `rise`: the seconds in which it comes up. `heave`: the one great
  // heave of it, this many frames after this cue (the lens has cut to the picture from above by then; the sheet critic, 08:56Z Dec 2:
  // "two or three frames of a pale heart that swells, then a ring of clots on arcs"): `swells` seconds up, then the ring is thrown.
  // `holds`: the seconds it stands on after the heave began. `falls`: the seconds in which it sinks back.
  after: 4, rise: 0.08, heave: ['HIT2', 2] as readonly [CueName, number], swells: 0.05, holds: 0.16, falls: 0.32,
  // The boiling round: its radius. `crust`: how far its pool lies out past it, a dark scorched rim that sets the pale round off the
  // pale floor. `lobes`: the swells that heave in it. `gout`: the one in its middle, its width in the round's
  // radius and how high it is thrown, least and most.
  // `heart`: what that gout is at the top of the heave: a dome, its half width and its height in the round's radius.
  round: 16, crust: 1.5, lobes: 10, gout: [0.38, 26, 46] as readonly [number, number, number], heart: [1.1, 0.75] as readonly [number, number],
  // What it throws (the sheet critic, 08:56Z Dec 2: "round clots of 6 to 30 px at 1920, pale hot middle, orange body, thin dark skin on
  // the side away from travel, stretched no more than 2 to 1, opaque. No shape with two sharp ends"; "the spray as opaque threads of
  // 6 px or less; no see-through sheet"). `ring`: how many clots the heave throws, all round, within `within` seconds of each other.
  // `early`: the few it spits before the heave, nearer. `reach`: how far out one comes down (least, most: unlike lengths), the early
  // ones this share of it. `air`: how long one flies. `high`: how high its arc stands. `clot`: its radius (least, most; the lens from
  // above has about 2.9 px of a 1920 picture to the page px). `stretch`: how much longer than wide the fastest is drawn out, at most.
  // `thread`: the share of the clots that trail a thread, its half width, and the seconds of flight it is drawn out over.
  // `shade`: the small shade a clot in the air casts on the floor under it: its radius in the clot's and how dark.
  spray: { ring: 34, within: 0.03, early: 12, nearer: 0.55, reach: [70, 190], air: [0.18, 0.29], high: [6, 18], clot: [1.1, 4], stretch: 1.9, thread: [0.4, 0.8, 0.07] as readonly [number, number, number], shade: [1.25, 0.34] as readonly [number, number] },
  // The splash of a clot that is down (the sheet critic, 08:56Z Dec 2: "each splash cools from a yellow middle to red to dark cracked
  // crust over 20 to 40 frames, uneven outline, a burnt rim of 2 to 3 px"): its radius (least, most), the seconds in which it cools
  // (least, most), and what is left of its heat in the cracks of its crust after that (an ember).
  splash: { r: [3, 6.5], dims: [0.36, 0.64] as readonly [number, number], kept: 0.22 },
  // What it keeps clear of the arrow: no clot passes nearer him than the first, none comes down nearer than the second.
  // `drawn`: where the arrow lies as the picture draws him: the middle of the box of his whole outline, x 151 to 257, y 468 to 539,
  // as the acting helper measured it on a straight-down tile of frame 8690 (its mail of 1:49 AM MT Dec 2; within 2 page px; the same
  // place from HIT2 to the crawl). My own grid of dots on 8254 had given (214, 493). The Builder, 1:21 AM MT Dec 2: "the drawn arrow is the truth and the boss and acting helpers bring arrowAt to it. Keep the
  // burst clear of the drawn place by your grid meanwhile". It is kept clear of both until they are one; then this point goes.
  clear: { pass: 60, land: 80, drawn: [204, 503] as readonly [number, number] },
  // Its light: on what stands beside it (the power, the reach and the height of the lamp) and on the floor round its foot (the
  // reach and the strength of the warm round).
  light: { power: 1.1, reach: 420, z: 34, floor: [84, 0.5] as readonly [number, number] },
  // What lies on the floor of it (its pool, its splashes, its light) is drawn late and a little nearer: the order, after the marks and
  // the dust that the slam leaves on the floor round it (the wreck's, drawn late), which would otherwise lie over it and hide it;
  // and by how many px along the line of sight it is taken to lie nearer than the floor, so that it lands on the tops of the plates
  // the slam has broken the floor into, which stand a little proud of it. What stands more than that nearer still hides it.
  over: [46.4, 36] as readonly [number, number],
  // What stays when it has sunk: a pool of this share of the round, and what is left of its heat.
  pool: [0.6, 0.16] as readonly [number, number]
} as const

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => { const k = clamp01(v); return k * k * (3 - 2 * k) }
const hash = (a: number, b = 0, c = 0): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453
  return v - Math.floor(v)
}
const mix = (r: readonly number[], k: number): number => r[0]! + (r[1]! - r[0]!) * k
// GLSL for a vertex shader, after `mv` (the point in the lens's room) and gl_Position are set: the depth of a point `BURST.over[1]` px nearer.
const NEARER = /* glsl */ `
        if ( projectionMatrix[ 3 ][ 3 ] == 0.0 ) {
          vec4 nearer = projectionMatrix * vec4( mv.xyz * max( 0.0, 1.0 - ${BURST.over[1].toFixed(1)} / max( length( mv.xyz ), 1.0 ) ), 1.0 );
          gl_Position.z = nearer.z / nearer.w * gl_Position.w;
        }`

// The frames between which it stands: where it breaks out, where it begins to sink, where it is down.
export function burstSpan(event: number): { begin: number; heave: number; end: number; gone: number } {
  const begin = event + BURST.after
  const heave = Math.max(CUE[BURST.heave[0]] + BURST.heave[1], begin + BURST.rise * SCENE.fps)
  const end = heave + BURST.holds * SCENE.fps
  return { begin, heave, end, gone: end + BURST.falls * SCENE.fps }
}
// How far the heart has swelled on a frame: 0 before the heave, 1 at its top (`swells` seconds on), down again as fast as it rose twice over.
export function burstHeave(event: number, frame: number): number {
  const s = burstSpan(event)
  const t = (frame - s.heave) / SCENE.fps
  if (t <= 0) return 0
  return smooth(t / BURST.swells) * (1 - smooth((t - BURST.swells) / (BURST.swells * 2)))
}
// How much of it stands on a frame, 0 to 1.
export function burstUp(event: number, frame: number): number {
  const s = burstSpan(event)
  if (frame <= s.begin) return 0
  return smooth((frame - s.begin) / (BURST.rise * SCENE.fps)) * (1 - smooth((frame - s.end) / (s.gone - s.end)))
}

// Whom its spray keeps clear of: the arrow where the film's own track has him when it begins to sink, and where the picture draws him.
export function burstClearOf(event: number): Pt[] {
  const hero = arrowAt(Math.round(burstSpan(event).end))
  return [...(hero ? [{ x: hero.x, y: hero.y }] : []), { x: BURST.clear.drawn[0], y: BURST.clear.drawn[1] }]
}

export interface Throw { born: number; air: number; a: number; reach: number; high: number; clot: number; thread: number; r: number; own: number }
// The throws: each is read off the seed. `born`: seconds after it breaks out. None is thrown once it sinks.
export function burstThrows(seed: number, at: Pt, event: number): Throw[] {
  const S = BURST.spray
  const span = burstSpan(event)
  const heaved = (span.heave - span.begin) / SCENE.fps + BURST.swells
  const heroes = burstClearOf(event)
  const out: Throw[] = []
  for (let k = 0; k < S.ring + S.early; k++) {
    const ring = k < S.ring
    // The ring goes with the heave's top, all round, each in its own slice; the early few go where they will, before it.
    const born = ring ? heaved + hash(seed, k, 2) * S.within : hash(seed, k, 2) * Math.max(0, heaved - BURST.swells)
    const a = ring ? ((k + 0.8 * hash(seed, k, 3)) / S.ring) * Math.PI * 2 : hash(seed, k, 4) * Math.PI * 2
    let reach = mix(S.reach, hash(seed, k, 5)) * (ring ? 1 : S.nearer)
    for (const him of heroes) {
      // Shorter where it would pass over him or come down by him; none where that leaves it no length.
      const ux = Math.cos(a), uy = Math.sin(a)
      const along = (him.x - at.x) * ux + (him.y - at.y) * uy
      const off = Math.abs((him.x - at.x) * uy - (him.y - at.y) * ux)
      // (Not all to the edge of the room he is given: that would draw its outline in splashes. Each to its own share of the way there.)
      if (along > 0 && off < BURST.clear.land) reach = Math.min(reach, (along - Math.sqrt(Math.max(0, BURST.clear.land * BURST.clear.land - off * off))) * (0.45 + 0.55 * hash(seed, k, 10)))
    }
    if (reach < BURST.round * 1.6) continue
    // The big ones are few.
    const big = Math.pow(hash(seed, k, 9), 2.2)
    out.push({ born, air: mix(S.air, hash(seed, k, 6)) * (0.6 + 0.4 * reach / S.reach[1]), a, reach, high: mix(S.high, hash(seed, k, 7)), clot: mix(S.clot, big) * (ring ? 1 : 0.7), thread: hash(seed, k, 8) < S.thread[0] ? S.thread[2] * (0.6 + 0.8 * hash(seed, k, 12)) : 0, r: mix(BURST.splash.r, 0.35 * hash(seed, k, 11) + 0.65 * big), own: hash(seed, k, 13) })
  }
  return out
}
// Where a throw is at a share of its flight (0 its start at the round's edge, 1 down): page px and the height over the floor.
export function throwAt(at: Pt, t: Throw, s: number): { x: number; y: number; z: number } {
  const k = clamp01(s)
  const d = BURST.round * 0.55 + (t.reach - BURST.round * 0.55) * k
  return { x: at.x + Math.cos(t.a) * d, y: at.y + Math.sin(t.a) * d, z: 6 * (1 - k) + 4 * t.high * k * (1 - k) }
}

// The splashes of the clots that are down: each cools from a yellow middle to red to a dark cracked crust, its outline uneven,
// a burnt rim round it. Drawn late and a little nearer, as the pool is. Its colour carries: its heat, its own number.
export function splashMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uShown: { value: 1 }, uEmber: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      varying vec3 vOwn;
      void main() {
        vAt = position.xy;
        vOwn = instanceColor.rgb;
        vec4 mv = modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
        gl_Position = projectionMatrix * mv;${NEARER}
      }`,
    fragmentShader: /* glsl */ `
      uniform float uShown, uEmber;
      varying vec2 vAt;
      varying vec3 vOwn;
      void main() {
        float r = length( vAt );
        float a = atan( vAt.y, vAt.x );
        float s = vOwn.g * 40.0;
        // Its outline: uneven, with a tongue or two, never a disc.
        float rim = 0.8 + 0.09 * sin( a * 3.0 + s ) + 0.06 * sin( a * 5.0 - s * 1.7 ) + 0.03 * sin( a * 9.0 + s * 0.6 );
        if ( r > rim ) discard;
        float q = r / rim;
        // Its middle stays hot longest.
        float h = clamp( vOwn.r * ( 1.5 - 0.9 * q ), 0.0, 1.0 );
        vec3 yellow = vec3( 2.2, 1.45, 0.4 ), orange = vec3( 1.45, 0.3, 0.03 ), red = vec3( 0.5, 0.045, 0.012 ), crust = vec3( 0.05, 0.04, 0.036 );
        vec3 c = h > 0.66 ? mix( orange, yellow, ( h - 0.66 ) / 0.34 ) : h > 0.3 ? mix( red, orange, ( h - 0.3 ) / 0.36 ) : mix( crust, red, h / 0.3 );
        // The crust that it cools to is cracked: thin lines with what is left of its heat in them.
        float cell = sin( vAt.x * 8.0 + s ) * sin( vAt.y * 7.0 - s * 1.3 ) + 0.4 * sin( ( vAt.x - vAt.y ) * 12.0 + s * 2.1 );
        float line = 1.0 - smoothstep( 0.0, 0.14, abs( cell ) );
        c = mix( c, red * ( 0.5 + 1.6 * uEmber ), line * ( 1.0 - smoothstep( 0.25, 0.6, h ) ) );
        // A burnt rim.
        c = mix( c, vec3( 0.03, 0.022, 0.018 ), smoothstep( 0.7, 0.92, q ) );
        gl_FragColor = vec4( c, uShown * ( 1.0 - smoothstep( 0.86, 1.0, q ) ) );
      }`,
    transparent: true, depthWrite: false, toneMapped: false, fog: false
  })
}

// The small shade of a clot in the air, on the floor under it.
export function shadeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      varying float vDark;
      void main() {
        vAt = position.xy;
        vDark = instanceColor.r;
        vec4 mv = modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
        gl_Position = projectionMatrix * mv;${NEARER}
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vAt;
      varying float vDark;
      void main() {
        float k = 1.0 - smoothstep( 0.45, 1.0, length( vAt ) );
        if ( k * vDark < 0.01 ) discard;
        gl_FragColor = vec4( 0.03, 0.02, 0.02, k * vDark );
      }`,
    transparent: true, depthWrite: false, toneMapped: false, fog: false
  })
}

// What it throws: round clots, opaque. Pale and hot in the middle of the face the lens sees, orange round that, a thin dark skin
// on the side away from its travel. Its colour carries: its heat, its own number.
export function clotMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying float vAlong;
      varying vec2 vOwn;
      void main() {
        vAlong = position.z;
        vOwn = instanceColor.rg;
        vN = normalize( normalMatrix * mat3( instanceMatrix ) * normal );
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vN;
      varying float vAlong;
      varying vec2 vOwn;
      void main() {
        float face = clamp( normalize( vN ).z, 0.0, 1.0 );
        // Pale yellow in its middle, never white: white is the hero's beam and the boss's core.
        vec3 c = mix( vec3( 1.25, 0.2, 0.02 ), vec3( 2.25, 1.45, 0.4 ), smoothstep( 0.5, 0.95, face ) * vOwn.x );
        c = mix( vec3( 0.5, 0.05, 0.012 ), c, 0.35 + 0.65 * vOwn.x );
        // The skin: thin and dark, on the side away from its travel, a little ragged.
        float skin = smoothstep( -0.2, -0.62, vAlong + 0.16 * sin( vN.x * 9.0 + vOwn.y * 40.0 ) );
        c = mix( c, vec3( 0.09, 0.03, 0.018 ), 0.88 * skin );
        gl_FragColor = vec4( c, 1.0 );
      }`,
    toneMapped: false, fog: false
  })
}


export function threadMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying float vAlong;
      varying float vHot;
      void main() {
        vAlong = position.z;
        vHot = instanceColor.r;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      varying float vAlong;
      varying float vHot;
      void main() {
        // Orange by the clot, deep red to its point.
        gl_FragColor = vec4( mix( vec3( 0.45, 0.04, 0.012 ), vec3( 1.5, 0.34, 0.035 ), vAlong * vAlong ) * ( 0.4 + 0.6 * vHot ), 1.0 );
      }`,
    toneMapped: false, fog: false
  })
}

// The warm round of light on the floor at its foot. It is light: it lies on whatever the lens sees there.
export function glowMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uLit: { value: new THREE.Vector3() } },
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      void main() { vAt = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uLit;
      varying vec2 vAt;
      void main() {
        float f = max( 0.0, 1.0 - length( vAt ) );
        gl_FragColor = vec4( uLit * f * f, 1.0 );
      }`,
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false
  })
}

export interface Burst {
  // What lies on the floor (the round's pool, the splashes, the warm round of light) and what flies and stands (the swells, the spray).
  floor: THREE.Group
  standing: THREE.Group
  // Poses it for a frame of the film; null outside the film or before the slam, and then nothing of it is drawn.
  // Returns its lamp for the bodies that take lamps (the arena's frame, its colour times its power, its reach), or null.
  pose(frame: number | null, o: { room: number; day: number; cool: number; shown: number; light?: (e: Emitter) => void }): { x: number; y: number; z: number; r: number; g: number; b: number; reach: number } | null
  dispose(): void
}

// `at`: its foot on the page. `event`: the frame of the slam's blow, or null when the film has none (then nothing is made to move).
// `where`: a point of the page at a height, in the room of what stands. `markGeo`: the flat round a splash is drawn on, as the jets have it.
export function makeBurst(seed: number, at: Pt, event: number | null, where: (px: number, py: number, z: number, v: THREE.Vector3) => THREE.Vector3, markGeo: THREE.BufferGeometry): Burst {
  const floor = new THREE.Group()
  floor.name = 'arena-lava-burst-floor'
  const standing = new THREE.Group()
  standing.name = 'arena-lava-burst'
  floor.visible = standing.visible = false
  const throws = event === null ? [] : burstThrows(seed, at, event)
  const N = Math.max(1, throws.length)

  // The pool of the round: pale in its middle, orange to its lobed edge.
  const poolStuff = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uCore: { value: new THREE.Vector3() }, uEdge: { value: new THREE.Vector3() }, uCrust: { value: new THREE.Vector3() } },
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      void main() {
        vAt = uv * 2.0 - 1.0;
        vec4 mv = modelViewMatrix * vec4( position, 1.0 );
        gl_Position = projectionMatrix * mv;${NEARER}
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uCore, uEdge, uCrust;
      varying vec2 vAt;
      void main() {
        float r = length( vAt );
        float a = atan( vAt.y, vAt.x );
        // Its outline: uneven and slow, a pool's, never a star's.
        float rim = 0.84 + 0.055 * sin( a * 3.0 + 1.1 + uTime * 2.0 ) + 0.04 * sin( a * 7.0 - 2.3 - uTime * 3.0 ) + 0.03 * sin( a * 11.0 + 0.7 ) + 0.04 * sin( a * 2.0 + 1.7 );
        float k = 1.0 - smoothstep( rim - 0.16, rim, r );
        if ( k < 0.01 ) discard;
        float q = r / rim;
        // Pale in its middle, orange round that, and a dark scorched crust with red in its cracks out to its lobed edge.
        vec3 c = mix( uEdge, uCore, smoothstep( 0.6, 0.12, q ) );
        float crack = 0.5 + 0.5 * sin( a * 13.0 + q * 9.0 ) * sin( a * 7.0 - q * 17.0 + 1.3 );
        vec3 crust = uCrust * ( 0.35 + 1.4 * smoothstep( 0.72, 1.0, crack ) );
        gl_FragColor = vec4( mix( c, crust, smoothstep( 0.56, 0.74, q ) ), k * ( 0.55 + 0.45 * smoothstep( 1.0, 0.6, q ) ) );
      }`,
    transparent: true, depthWrite: false, toneMapped: false, fog: false
  })
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 36), poolStuff)
  pool.frustumCulled = false
  pool.renderOrder = BURST.over[0] + 0.05
  pool.userData.order = BURST.over[0] + 0.05
  floor.add(pool)

  // The warm round of light on the floor at its foot. It is light: it lies on whatever the lens sees there.
  const glowStuff = glowMaterial()
  const glow = new THREE.Mesh(new THREE.CircleGeometry(1, 36), glowStuff)
  glow.frustumCulled = false
  glow.renderOrder = BURST.over[0]
  glow.userData.order = BURST.over[0]
  floor.add(glow)

  // The splashes of the clots that are down: each cools from a yellow middle to red to a dark cracked crust, its outline uneven,
  // a burnt rim round it. Drawn late and a little nearer, as the pool is. Its colour carries: its heat, its own number.
  const splashStuff = splashMaterial()
  const marks = new THREE.InstancedMesh(markGeo, splashStuff, N)
  marks.frustumCulled = false
  marks.renderOrder = BURST.over[0] + 0.02
  marks.userData.order = BURST.over[0] + 0.02
  marks.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  const tint = new THREE.Color()
  for (let i = 0; i < N; i++) marks.setColorAt(i, tint.setRGB(0, 0, 0))
  floor.add(marks)
  // The small shade of a clot in the air, on the floor under it.
  const shadeStuff = shadeMaterial()
  const shades = new THREE.InstancedMesh(markGeo, shadeStuff, N)
  shades.frustumCulled = false
  shades.renderOrder = BURST.over[0] + 0.03
  shades.userData.order = BURST.over[0] + 0.03
  shades.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  for (let i = 0; i < N; i++) shades.setColorAt(i, tint.setRGB(0, 0, 0))
  floor.add(shades)

  // The swells of the round: bodies that heave, pale where they face the lens and orange round their rims.
  const lobeStuff = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uHeat: { value: 1 } },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vN;
      varying float vLow;
      varying vec3 vAt;
      varying vec2 vOwn;
      void main() {
        vec3 p = position;
        float own = instanceColor.r * 40.0;
        vAt = position;
        vOwn = instanceColor.rg;
        // It heaves: lumps that travel over it.
        p *= 1.0 + 0.16 * sin( p.x * 5.0 + uTime * 13.0 + own ) * sin( p.y * 4.3 - uTime * 10.0 + own * 1.7 ) + 0.1 * sin( p.z * 6.1 + uTime * 17.0 + own * 0.6 );
        vN = normalize( normalMatrix * mat3( instanceMatrix ) * normal );
        vLow = position.z;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( p, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uHeat;
      varying vec3 vN;
      varying float vLow;
      varying vec3 vAt;
      varying vec2 vOwn;
      void main() {
        // A swell is pale in the middle of its face, orange round that and deep red at its rim, so that each stands off the next and
        // each is a body: a boil, not one flat star and not a flat pale patch.
        float f = clamp( normalize( vN ).z, 0.0, 1.0 );
        // Pale yellow, never white: white is the hero's beam and the boss's core.
        vec3 c = mix( vec3( 0.62, 0.07, 0.012 ), vec3( 1.45, 0.3, 0.03 ), smoothstep( 0.12, 0.5, f ) );
        // (The heart in its heave is pale over more of its face: it is the hottest of the melt, come up from below.)
        c = mix( c, vec3( 2.3, 1.5, 0.42 ), smoothstep( 0.55 - 0.3 * vOwn.y, 0.92 - 0.2 * vOwn.y, f ) );
        // The skin of the heart as it swells: dark flecks of crust that it carries up, torn apart and thinned as it stretches.
        float s = vOwn.x * 40.0;
        float cell = sin( vAt.x * 6.0 + s ) * sin( vAt.y * 5.3 - s * 1.3 ) + 0.6 * sin( vAt.z * 7.1 + vAt.x * 3.0 + s * 0.7 );
        float fleck = smoothstep( 0.42 + 0.5 * vOwn.y, 0.6 + 0.5 * vOwn.y, cell ) * step( 0.001, vOwn.y );
        c = mix( c, vec3( 0.1, 0.035, 0.02 ), 0.85 * fleck );
        gl_FragColor = vec4( c * uHeat * ( 0.8 + 0.2 * smoothstep( -1.0, 0.4, vLow ) ), 1.0 );
      }`,
    toneMapped: false, fog: false
  })
  const lobes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), lobeStuff, BURST.lobes)
  lobes.frustumCulled = false
  lobes.renderOrder = 10.05
  lobes.userData.order = 10.05
  lobes.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  for (let i = 0; i < BURST.lobes; i++) lobes.setColorAt(i, tint.setRGB(hash(seed, i, 31), 0, 0))
  standing.add(lobes)

  // What it throws: round clots, opaque. Pale and hot in the middle of the face the lens sees, orange round that, a thin dark skin
  // on the side away from its travel. Its colour carries: its heat, its own number.
  const clotStuff = clotMaterial()
  const clots = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), clotStuff, N)
  clots.frustumCulled = false
  clots.renderOrder = 10.02
  clots.userData.order = 10.02
  clots.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  for (let i = 0; i < N; i++) clots.setColorAt(i, tint.setRGB(1, 0, 0))
  standing.add(clots)
  // The thread some trail: thin, opaque, drawn out to a point behind the clot, its thick end inside the clot. One sharp end, never two.
  const threadGeo = new THREE.CylinderGeometry(1, 1, 1, 6, 6, true)
  threadGeo.rotateX(Math.PI / 2)
  threadGeo.translate(0, 0, 0.5)
  {
    const at = threadGeo.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < at.count; i++) {
      const z = at.getZ(i)
      const w = 0.04 + 0.96 * Math.pow(z, 0.7)
      at.setXYZ(i, at.getX(i) * w, at.getY(i) * w, z)
    }
    at.needsUpdate = true
  }
  const threadStuff = threadMaterial()
  const threads = new THREE.InstancedMesh(threadGeo, threadStuff, N)
  threads.frustumCulled = false
  threads.renderOrder = 10.02
  threads.userData.order = 10.02
  threads.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  for (let i = 0; i < N; i++) threads.setColorAt(i, tint.setRGB(1, 0, 0))
  standing.add(threads)

  const m4 = new THREE.Matrix4()
  const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), size = new THREE.Vector3(), turn = new THREE.Quaternion()
  const zAxis = new THREE.Vector3(0, 0, 1)
  const wx = (x: number): number => x - 960, wy = (y: number): number => 540 - y

  const pose: Burst['pose'] = (frame, o) => {
    const span = event === null ? null : burstSpan(event)
    const on = frame !== null && span !== null && frame > span.begin
    floor.visible = standing.visible = on
    if (!on || frame === null || span === null || event === null) return null
    const t = (frame - span.begin) / SCENE.fps
    splashStuff.uniforms.uShown!.value = o.shown
    const up = burstUp(event, frame)
    // What is left of its heat once the room's day is back and the lava has died down.
    const left = (1 - 0.9 * o.cool) * (1 - 0.6 * o.day)
    const sunk = smooth((frame - span.end) / (span.gone - span.end))
    // The pool: the whole round while it stands, a small dark pool after, its heat going down in the second after it has sunk.
    const cold = smooth((frame - span.gone) / SCENE.fps)
    const heat = (up + (1 - up) * (BURST.pool[1] + (0.5 - BURST.pool[1]) * (1 - cold))) * left
    const R = BURST.round * (BURST.pool[0] + (BURST.crust - BURST.pool[0]) * Math.max(up, 1 - sunk) * (0.94 + 0.06 * Math.sin(t * 31)))
    pool.position.set(wx(at.x), wy(at.y), 0.9)
    pool.scale.set(R, R, 1)
    poolStuff.uniforms.uTime!.value = t
    ;(poolStuff.uniforms.uCore!.value as THREE.Vector3).set(0.5 + 1.7 * up, 0.1 + 1.25 * up * up, 0.012 + 0.36 * up * up * up).multiplyScalar(heat)
    ;(poolStuff.uniforms.uEdge!.value as THREE.Vector3).set(0.34 + 1.1 * up, 0.05 + 0.24 * up, 0.01 + 0.02 * up).multiplyScalar(heat)
    ;(poolStuff.uniforms.uCrust!.value as THREE.Vector3).set(0.2 + 0.5 * heat, 0.035 + 0.07 * heat, 0.02)
    // The warm round of light and the lamp: with it, flickering, gone when it is down.
    const flick = 0.88 + 0.12 * Math.sin(t * 37 + 1.3) * Math.sin(t * 23.1)
    const lit = up * flick * left * (0.5 + 0.5 * o.room)
    glow.visible = lit > 0.004
    glow.position.set(wx(at.x), wy(at.y), 1.2)
    glow.scale.set(BURST.light.floor[0], BURST.light.floor[0], 1)
    ;(glowStuff.uniforms.uLit!.value as THREE.Vector3).set(1, 0.34, 0.05).multiplyScalar(BURST.light.floor[1] * lit)
    if (lit > 0.004) o.light?.({ x: at.x, y: at.y, z: BURST.light.z, colour: [1, 0.36, 0.06], power: BURST.light.power * lit, reach: BURST.light.reach })

    // The swells: one gout in the middle, thrown up again and again, the others round it.
    lobes.visible = up > 0.2
    // The heave: the pale heart in its middle swells, and at its top the ring is thrown.
    const swelled = burstHeave(event, frame)
    lobeStuff.uniforms.uTime!.value = t
    lobeStuff.uniforms.uHeat!.value = 0.55 + 0.45 * up
    for (let i = 0; i < BURST.lobes; i++) {
      if (i === 0) {
        const beat = 0.5 + 0.5 * Math.sin(t * 19 + hash(seed, 0, 33) * 6.28)
        // Between heaves it is a gout thrown up again and again; in the heave it is a dome, as wide as most of the round and not tall,
        // so that the lens from above sees a round heart swell and not a tongue toward itself.
        const high = mix([(BURST.gout[1] + (BURST.gout[2] - BURST.gout[1]) * beat) * smooth((up - 0.2) / 0.5), BURST.round * BURST.heart[1]], swelled)
        const wide = mix([BURST.round * BURST.gout[0] * (0.7 + 0.3 * up), BURST.round * BURST.heart[0]], swelled)
        lobes.setColorAt(0, tint.setRGB(hash(seed, 0, 31), 0.02 + 0.98 * swelled, 0))
        where(at.x, at.y, high * 0.42, p0)
        size.set(wide, wide, Math.max(0.01, high * 0.58))
      } else {
        const a = ((i - 1) / (BURST.lobes - 1)) * Math.PI * 2 + hash(seed, i, 34) * 0.9 + t * (hash(seed, i, 35) - 0.5) * 2.4
        const swell = 0.5 + 0.5 * Math.sin(t * (11 + 9 * hash(seed, i, 36)) + hash(seed, i, 37) * 6.28)
        // They stay inside the round: its orange shows between them and its dark crust lies round them.
        const far = BURST.round * (0.3 + 0.3 * hash(seed, i, 38)) * (0.6 + 0.4 * up)
        // In the heave they go under the heart, which is then the whole of the round.
        const r = BURST.round * (0.24 + 0.2 * swell) * smooth((up - 0.2) / 0.5) * (1 - 0.85 * swelled)
        where(at.x + Math.cos(a) * far, at.y + Math.sin(a) * far, r * 0.5, p0)
        size.set(Math.max(0.01, r), Math.max(0.01, r), Math.max(0.01, r * (0.7 + 0.5 * swell)))
      }
      turn.identity()
      m4.compose(p0, turn, size)
      lobes.setMatrixAt(i, m4)
    }
    lobes.instanceMatrix.needsUpdate = true
    if (lobes.instanceColor) lobes.instanceColor.needsUpdate = true

    // The clots in flight with their shades and threads, and the splashes of what is down.
    const S = BURST.spray
    splashStuff.uniforms.uEmber!.value = BURST.splash.kept * left
    throws.forEach((th, i) => {
      const age = t - th.born
      const k = age / th.air
      const none = (mesh: THREE.InstancedMesh): void => { m4.makeScale(0, 0, 0); mesh.setMatrixAt(i, m4) }
      if (age > 0 && k < 1) {
        const b = throwAt(at, th, k), a = throwAt(at, th, Math.max(0, k - 0.06))
        where(b.x, b.y, b.z, p1)
        where(a.x, a.y, a.z, p0)
        p0.subVectors(p1, p0)
        // Drawn out along its flight by its speed, never more than `stretch` to one; rounder as it slows at the top of its arc.
        const speed = p0.length() / (0.06 * th.air)
        const long = 1 + (S.stretch - 1) * clamp01(speed / 700)
        if (p0.lengthSq() > 1e-6) turn.setFromUnitVectors(zAxis, p0.normalize())
        else turn.identity()
        size.set(th.clot, th.clot, th.clot * long)
        m4.compose(p1, turn, size)
        clots.setMatrixAt(i, m4)
        // Yellow as it leaves, orange in flight, red as it comes down.
        const hot = (1 - 0.6 * smooth((k - 0.45) / 0.55)) * left
        clots.setColorAt(i, tint.setRGB(hot, th.own, 0))
        // Its thread, behind it along the way it came.
        if (th.thread > 0) {
          const c = throwAt(at, th, Math.max(0, k - th.thread / th.air))
          where(c.x, c.y, c.z, p0)
          const back = p1.clone().sub(p0)
          const len = back.length()
          if (len > 0.5) {
            turn.setFromUnitVectors(zAxis, back.normalize())
            const w = Math.min(S.thread[1], th.clot * 0.6)
            size.set(w, w, len)
            m4.compose(p0, turn, size)
            threads.setMatrixAt(i, m4)
            threads.setColorAt(i, tint.setRGB(hot, 0, 0))
          } else none(threads)
        } else none(threads)
        // Its shade: under it on the floor, fainter the higher it flies.
        const g = slabCarry(b.x, b.y, frame, 0.45)
        p0.set(g.x, g.y, g.z)
        const sr = th.clot * S.shade[0] * (1 + b.z / 60)
        size.set(sr, sr, 1)
        turn.identity()
        m4.compose(p0, turn, size)
        shades.setMatrixAt(i, m4)
        shades.setColorAt(i, tint.setRGB(S.shade[1] * (1 - 0.5 * clamp01(b.z / 40)) * smooth(k / 0.1), 0, 0))
      } else {
        none(clots)
        none(threads)
        none(shades)
      }
      const since = age - th.air
      if (since < 0) {
        none(marks)
        return
      }
      const land = throwAt(at, th, 1)
      const c = slabCarry(land.x, land.y, frame, 0.4)
      p0.set(c.x, c.y, c.z)
      const r = th.r * (0.55 + 0.45 * smooth(since / 0.08))
      size.set(r * (1.1 + 0.4 * hash(seed, i, 41)), r, 1)
      turn.setFromAxisAngle(zAxis, -th.a)
      m4.compose(p0, turn, size)
      marks.setMatrixAt(i, m4)
      // It cools: from a yellow middle to red to a dark cracked crust, each in its own time.
      const hot = (1 - smooth(since / mix(BURST.splash.dims, th.own))) * left
      marks.setColorAt(i, tint.setRGB(hot, th.own, 0))
    })
    for (const mesh of [clots, threads, shades, marks]) {
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
    if (lit <= 0.004) return null
    return { x: wx(at.x), y: wy(at.y), z: BURST.light.z, r: 1 * BURST.light.power * lit, g: 0.36 * BURST.light.power * lit, b: 0.06 * BURST.light.power * lit, reach: BURST.light.reach }
  }

  const dispose = (): void => {
    pool.geometry.dispose()
    poolStuff.dispose()
    glow.geometry.dispose()
    glowStuff.dispose()
    lobes.geometry.dispose()
    lobeStuff.dispose()
    clots.geometry.dispose()
    clotStuff.dispose()
    threadGeo.dispose()
    threadStuff.dispose()
    shadeStuff.dispose()
    shades.dispose()
    clots.dispose()
    threads.dispose()
    splashStuff.dispose()
    marks.dispose()
    lobes.dispose()
  }
  return { floor, standing, pose, dispose }
}
