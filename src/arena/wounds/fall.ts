// TRIAL for order 674 (in no commit, in no film): what the machine's strike does to the ground and the air where it lands at the end of round two.
// Film only: its owner (index.ts) poses it only on a frame of the real film. Everything is a function of the fight's own frame.
// What it draws: the slab cracks round the body, plates of the floor heave up at the rim, stones are thrown out and come to rest, sparks where metal meets stone,
// and a low roll of dust along the ground that is gone in under a second. Nothing of it rests nearer the middle than the body's own reach (the cap lies there).
import * as THREE from 'three'
import { hash01 } from '../../core/random'
import { PAGE } from '../layout'

export const FALL = {
  // The fight's own frame on which the body meets the ground. (It moves with the boss's motion: one number.)
  strike: 12108,
  // Where, in page px (the fight's mark for the machine lying down), and the way it falls (page px, from where it stood to that mark).
  at: [960, 650] as const,
  way: [0.761, 0.649] as const,
  // Page px: nothing of this comes to rest nearer the middle than this.
  body: 96,
  stones: 58,
  plates: 11,
  sparks: 30,
  dust: 46,
  // Seconds the dust lives.
  dustLife: 0.85
} as const

export interface Fall { object: THREE.Group; pose(own: number, shown: boolean, dim: number): void; dispose(): void }

const DUST_VERTEX = /* glsl */ `
uniform float uOwn;
uniform float uDim;
attribute vec4 aAt;
attribute vec3 aLife;
attribute vec2 aWay;
varying vec2 vUv;
varying vec4 vCol;
varying vec2 vSeed;
void main() {
  float age = ( uOwn - aLife.x ) / 60.0;
  vec3 c = aAt.xyz;
  float size = aAt.w;
  float a = 0.0;
  if ( age >= 0.0 ) {
    float k = 1.0 - exp( -4.2 * age );
    c.xy += aWay * aLife.z * k;
    c.z += 3.0 + 15.0 * k + size * 0.25;
    size *= 0.3 + 1.05 * k;
    a = 0.7 * pow( max( 0.0, 1.0 - age / ${FALL.dustLife.toFixed(3)} ), 1.5 ) * smoothstep( 0.0, 0.035, age );
  }
  vUv = position.xy;
  // Dust of the floor in the dusk: a warm middle tone, never pale.
  vCol = vec4( vec3( 0.43, 0.345, 0.27 ) * max( uDim, 0.25 ), a );
  vSeed = vec2( aLife.y, age );
  vec4 mv = modelViewMatrix * vec4( c, 1.0 );
  mv.xy += position.xy * size * mv.w;
  gl_Position = projectionMatrix * mv;
}
`
const DUST_FRAGMENT = /* glsl */ `
varying vec2 vUv;
varying vec4 vCol;
varying vec2 vSeed;
float hh( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float nn( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hh( i ), hh( i + vec2( 1.0, 0.0 ) ), f.x ), mix( hh( i + vec2( 0.0, 1.0 ) ), hh( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
void main() {
  if ( vCol.a <= 0.003 ) discard;
  vec2 p = vUv * 2.6 + vSeed.x * 37.0 + vec2( 0.0, -vSeed.y * 1.4 );
  float n = 0.6 * nn( p ) + 0.4 * nn( p * 2.3 + 5.1 );
  float d = length( vUv ) + 0.42 * ( n - 0.5 );
  float soft = smoothstep( 0.98, 0.42, d );
  // Lumps of it: darker underneath, lighter where it billows up.
  vec3 col = vCol.rgb * ( 0.62 + 0.5 * n + 0.18 * vUv.y );
  gl_FragColor = vec4( col, vCol.a * soft );
}
`
const CRACK_VERTEX = /* glsl */ `
attribute float aR;
varying float vR;
void main() { vR = aR; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }
`
const CRACK_FRAGMENT = /* glsl */ `
uniform float uReach;
uniform float uDim;
varying float vR;
void main() { if ( vR > uReach ) discard; gl_FragColor = vec4( vec3( 0.07, 0.058, 0.052 ) * max( uDim, 0.35 ), 1.0 ); }
`

export function makeFall(seed: number, stone: THREE.BufferGeometry, lit: THREE.Material): Fall {
  const h = (i: number, n: number): number => hash01(seed + 674, i, n)
  const group = new THREE.Group()
  group.name = 'wreck-fall'
  group.position.set(FALL.at[0] - PAGE.w / 2, PAGE.h / 2 - FALL.at[1], 0)
  // The way of the fall in the arena's own axes (y up the page).
  const wayA = Math.atan2(-FALL.way[1], FALL.way[0])
  const made: { dispose(): void }[] = []
  const col = new THREE.Color()
  const order = <M extends THREE.Object3D>(m: M, n: number): M => { m.renderOrder = n; m.userData.order = n; m.frustumCulled = false; return m }

  // --- The cracks: a ragged ring round the body and rays out of it, opening outward from the strike.
  const crackAt: number[] = [], crackR: number[] = [], crackIx: number[] = []
  const line = (pts: readonly { x: number; y: number; w: number }[]): void => {
    const base = crackAt.length / 3
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1
      const nx = (-dy / len) * p.w * 0.5, ny = (dx / len) * p.w * 0.5
      crackAt.push(p.x + nx, p.y + ny, 0.55, p.x - nx, p.y - ny, 0.55)
      const r = Math.hypot(p.x, p.y)
      crackR.push(r, r)
      if (i > 0) { const k = base + i * 2; crackIx.push(k - 2, k - 1, k, k, k - 1, k + 1) }
    })
  }
  { const ring: { x: number; y: number; w: number }[] = []
    const steps = 46
    for (let i = 0; i <= steps; i++) { const j = i % steps, a = (j / steps) * Math.PI * 2, r = FALL.body * (0.96 + 0.13 * h(j, 11)) + 5 * Math.sin(a * 3 + 1.3); ring.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, w: 1.6 + 3.4 * h(j, 12) }) }
    line(ring) }
  const rays = 10
  for (let k = 0; k < rays; k++) {
    let a = (k / rays) * Math.PI * 2 + 0.5 * (h(k, 21) - 0.5)
    const long = 50 + 120 * h(k, 22), pts: { x: number; y: number; w: number }[] = []
    let r = FALL.body * 0.98, x = Math.cos(a) * r, y = Math.sin(a) * r
    const segs = 7
    for (let s = 0; s <= segs; s++) {
      pts.push({ x, y, w: 4.2 * (1 - s / segs) + 0.5 })
      a += 0.55 * (h(k * 31 + s, 23) - 0.5)
      r = long / segs
      x += Math.cos(a) * r; y += Math.sin(a) * r
    }
    line(pts)
  }
  const crackGeo = new THREE.BufferGeometry()
  crackGeo.setAttribute('position', new THREE.Float32BufferAttribute(crackAt, 3))
  crackGeo.setAttribute('aR', new THREE.Float32BufferAttribute(crackR, 1))
  crackGeo.setIndex(crackIx)
  const crackStuff = new THREE.ShaderMaterial({ uniforms: { uReach: { value: 0 }, uDim: { value: 1 } }, vertexShader: CRACK_VERTEX, fragmentShader: CRACK_FRAGMENT, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  made.push(crackGeo, crackStuff)
  group.add(order(new THREE.Mesh(crackGeo, crackStuff), 45.7))

  // --- The plates of the floor the strike heaves up at the rim: each tips up on its outer edge, its inner edge driven down, a dark gap under it.
  interface Plate { a: number; r: number; long: number; wide: number; thick: number; tilt: number; turn: number; late: number }
  const plates: Plate[] = []
  for (let i = 0; i < FALL.plates; i++) plates.push({ a: (i / FALL.plates) * Math.PI * 2 + 0.4 * (h(i, 31) - 0.5), r: FALL.body * (1.1 + 0.2 * h(i, 32)), long: 26 + 22 * h(i, 33), wide: 20 + 20 * h(i, 34), thick: 5 + 3 * h(i, 35), tilt: 0.2 + 0.36 * h(i, 36), turn: 0.5 * (h(i, 37) - 0.5), late: Math.floor(3 * h(i, 38)) })
  const boxGeo = new THREE.BoxGeometry(1, 1, 1)
  made.push(boxGeo)
  const plateMesh = new THREE.InstancedMesh(boxGeo, lit, plates.length)
  plates.forEach((p, i) => { const k = 0.8 + 0.2 * h(i, 39); plateMesh.setColorAt(i, col.setRGB(0.7 * k, 0.71 * k, 0.73 * k)) })
  plateMesh.castShadow = true; plateMesh.receiveShadow = true; plateMesh.frustumCulled = false
  group.add(plateMesh)
  // The dark under each plate.
  const underAt: number[] = [], underR: number[] = [], underIx: number[] = []
  plates.forEach((p) => {
    const c = Math.cos(p.a + p.turn), s = Math.sin(p.a + p.turn), mx = Math.cos(p.a) * p.r, my = Math.sin(p.a) * p.r, base = underAt.length / 3
    const hl = p.long * 0.56, hw = p.wide * 0.56
    for (const [u, v] of [[-hl, -hw], [hl, -hw], [-hl, hw], [hl, hw]] as const) { underAt.push(mx + c * u - s * v, my + s * u + c * v, 0.4); underR.push(p.r - p.long * 0.5) }
    underIx.push(base, base + 1, base + 2, base + 2, base + 1, base + 3)
  })
  const underGeo = new THREE.BufferGeometry()
  underGeo.setAttribute('position', new THREE.Float32BufferAttribute(underAt, 3))
  underGeo.setAttribute('aR', new THREE.Float32BufferAttribute(underR, 1))
  underGeo.setIndex(underIx)
  made.push(underGeo)
  group.add(order(new THREE.Mesh(underGeo, crackStuff), 45.7))

  // --- The stones thrown out from under the body: most of them the way it falls, each lands, hops once and lies.
  interface Stone { a: number; r0: number; reach: number; air: number; peak: number; size: number; flat: number; spin: number; turn: number; late: number; pale: number }
  const stones: Stone[] = []
  for (let i = 0; i < FALL.stones; i++) {
    const big = h(i, 41)
    const reach = 26 + 190 * h(i, 42) * h(i, 43)
    stones.push({ a: wayA + (h(i, 44) - 0.5) * Math.PI * 1.7, r0: FALL.body * (0.8 + 0.3 * h(i, 45)), reach, air: 0.28 + 0.0022 * reach + 0.18 * h(i, 46), peak: 12 + 78 * h(i, 47) * (0.4 + 0.6 * h(i, 48)), size: 4 + 14 * big * big, flat: 0.45 + 0.4 * h(i, 49), spin: (h(i, 50) - 0.5) * 22, turn: h(i, 51) * 6.28, late: Math.floor(4 * h(i, 52)), pale: h(i, 53) })
  }
  const stoneMesh = new THREE.InstancedMesh(stone, lit, stones.length)
  stones.forEach((s, i) => { const k = 0.3 + 0.6 * s.pale; stoneMesh.setColorAt(i, col.setRGB(0.15 + 0.55 * k, 0.13 + 0.58 * k, 0.12 + 0.61 * k)) })
  stoneMesh.castShadow = true; stoneMesh.receiveShadow = true; stoneMesh.frustumCulled = false
  group.add(stoneMesh)

  // --- Sparks where metal meets stone: short hot streaks, gone in a quarter of a second.
  interface Spark { a: number; r0: number; out: number; up: number; life: number; late: number }
  const sparks: Spark[] = []
  for (let i = 0; i < FALL.sparks; i++) sparks.push({ a: wayA + (h(i, 61) - 0.5) * Math.PI * 1.5, r0: FALL.body * (0.55 + 0.4 * h(i, 62)), out: 260 + 420 * h(i, 63), up: 120 + 330 * h(i, 64), life: 8 + Math.floor(9 * h(i, 65)), late: Math.floor(3 * h(i, 66)) })
  const sparkStuff = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.6, 0.2) })
  made.push(sparkStuff)
  const sparkMesh = new THREE.InstancedMesh(boxGeo, sparkStuff, sparks.length)
  sparkMesh.frustumCulled = false
  group.add(order(sparkMesh, 46.1))

  // --- The dust: kicked out low along the ground from under the rim, rolling, gone in under a second.
  const dustGeo = new THREE.InstancedBufferGeometry()
  dustGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  dustGeo.setIndex([0, 1, 2, 0, 2, 3])
  { const at = new Float32Array(FALL.dust * 4), life = new Float32Array(FALL.dust * 3), way = new Float32Array(FALL.dust * 2)
    for (let i = 0; i < FALL.dust; i++) {
      const a = wayA + (h(i, 71) - 0.5) * Math.PI * 2 * (i % 3 === 0 ? 1 : 0.62), r = FALL.body * (0.85 + 0.25 * h(i, 72))
      at.set([Math.cos(a) * r, Math.sin(a) * r, 0, 20 + 26 * h(i, 73)], i * 4)
      life.set([FALL.strike + Math.floor(7 * h(i, 74)), h(i, 75), 40 + 120 * h(i, 76)], i * 3)
      way.set([Math.cos(a), Math.sin(a)], i * 2)
    }
    dustGeo.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 4))
    dustGeo.setAttribute('aLife', new THREE.InstancedBufferAttribute(life, 3))
    dustGeo.setAttribute('aWay', new THREE.InstancedBufferAttribute(way, 2))
    dustGeo.instanceCount = FALL.dust }
  const dustStuff = new THREE.ShaderMaterial({ uniforms: { uOwn: { value: 0 }, uDim: { value: 1 } }, vertexShader: DUST_VERTEX, fragmentShader: DUST_FRAGMENT, transparent: true, depthWrite: false })
  made.push(dustGeo, dustStuff)
  const dustMesh = order(new THREE.Mesh(dustGeo, dustStuff), 46.2)
  group.add(dustMesh)

  const m4 = new THREE.Matrix4(), none = new THREE.Matrix4().makeScale(0, 0, 0), v = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3()
  const ALONG = new THREE.Vector3(1, 0, 0), UP = new THREE.Vector3(0, 0, 1), way = new THREE.Vector3()
  const backOut = (u: number): number => { const c = 1.9, t = u - 1; return 1 + (c + 1) * t * t * t + c * t * t }

  const pose = (own: number, shown: boolean, dim: number): void => {
    const on = shown && own >= FALL.strike
    group.visible = on
    if (!on) return
    const age = own - FALL.strike
    crackStuff.uniforms.uReach!.value = FALL.body * 0.9 + age * 34
    crackStuff.uniforms.uDim!.value = dim
    dustStuff.uniforms.uOwn!.value = own
    dustStuff.uniforms.uDim!.value = dim
    dustMesh.visible = age <= FALL.dustLife * 60 + 8
    plates.forEach((p, i) => {
      const u = Math.min(1, Math.max(0, (age - p.late) / 8)), tilt = p.tilt * (u <= 0 ? 0 : backOut(u))
      if (u <= 0) { plateMesh.setMatrixAt(i, none); return }
      // It turns about its outer edge: the inner edge goes down a little into the dent, the middle rides up.
      const mid = p.r + p.long * 0.5 - Math.cos(tilt) * p.long * 0.5
      q.setFromAxisAngle(UP, p.a + p.turn).multiply(q2.setFromAxisAngle(new THREE.Vector3(0, 1, 0), tilt))
      m4.compose(v.set(Math.cos(p.a) * mid, Math.sin(p.a) * mid, Math.sin(tilt) * p.long * 0.5 + p.thick * 0.5 - 1.2), q, sc.set(p.long, p.wide, p.thick))
      plateMesh.setMatrixAt(i, m4)
    })
    plateMesh.instanceMatrix.needsUpdate = true
    stones.forEach((s, i) => {
      const t = (age - s.late) / 60
      if (t < 0) { stoneMesh.setMatrixAt(i, none); return }
      const hop = s.air * 0.42
      let r = s.r0, z = s.size * s.flat * 0.4, turned = Math.min(t, s.air + hop)
      if (t < s.air) { const u = t / s.air; r += s.reach * u; z += 4 * s.peak * u * (1 - u) }
      else if (t < s.air + hop) { const u = (t - s.air) / hop; r += s.reach * (1 + 0.17 * u); z += 4 * s.peak * 0.2 * u * (1 - u) }
      else r += s.reach * 1.17
      m4.compose(v.set(Math.cos(s.a) * r, Math.sin(s.a) * r, z), q.setFromEuler(e.set(turned * s.spin * 0.7, turned * s.spin, s.turn)), sc.set(s.size, s.size * (0.7 + 0.3 * s.pale), s.size * s.flat))
      stoneMesh.setMatrixAt(i, m4)
    })
    stoneMesh.instanceMatrix.needsUpdate = true
    sparks.forEach((s, i) => {
      const fr = age - s.late
      if (fr < 0 || fr >= s.life) { sparkMesh.setMatrixAt(i, none); return }
      const t = fr / 60, g = 900
      const r = s.r0 + s.out * t, z = 3 + s.up * t - 0.5 * g * t * t
      if (z < 0) { sparkMesh.setMatrixAt(i, none); return }
      way.set(Math.cos(s.a) * s.out, Math.sin(s.a) * s.out, s.up - g * t)
      const speed = way.length()
      const thin = 1.5 * (1 - fr / s.life) + 0.5
      m4.compose(v.set(Math.cos(s.a) * r, Math.sin(s.a) * r, z), q.setFromUnitVectors(ALONG, way.divideScalar(speed)), sc.set(speed * 0.028, thin, thin))
      sparkMesh.setMatrixAt(i, m4)
    })
    sparkMesh.instanceMatrix.needsUpdate = true
  }
  return { object: group, pose, dispose(): void { made.forEach((x) => x.dispose()) } }
}
