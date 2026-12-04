// The gouts the slam throws up out of the seams, for the film only (the sheet critic, 08:56Z Dec 2: "A jet is heavy: a thick column that
// rises, slows, breaks at its top into 3 to 6 clots and falls back in an arc inside 12 to 16 frames; crust flecks on its skin; a splash
// ring at its foot and warm light on the floor for one and a half jet widths. No curled tip, no smooth taper."; the Builder, 2:13 AM MT
// Dec 2: "your slabs and jets answer the blow: they start at the contact and travel outward, later with distance; none rises between
// the lens and him and none veils him").
// A gout is a body of lava, opaque: a blunt column with lumps that ride up it, a round head that breaks into clots, a ring of small
// clots thrown low from its foot, the splashes of all of them, which cool to crust and stay, and its light on the floor.
// Where and when each stands is the slam's own geyser of the list (./index.ts, GEYSERS.slam): this draws it.
// Everything here is a pure function of the film frame and the seed. Frame: the arena's own (x = page x - 960, y = 540 - page y).
import * as THREE from 'three'
import { SCENE } from '../../boss/film/cues'
import { arrowAt } from '../../boss/film/path'
import type { Emitter } from '../../real/types'
import type { Pt } from '../layout'
import { BURST, clotMaterial, glowMaterial, shadeMaterial, splashMaterial } from './burst'
import { slabCarry } from './slabs'

// Every number of it, in page px and seconds. No film frame is written here: a gout's time is its geyser's.
export const GOUT = {
  // `life`: the seconds from its breaking out to its being down again, least and most (12 to 16 frames). `apex`: the share of that at
  // which it stands tallest and its head breaks. `thick`: its half width, of its geyser's width. `high`: its height, of its geyser's.
  life: [0.2, 0.27] as readonly [number, number], apex: 0.42, thick: 0.75, high: 1,
  // Its body. `foot`: how much wider it stands at the floor, and over how many half widths of height that dies away. `lumps`: how far
  // the lumps on it stand out, of its half width (the long ones, the short ones). `head`: how much wider its head is than the column
  // under it: a blunt knob, never a point. `lean`: how far its top stands off its foot, away from the blow, px a px of height.
  // `slump`: how much wider it is when it has fallen back.
  foot: [0.55, 0.5] as readonly [number, number], lumps: [0.16, 0.1] as readonly [number, number], head: 1.2, lean: 0.12, slump: 0.3,
  // Its skin: the share of it under dark crust as it breaks out and when it is down, and how large a fleck is (px).
  crust: [0.12, 0.5] as readonly [number, number], fleck: 9,
  // What its head breaks into at the top: `clots` (least, most), thrown `reach` px from the foot (least, most), in the air for `air`
  // seconds, each `clot` px in radius. They go the way the blow drives them: within `fan` (radians) of the line from the blow.
  top: { clots: [3, 6] as readonly [number, number], reach: [34, 96] as readonly [number, number], air: [0.17, 0.27] as readonly [number, number], clot: [2.6, 5.4] as readonly [number, number], fan: 2.2 },
  // The ring at its foot: small clots thrown low all round as it breaks out. `reach`: in the gout's whole width, past its side.
  ring: { clots: 11, reach: [0.6, 1.5] as readonly [number, number], air: [0.08, 0.15] as readonly [number, number], high: [5, 14] as readonly [number, number], clot: [1.1, 2.4] as readonly [number, number], within: 0.04 },
  // The splash a clot leaves: its radius in the clot's, the seconds in which it cools (least, most), what stays of its heat.
  splash: { r: 1.7, dims: [0.36, 0.64] as readonly [number, number], kept: 0.22 },
  stretch: 1.8, shade: [1.25, 0.34] as readonly [number, number],
  // Its light. `floor`: the warm round at its foot reaches this many whole widths past its side, at this strength. `lamp`: on what
  // stands near it: the power, the reach and how high up it the lamp hangs (a share of its height).
  light: { floor: [1.5, 0.75] as readonly [number, number], lamp: [0.9, 380, 0.4] as readonly [number, number, number] },
  // What it keeps clear of the arrow, page px: no gout stands nearer him than `stand`, no clot passes nearer than `pass` or comes down
  // nearer than `land`. Him as the film's track has him and as the picture draws him (BURST.clear.drawn, until the two are one).
  clear: { stand: 150, pass: 60, land: 100 }
} as const

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => { const k = clamp01(v); return k * k * (3 - 2 * k) }
const hash = (a: number, b = 0, c = 0): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453
  return v - Math.floor(v)
}
const mix = (r: readonly number[], k: number): number => r[0]! + (r[1]! - r[0]!) * k

// What a gout is given: its foot, the frame it breaks out, its height and width and how long it jets (a geyser of the list), and
// where the blow met the floor.
export interface GoutAt { x: number; y: number; frame: number; height: number; width: number; jet: number }

// The seconds a gout lives: its geyser's, held between the least and the most.
export const goutLife = (g: GoutAt): number => Math.min(GOUT.life[1], Math.max(GOUT.life[0], g.jet))
// How tall it stands on a frame, as a share of its height: thrown up fast, slowing to its top at `apex` of its life, then falling
// back, faster and faster. 0 before it and once it is down.
export function goutUp(g: GoutAt, frame: number): number {
  const q = (frame - g.frame) / (goutLife(g) * SCENE.fps)
  if (q <= 0 || q >= 1) return 0
  const k = q < GOUT.apex ? 1 - q / GOUT.apex : (q - GOUT.apex) / (1 - GOUT.apex)
  return 1 - k * k
}
// Its height and its half width in px.
export const goutSize = (g: GoutAt): { high: number; half: number } => ({ high: g.height * GOUT.high, half: g.width * GOUT.thick })

// Whom it keeps clear of: the arrow where the film's track has him while it stands and its clots fly, and where the picture draws him.
export function goutClearOf(g: GoutAt): Pt[] {
  const out: Pt[] = [{ x: BURST.clear.drawn[0], y: BURST.clear.drawn[1] }]
  const last = g.frame + (goutLife(g) + GOUT.top.air[1]) * SCENE.fps
  for (let f = Math.floor(g.frame); f <= last; f += 2) {
    const a = arrowAt(f)
    if (a && !out.some((p) => Math.hypot(p.x - a.x, p.y - a.y) < 4)) out.push({ x: a.x, y: a.y })
  }
  return out
}

// One clot of a gout. `born`: seconds after the gout breaks out. `from`: how far from the foot and how high it starts.
// `a`: the way it goes on the floor. `reach`: how far from the foot it comes down. `high`: how far it still rises.
export interface GoutThrow { born: number; air: number; a: number; from: number; z0: number; reach: number; high: number; clot: number; own: number; top: boolean }
// The clots of gout `n`: the ring at its foot as it breaks out and what its head breaks into at its top. Read off the seed.
// `blow`: where the blow met the floor; the head's clots go on from there, outward.
export function goutThrows(seed: number, n: number, g: GoutAt, blow: Pt): GoutThrow[] {
  const { high, half } = goutSize(g)
  const life = goutLife(g)
  const heroes = goutClearOf(g)
  const out: GoutThrow[] = []
  const away = Math.atan2(g.y - blow.y, g.x - blow.x)
  const tops = Math.round(mix(GOUT.top.clots, hash(seed, n, 51)))
  const add = (t: GoutThrow): void => {
    const ux = Math.cos(t.a), uy = Math.sin(t.a)
    for (const him of heroes) {
      // Shorter where it would pass by him or come down by him; none where that leaves it no length.
      const along = (him.x - g.x) * ux + (him.y - g.y) * uy
      const off = Math.abs((him.x - g.x) * uy - (him.y - g.y) * ux)
      if (along > 0 && off < GOUT.clear.land) t.reach = Math.min(t.reach, (along - Math.sqrt(Math.max(0, GOUT.clear.land * GOUT.clear.land - off * off))) * (0.5 + 0.5 * hash(seed, n * 97 + out.length, 60)))
    }
    if (t.reach > t.from + half * 0.4) out.push(t)
  }
  for (let k = 0; k < tops; k++) {
    // Each in its own slice of the fan, the fan's middle the way the blow drives it.
    const a = away + ((k + 0.15 + 0.7 * hash(seed, n * 31 + k, 52)) / tops - 0.5) * GOUT.top.fan
    const big = hash(seed, n * 31 + k, 53)
    add({ born: life * GOUT.apex * (0.92 + 0.2 * hash(seed, n * 31 + k, 54)), air: mix(GOUT.top.air, hash(seed, n * 31 + k, 55)), a, from: high * GOUT.lean + half * 0.3, z0: high * (0.8 + 0.16 * hash(seed, n * 31 + k, 56)), reach: mix(GOUT.top.reach, hash(seed, n * 31 + k, 57)) * (0.6 + 0.4 * high / 260) + high * GOUT.lean, high: 0, clot: mix(GOUT.top.clot, big * big) * (0.75 + 0.25 * half / 18), own: hash(seed, n * 31 + k, 58), top: true })
  }
  for (let k = 0; k < GOUT.ring.clots; k++) {
    const a = ((k + 0.8 * hash(seed, n * 53 + k, 61)) / GOUT.ring.clots) * Math.PI * 2
    add({ born: hash(seed, n * 53 + k, 62) * GOUT.ring.within, air: mix(GOUT.ring.air, hash(seed, n * 53 + k, 63)), a, from: half * 0.9, z0: 2, reach: half + 2 * half * mix(GOUT.ring.reach, hash(seed, n * 53 + k, 64)), high: mix(GOUT.ring.high, hash(seed, n * 53 + k, 65)), clot: mix(GOUT.ring.clot, hash(seed, n * 53 + k, 66)) * (0.75 + 0.25 * half / 18), own: hash(seed, n * 53 + k, 67), top: false })
  }
  return out
}
// Where a clot is at a share of its flight (0 its start, 1 down): page px and the height over the floor. A clot of the head leaves
// level and falls in an arc; one of the ring is thrown up a little and comes down.
export function goutThrowAt(g: GoutAt, t: GoutThrow, s: number): { x: number; y: number; z: number } {
  const k = clamp01(s)
  const d = t.from + (t.reach - t.from) * k
  return { x: g.x + Math.cos(t.a) * d, y: g.y + Math.sin(t.a) * d, z: t.z0 * (1 - k * k) + 4 * t.high * k * (1 - k) }
}

// The body of a gout: a column closed by a blunt head, shaped on the card from its height and half width; lit by its own heat.
export function goutMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uHigh: { value: 1 }, uHalf: { value: 1 }, uFlow: { value: 0 }, uSeed: { value: 0 }, uLean: { value: new THREE.Vector2() }, uSlump: { value: 0 }, uHeat: { value: 1 }, uCrust: { value: 0 } },
    vertexShader: /* glsl */ `
      uniform float uHigh;
      uniform float uHalf;
      uniform float uFlow;
      uniform float uSeed;
      uniform float uSlump;
      uniform vec2 uLean;
      varying vec3 vN;
      varying vec3 vSkin;
      varying float vUp;
      vec3 shape( float a, float v ) {
        float z = v * uHigh;
        float r = uHalf * ( 1.0 + uSlump * ( 1.0 - v ) );
        // Wider where it stands in the floor: the foot of its splash ring.
        r *= 1.0 + ${GOUT.foot[0].toFixed(2)} * exp( - z / ( ${GOUT.foot[1].toFixed(2)} * uHalf ) );
        // Heavy: lumps that ride up it as it is thrown and down it as it falls, long ones and short ones, none the same all round.
        float w = z - uFlow;
        r *= 1.0 + ${GOUT.lumps[0].toFixed(2)} * sin( a * 2.0 + w * 0.047 + uSeed ) * sin( w * 0.031 + uSeed * 2.1 ) + ${GOUT.lumps[1].toFixed(2)} * sin( a * 5.0 - w * 0.113 + uSeed * 3.3 );
        // Its head: a blunt round a little wider than the column, closed at the top. No taper, no point.
        float cap = min( uHigh * 0.6, uHalf * 1.5 );
        float k = clamp( ( z - ( uHigh - cap ) ) / max( cap, 0.001 ), 0.0, 1.0 );
        r *= mix( 1.0, ${GOUT.head.toFixed(2)}, smoothstep( 0.0, 0.45, k ) ) * sqrt( max( 0.0, 1.0 - k * k * k ) );
        // It leans the way the blow drives it, and more toward its top: an arc.
        vec2 off = uLean * z * ( 0.6 + 0.8 * v );
        return vec3( cos( a ) * r + off.x, sin( a ) * r + off.y, z );
      }
      void main() {
        float a = atan( position.y, position.x );
        float v = position.z;
        vec3 p = shape( a, v );
        vec3 da = shape( a + 0.05, v ) - p;
        vec3 dv = shape( a, min( 1.0, v + 0.02 ) ) - shape( a, max( 0.0, v - 0.02 ) );
        vec3 n = cross( da, dv );
        // At the very top the ring of the card has no width: there it looks up.
        n = length( n ) > 1e-5 ? normalize( n ) : vec3( 0.0, 0.0, 1.0 );
        vN = normalize( normalMatrix * n );
        vSkin = vec3( cos( a ), sin( a ), ( v * uHigh - uFlow ) / max( uHalf, 1.0 ) );
        vUp = v;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uHeat;
      uniform float uCrust;
      uniform float uSeed;
      uniform float uHalf;
      varying vec3 vN;
      varying vec3 vSkin;
      varying float vUp;
      float h3( vec3 p ) { return fract( sin( dot( p, vec3( 127.1, 311.7, 74.7 ) ) + uSeed ) * 43758.5453 ); }
      float n3( vec3 p ) {
        vec3 i = floor( p ), f = fract( p );
        f = f * f * ( 3.0 - 2.0 * f );
        return mix( mix( mix( h3( i ), h3( i + vec3( 1, 0, 0 ) ), f.x ), mix( h3( i + vec3( 0, 1, 0 ) ), h3( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
                    mix( mix( h3( i + vec3( 0, 0, 1 ) ), h3( i + vec3( 1, 0, 1 ) ), f.x ), mix( h3( i + vec3( 0, 1, 1 ) ), h3( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z );
      }
      void main() {
        float face = clamp( normalize( vN ).z, 0.0, 1.0 );
        // A body of melt: deep red where it turns away, orange over most of it, pale yellow where it faces the lens. Never white: white
        // is the hero's beam and the boss's core.
        vec3 c = mix( vec3( 0.55, 0.06, 0.012 ), vec3( 1.45, 0.3, 0.03 ), smoothstep( 0.1, 0.5, face ) );
        // Hottest low down, where it comes fresh out of the seam; its head has been in the air longest.
        c = mix( c, vec3( 2.25, 1.45, 0.4 ), smoothstep( 0.55, 0.95, face ) * ( 1.0 - 0.45 * vUp ) );
        // Its skin: dark flecks of crust that ride on it, unlike in size, drawn out along it; more of them toward its head and as it falls.
        vec3 q = vec3( vSkin.xy * ( uHalf / ${GOUT.fleck.toFixed(1)} ), vSkin.z * ( uHalf / ${(GOUT.fleck * 1.8).toFixed(1)} ) );
        float cell = 0.62 * n3( q ) + 0.38 * n3( q * 2.3 + 7.0 );
        float under = clamp( uCrust + 0.22 * vUp, 0.0, 0.9 );
        float fleck = smoothstep( 1.0 - under - 0.05, 1.0 - under + 0.05, cell + 0.25 );
        c = mix( c, vec3( 0.1, 0.035, 0.02 ), 0.9 * fleck );
        // A thin hot line where a fleck has torn off the melt under it.
        c += vec3( 0.9, 0.3, 0.03 ) * smoothstep( 0.06, 0.0, abs( cell + 0.25 - ( 1.0 - under ) ) - 0.05 ) * 0.5 * ( 1.0 - fleck );
        gl_FragColor = vec4( c * uHeat, 1.0 );
      }`,
    toneMapped: false, fog: false
  })
}

export interface Gouts {
  // What lies on the floor (the splashes, the shades, the warm round of light) and what stands and flies (the columns, the clots).
  floor: THREE.Group
  standing: THREE.Group
  // Poses them for a frame of the film; null outside the film, and then nothing of them is drawn.
  pose(frame: number | null, o: { room: number; day: number; cool: number; shown: number; light?: (e: Emitter) => void }): void
  dispose(): void
}

// `list`: the gouts. `blow`: where the blow met the floor. `where`: a point of the page at a height, in the room of what stands.
// `leanOf`: the matrix that stands a body at a page point as the pillars stand. `markGeo`: the flat round a splash is drawn on.
export function makeGouts(seed: number, list: readonly GoutAt[], blow: Pt | null, where: (px: number, py: number, z: number, v: THREE.Vector3) => THREE.Vector3, leanOf: (px: number, py: number, m: THREE.Matrix4) => THREE.Matrix4, markGeo: THREE.BufferGeometry): Gouts {
  const floor = new THREE.Group()
  floor.name = 'arena-lava-gouts-floor'
  const standing = new THREE.Group()
  standing.name = 'arena-lava-gouts'
  floor.visible = standing.visible = false
  const throws = blow ? list.map((g, n) => goutThrows(seed, n, g, blow)) : list.map(() => [] as GoutThrow[])
  const firstOf: number[] = []
  let N = 0
  throws.forEach((t) => { firstOf.push(N); N += t.length })
  N = Math.max(1, N)
  const tint = new THREE.Color()

  // The columns.
  const card = new THREE.CylinderGeometry(1, 1, 1, 30, 44, true)
  card.rotateX(Math.PI / 2)
  card.translate(0, 0, 0.5)
  const bodies = list.map((g, n) => {
    const stuff = goutMaterial()
    stuff.uniforms.uSeed!.value = hash(seed, n, 70) * 40
    const mesh = new THREE.Mesh(card, stuff)
    mesh.frustumCulled = false
    mesh.renderOrder = 10.04
    mesh.userData.order = 10.04
    const lean = new THREE.Group()
    lean.matrixAutoUpdate = false
    leanOf(g.x, g.y, lean.matrix)
    lean.add(mesh)
    standing.add(lean)
    // The warm round of light on the floor at its foot. It is light: it lies on whatever the lens sees there.
    const glowStuff = glowMaterial()
    const glow = new THREE.Mesh(new THREE.CircleGeometry(1, 36), glowStuff)
    glow.frustumCulled = false
    glow.renderOrder = BURST.over[0]
    glow.userData.order = BURST.over[0]
    floor.add(glow)
    return { mesh, stuff, glow, glowStuff }
  })

  const splashStuff = splashMaterial()
  const marks = new THREE.InstancedMesh(markGeo, splashStuff, N)
  marks.renderOrder = BURST.over[0] + 0.02
  const shadeStuff = shadeMaterial()
  const shades = new THREE.InstancedMesh(markGeo, shadeStuff, N)
  shades.renderOrder = BURST.over[0] + 0.03
  const clotStuff = clotMaterial()
  const clots = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), clotStuff, N)
  clots.renderOrder = 10.02
  for (const mesh of [marks, shades, clots]) {
    mesh.frustumCulled = false
    mesh.userData.order = mesh.renderOrder
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    for (let i = 0; i < N; i++) mesh.setColorAt(i, tint.setRGB(0, 0, 0))
  }
  floor.add(marks, shades)
  standing.add(clots)

  const m4 = new THREE.Matrix4()
  const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), size = new THREE.Vector3(), turn = new THREE.Quaternion()
  const zAxis = new THREE.Vector3(0, 0, 1)
  const wx = (x: number): number => x - 960, wy = (y: number): number => 540 - y

  const pose: Gouts['pose'] = (frame, o) => {
    const on = frame !== null && blow !== null && list.some((g) => frame > g.frame)
    floor.visible = standing.visible = on
    if (!on || frame === null || blow === null) return
    // What is left of its heat once the room's day is back and the lava has died down.
    const left = (1 - 0.9 * o.cool) * (1 - 0.6 * o.day)
    splashStuff.uniforms.uShown!.value = o.shown
    splashStuff.uniforms.uEmber!.value = GOUT.splash.kept * left
    list.forEach((g, n) => {
      const body = bodies[n]!
      const { high, half } = goutSize(g)
      const life = goutLife(g)
      const t = (frame - g.frame) / SCENE.fps
      const q = t / life
      const up = goutUp(g, frame)
      body.mesh.visible = up > 0.02
      const u = body.stuff.uniforms
      if (body.mesh.visible) {
        const fell = smooth((q - GOUT.apex) / (1 - GOUT.apex))
        u.uHigh!.value = high * up
        u.uHalf!.value = half
        // The lumps ride with the melt: up while it is thrown, back down as it falls.
        u.uFlow!.value = high * up * 0.9
        u.uSlump!.value = GOUT.slump * fell
        u.uCrust!.value = mix(GOUT.crust, fell)
        u.uHeat!.value = (1 - 0.35 * fell) * left
        // Away from the blow, in the room of what stands: the page's y runs down.
        const far = Math.hypot(g.x - blow.x, g.y - blow.y) || 1
        ;(u.uLean!.value as THREE.Vector2).set(((g.x - blow.x) / far) * GOUT.lean, (-(g.y - blow.y) / far) * GOUT.lean)
      }
      // Its light: with it, a little of it for the splashes round its foot after.
      const flick = 0.9 + 0.1 * Math.sin(t * 37 + n * 1.3) * Math.sin(t * 23.1 + n)
      const lit = t > 0 ? Math.max(up, 0.25 * (1 - smooth((q - 1) / 1.5))) * flick * left * (0.5 + 0.5 * o.room) : 0
      body.glow.visible = lit > 0.004
      if (body.glow.visible) {
        const c = slabCarry(g.x, g.y, frame, 1.2)
        body.glow.position.set(c.x, c.y, c.z)
        const R = half + 2 * half * GOUT.light.floor[0]
        body.glow.scale.set(R, R, 1)
        ;(body.glowStuff.uniforms.uLit!.value as THREE.Vector3).set(1, 0.34, 0.05).multiplyScalar(GOUT.light.floor[1] * lit)
        if (up > 0.02) o.light?.({ x: g.x, y: g.y, z: 10 + high * up * GOUT.light.lamp[2], colour: [1, 0.36, 0.06], power: GOUT.light.lamp[0] * lit * (0.5 + 0.5 * high / 260), reach: GOUT.light.lamp[1] })
      }
      // Its clots in flight with their shades, and the splashes of what is down.
      throws[n]!.forEach((th, j) => {
        const i = firstOf[n]! + j
        const age = t - th.born
        const k = age / th.air
        const none = (mesh: THREE.InstancedMesh): void => { m4.makeScale(0, 0, 0); mesh.setMatrixAt(i, m4) }
        if (age > 0 && k < 1) {
          const b = goutThrowAt(g, th, k), a = goutThrowAt(g, th, Math.max(0, k - 0.06))
          where(b.x, b.y, b.z, p1)
          where(a.x, a.y, a.z, p0)
          p0.subVectors(p1, p0)
          // Drawn out along its flight by its speed, never more than `stretch` to one; round while it is slow.
          const speed = p0.length() / (0.06 * th.air)
          const long = 1 + (GOUT.stretch - 1) * clamp01(speed / 700)
          if (p0.lengthSq() > 1e-6) turn.setFromUnitVectors(zAxis, p0.normalize())
          else turn.identity()
          size.set(th.clot, th.clot, th.clot * long)
          m4.compose(p1, turn, size)
          clots.setMatrixAt(i, m4)
          // Yellow as it leaves, orange in flight, red as it comes down.
          clots.setColorAt(i, tint.setRGB((1 - 0.6 * smooth((k - 0.45) / 0.55)) * left, th.own, 0))
          const c = slabCarry(b.x, b.y, frame, 0.45)
          p0.set(c.x, c.y, c.z)
          const sr = th.clot * GOUT.shade[0] * (1 + b.z / 60)
          size.set(sr, sr, 1)
          turn.identity()
          m4.compose(p0, turn, size)
          shades.setMatrixAt(i, m4)
          shades.setColorAt(i, tint.setRGB(GOUT.shade[1] * (1 - 0.5 * clamp01(b.z / 40)) * smooth(k / 0.1), 0, 0))
        } else {
          none(clots)
          none(shades)
        }
        const since = age - th.air
        if (since < 0) {
          none(marks)
          return
        }
        const land = goutThrowAt(g, th, 1)
        const c = slabCarry(land.x, land.y, frame, 0.4)
        p0.set(c.x, c.y, c.z)
        const r = th.clot * GOUT.splash.r * (0.55 + 0.45 * smooth(since / 0.08))
        size.set(r * (1.1 + 0.4 * hash(seed, i, 41)), r, 1)
        turn.setFromAxisAngle(zAxis, -th.a)
        m4.compose(p0, turn, size)
        marks.setMatrixAt(i, m4)
        // It cools: from a yellow middle to red to a dark cracked crust, each in its own time.
        marks.setColorAt(i, tint.setRGB((1 - smooth(since / mix(GOUT.splash.dims, th.own))) * left, th.own, 0))
      })
    })
    for (const mesh of [clots, shades, marks]) {
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  }

  return {
    floor, standing, pose,
    dispose(): void {
      card.dispose()
      bodies.forEach((b) => { b.stuff.dispose(); b.glowStuff.dispose(); b.glow.geometry.dispose() })
      splashStuff.dispose()
      shadeStuff.dispose()
      clotStuff.dispose()
      clots.geometry.dispose()
    }
  }
}
