// TRIAL for order 674 (in no commit, in no film): what the machine's strike does to the ground and the air where it lands at the end of round two.
// Film only: its owner (index.ts) poses it only on a frame of the real film. Everything is a function of the fight's own frame.
// What it draws: the slab cracks round the body, plates of the floor heave up at the rim, stones are thrown out and come to rest, sparks where metal meets stone,
// and a low roll of dust along the ground that is gone in under a second. Nothing of it rests nearer the middle than the body's own reach (the cap lies there).
import * as THREE from 'three'
import { hash01 } from '../../core/random'
import { PAGE } from '../layout'

export const FALL = {
  // The fight's own frame on which the body meets the ground. (It moves with the boss's motion: one number.)
  strike: 12060,
  // Where, in page px (the fight's mark for the machine lying down), and the way it falls (page px, from where it stood to that mark).
  at: [960, 650] as const,
  way: [0.761, 0.649] as const,
  // Page px: nothing of this comes to rest nearer the middle than this.
  // (The boss helper, 4:53 PM MT: the standing feet reach 255 page px from the middle; the lying hull's reach is not measured yet.)
  // (The boss helper, 5:10 PM MT: keep 270 px clear until the lying figure is measured on a picture.)
  body: 270,
  // Page px kept clear of dust round the cap, measured in the picture from the cap's own edge.
  clear: 100,
  // The floor's own tone under this light (the pieces of it are not paler than the ground they come from).
  tone: [0.62, 0.5, 0.36] as const,
  stones: 150,
  // (The sheet critic on sheet 1: no pale plate. None is heaved.)
  plates: 0,
  sparks: 30,
  dust: 170,
  // Seconds the dust lives.
  // Frames after the strike by which every piece lies still and the dust is gone (the lead, 4:44 PM MT: nothing moves after own 12066).
  // (VARIANT B, ruled in by the lead at 5:30 PM MT: stones and every loose piece lie still by own 12078 = strike + 18; dust alone may thin to own 12090 at the latest.)
  rest: 18,
  // Frames after the strike by which the dust is gone (the same as `rest` until the lead rules otherwise).
  dustRest: 28,
  // The dust begins this many frames before the strike: the hull coming down drives the air out from under it.
  before: 0,
  // Page px: the belly's own reach, where the ring of dust comes out from under it, and how far the ring runs.
  belly: 120,
  ring: 300,
  // Thrown ground: bright grit kicked out low from under the belly on the strike frame, gone in six frames.
  kick: 70,
  // The torn barrel (the boss helper's trial 2): it lands on this own frame at `land` and skids to `lie` by `still` (page px).
  // The blast's hit on the machine (the fight, 4:21 PM MT: it lands on own 11997 at this page place, so many px up; he stands at `from`).
  hit: { at: 11997, place: [620, 535] as const, up: 169, from: [224.5, 462] as const, chips: 22, sparks: 64, smoke: 0, hidden: 2 },
  barrel: { at: 12029, still: 12052, land: [1196, 427] as const, lie: [1260, 400] as const, chips: 9, dust: 7 }
} as const

export interface Fall { object: THREE.Group; pose(own: number, shown: boolean, dim: number): void; dispose(): void }

const DUST_VERTEX = /* glsl */ `
uniform float uOwn;
uniform float uDim;
// The cap's middle in the world and, in w, the reach round it that stays clear of dust (0: no cap found, nothing kept clear).
uniform vec4 uCap;
varying vec3 vCapK;
attribute vec4 aAt;
attribute vec3 aLife;
attribute vec2 aWay;
attribute float aEnd;
varying vec2 vUv;
varying vec4 vCol;
varying vec2 vSeed;
void main() {
  float age = uOwn - aLife.x;
  vec3 c = aAt.xyz;
  float size = aAt.w;
  float a = 0.0;
  if ( age >= 0.0 ) {
    float k = 1.0 - exp( -3.6 * age / max( 4.0, aEnd - aLife.x ) );
    c.xy += aWay * aLife.z * k;
    size *= 0.42 + 0.95 * k;
    // Low: its middle stands little more than half its own height off the ground, so only its thin skirt meets the floor.
    c.z += 1.0 + 0.62 * size;
    // Gone on the own frame aEnd: thinned out over the five frames before it.
    a = 0.8 * smoothstep( -1.0, 1.0, age ) * ( 1.0 - smoothstep( aEnd - min( 5.0, 0.6 * ( aEnd - aLife.x ) ), aEnd, uOwn ) );
  }
  vUv = position.xy;
  // Dust of the floor in the dusk: a warm middle tone, never pale.
  vCol = vec4( vec3( 0.66, 0.47, 0.27 ) * max( uDim, 0.25 ), a );
  vSeed = vec2( aLife.y, age / 60.0 );
  vec4 mv = modelViewMatrix * vec4( c, 1.0 );
  // Wide along the ground: nearly twice as wide as it is high.
  mv.xy += position.xy * vec2( 1.8, 1.0 ) * size * mv.w;
  gl_Position = projectionMatrix * mv;
  // How far this corner stands from the cap IN THE PICTURE, in units of the kept reach (the cap rides on the hull, so the page cannot say it).
  vCapK = vec3( 0.0 );
  if ( uCap.w > 0.0 ) {
    vec4 cc = projectionMatrix * viewMatrix * vec4( uCap.xyz, 1.0 );
    if ( cc.w > 0.0 ) vCapK = vec3( ( gl_Position.xy / gl_Position.w - cc.xy / cc.w ) * cc.w / ( uCap.w * vec2( projectionMatrix[0][0], projectionMatrix[1][1] ) ), 1.0 );
  }
}
`
const DUST_FRAGMENT = /* glsl */ `
varying vec2 vUv;
varying vec4 vCol;
varying vec2 vSeed;
varying vec3 vCapK;
float hh( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float nn( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hh( i ), hh( i + vec2( 1.0, 0.0 ) ), f.x ), mix( hh( i + vec2( 0.0, 1.0 ) ), hh( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
void main() {
  if ( vCol.a <= 0.003 ) discard;
  vec2 p = vUv * 2.6 + vSeed.x * 37.0 + vec2( 0.0, -vSeed.y * 1.4 );
  float n = 0.6 * nn( p ) + 0.4 * nn( p * 2.3 + 5.1 );
  float d = length( vUv ) + 0.42 * ( n - 0.5 );
  float soft = smoothstep( 0.98, 0.42, d );
  // Lumps of it: darker underneath, lighter where it billows up.
  vec3 col = vCol.rgb * ( 0.42 + 0.78 * n + 0.34 * vUv.y );
  float al = vCol.a * soft;
  // Nothing of the dust over the cap or its word, through any lens: none inside the kept reach, thinning in toward it.
  if ( vCapK.z > 0.5 ) { float ck = length( vCapK.xy ); if ( ck < 1.0 ) discard; al *= smoothstep( 1.0, 1.4, ck ); }
  // No faint skirt: what is under two parts in a hundred is not drawn at all (nothing of it strays over the cap's word).
  if ( al < 0.02 ) discard;
  gl_FragColor = vec4( col, al );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
const SPARK_VERTEX = /* glsl */ `
varying float vT;
void main() { vT = position.x + 0.5; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 ); }
`
const SPARK_FRAGMENT = /* glsl */ `
varying float vT;
void main() {
  // White hot where it leaves the metal, orange at the tip that leads.
  gl_FragColor = vec4( mix( vec3( 2.6, 2.3, 1.7 ), vec3( 1.3, 0.42, 0.07 ), smoothstep( 0.0, 0.9, vT ) ), 1.0 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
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
    for (let i = 0; i <= steps; i++) { const j = i % steps, a = (j / steps) * Math.PI * 2, r = FALL.body * (0.96 + 0.13 * h(j, 11)) + 5 * Math.sin(a * 3 + 1.3); ring.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, w: 8 + 12 * h(j, 12) }) }
    line(ring) }
  const rays = 10
  for (let k = 0; k < rays; k++) {
    let a = (k / rays) * Math.PI * 2 + 0.5 * (h(k, 21) - 0.5)
    const long = 40 + 100 * h(k, 22), pts: { x: number; y: number; w: number }[] = []
    let r = FALL.body * 0.98, x = Math.cos(a) * r, y = Math.sin(a) * r
    const segs = 7
    for (let s = 0; s <= segs; s++) {
      pts.push({ x, y, w: 20 * (1 - s / segs) * (1 - s / segs) + 2.5 })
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
  for (let i = 0; i < FALL.plates; i++) plates.push({ a: (i / FALL.plates) * Math.PI * 2 + 0.4 * (h(i, 31) - 0.5), r: FALL.body * (1.04 + 0.16 * h(i, 32)), long: 44 + 46 * h(i, 33), wide: 30 + 34 * h(i, 34), thick: 6 + 4 * h(i, 35), tilt: 0.22 + 0.4 * h(i, 36), turn: 0.5 * (h(i, 37) - 0.5), late: Math.floor(2 * h(i, 38)) })
  const boxGeo = new THREE.BoxGeometry(1, 1, 1)
  made.push(boxGeo)
  const plateMesh = new THREE.InstancedMesh(boxGeo, lit, plates.length)
  plates.forEach((p, i) => { const k = 0.8 + 0.2 * h(i, 39); plateMesh.setColorAt(i, col.setRGB(FALL.tone[0] * k, FALL.tone[1] * k, FALL.tone[2] * k)) })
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
  interface Stone { a: number; /* peak: page px, the height of a free arc that lasts `air` seconds */ r0: number; reach: number; air: number; peak: number; size: number; flat: number; spin: number; turn: number; late: number; pale: number }
  const stones: Stone[] = []
  for (let i = 0; i < FALL.stones; i++) {
    const big = h(i, 41)
    const reach = 24 + 110 * h(i, 42) * h(i, 43)
    stones.push({ a: wayA + (h(i, 44) - 0.5) * Math.PI * 1.7, r0: FALL.body * (0.95 + 0.25 * h(i, 45)), reach, air: ((FALL.rest - 1) * (0.55 + 0.45 * h(i, 46))) / 60, peak: 0, size: 9 + 9 * (1 - reach / 134) + 36 * big * big * (1 - 0.7 * (reach - 24) / 110), flat: 0.45 + 0.4 * h(i, 49), spin: (h(i, 50) - 0.5) * 22, turn: h(i, 51) * 6.28, late: Math.floor(2 * h(i, 52)), pale: h(i, 53) })
  }
  // (The sheet critic, 5:23 PM MT: stones thrown up that fall back. The lead, 5:30 PM: all of them lie by strike + 18, so the arc is a quick one.)
  stones.forEach((st, i) => { st.peak = (26 + 96 * h(i, 47) * h(i, 48)) * Math.pow((st.air * 60) / (FALL.rest - 1), 2) })
  const stoneMesh = new THREE.InstancedMesh(stone, lit, stones.length)
  stones.forEach((s, i) => { const k = 0.3 + 0.6 * s.pale; stoneMesh.setColorAt(i, col.setRGB(0.15 + (FALL.tone[0] - 0.15) * k, 0.13 + (FALL.tone[1] - 0.13) * k, 0.12 + (FALL.tone[2] - 0.12) * k)) })
  stoneMesh.castShadow = true; stoneMesh.receiveShadow = true; stoneMesh.frustumCulled = false
  group.add(stoneMesh)

  // --- Sparks where metal meets stone: short hot streaks, gone in a quarter of a second.
  interface Spark { a: number; r0: number; out: number; up: number; life: number; late: number }
  const sparks: Spark[] = []
  for (let i = 0; i < FALL.sparks; i++) sparks.push({ a: wayA + (h(i, 61) - 0.5) * Math.PI * 1.5, r0: FALL.body * (0.55 + 0.4 * h(i, 62)), out: 260 + 420 * h(i, 63), up: 120 + 330 * h(i, 64), life: 3 + Math.floor(3 * h(i, 65)), late: Math.floor(2 * h(i, 66)) })
  const sparkStuff = new THREE.ShaderMaterial({ vertexShader: SPARK_VERTEX, fragmentShader: SPARK_FRAGMENT })
  const gritStuff = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.05, 0.55) })
  made.push(sparkStuff, gritStuff)
  const sparkMesh = new THREE.InstancedMesh(boxGeo, sparkStuff, sparks.length)
  sparkMesh.frustumCulled = false
  group.add(order(sparkMesh, 46.1))

  // --- The dust: kicked out low along the ground from under the rim, rolling, gone in under a second.
  const dustGeo = new THREE.InstancedBufferGeometry()
  dustGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  dustGeo.setIndex([0, 1, 2, 0, 2, 3])
  const B = FALL.barrel
  const bLand = { x: B.land[0] - FALL.at[0], y: FALL.at[1] - B.land[1] }, bLie = { x: B.lie[0] - FALL.at[0], y: FALL.at[1] - B.lie[1] }
  const bLong = Math.hypot(bLie.x - bLand.x, bLie.y - bLand.y), bWay = { x: (bLie.x - bLand.x) / bLong, y: (bLie.y - bLand.y) / bLong }
  const H = FALL.hit
  const hAt = { x: H.place[0] - FALL.at[0], y: FALL.at[1] - H.place[1] }
  // Back along the blast (toward where he stands), in the arena's axes: what the hit throws goes back and to the sides, never on through the machine.
  const hBack = Math.atan2(-(H.from[1] - H.place[1]), H.from[0] - H.place[0])
  { const all = FALL.dust + B.dust + H.smoke
    const at = new Float32Array(all * 4), life = new Float32Array(all * 3), way = new Float32Array(all * 2), end = new Float32Array(all)
    for (let i = 0; i < FALL.dust; i++) {
      // A ring: evenly round the belly, every puff born on the strike frame or the one after, running outward low along the ground.
      const a = ((i + 0.8 * h(i, 71)) / FALL.dust) * Math.PI * 2, r = FALL.belly * (0.9 + 0.3 * h(i, 72))
      // (The lead, 5:55 PM MT: a RING that runs outward along the ground, low, fast at first, not one lumpy cloud.) Three puffs in four are the front,
      // all reaching nearly the same distance; the fourth trails behind it, smaller.
      const front = i % 4 !== 3
      at.set([Math.cos(a) * r, Math.sin(a) * r, 0, front ? 13 + 12 * h(i, 73) : 8 + 8 * h(i, 73)], i * 4)
      life.set([FALL.strike + Math.floor(2 * h(i, 74)), h(i, 75), FALL.ring * (front ? 0.9 + 0.1 * h(i, 76) : 0.45 + 0.3 * h(i, 76))], i * 3)
      way.set([Math.cos(a), Math.sin(a)], i * 2)
      end[i] = FALL.strike + FALL.dustRest - Math.floor(0.3 * FALL.dustRest * h(i, 77))
    }
    // The barrel's: one burst where it lands, the rest along its skid, each gone before it lies still.
    for (let j = 0; j < B.dust; j++) {
      const i = FALL.dust + j, along = j < 3 ? 0 : (j - 2) / (B.dust - 2), born = B.at + Math.round(along * along * (B.still - B.at - 12))
      const a = Math.atan2(bWay.y, bWay.x) + (h(j, 81) - 0.5) * 2.4
      at.set([bLand.x + bWay.x * bLong * along, bLand.y + bWay.y * bLong * along, 0, 12 + 12 * h(j, 82)], i * 4)
      life.set([born, h(j, 83), 16 + 30 * h(j, 84)], i * 3)
      way.set([Math.cos(a), Math.sin(a)], i * 2)
      end[i] = Math.min(B.still, born + 16)
    }
    // The hit's: a knot of smoke off the plating where the blast lands, driven back and up, gone in a third of a second.
    for (let j = 0; j < H.smoke; j++) {
      const i = FALL.dust + B.dust + j, born = H.at + Math.floor(3 * h(j, 111)), a = hBack + (h(j, 112) - 0.5) * 1.8
      at.set([hAt.x, hAt.y, H.up - 10 + 20 * h(j, 113), 20 + 22 * h(j, 114)], i * 4)
      life.set([born, h(j, 115), 24 + 50 * h(j, 116)], i * 3)
      way.set([Math.cos(a), Math.sin(a)], i * 2)
      end[i] = born + 20 + Math.floor(8 * h(j, 117))
    }
    dustGeo.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 4))
    dustGeo.setAttribute('aLife', new THREE.InstancedBufferAttribute(life, 3))
    dustGeo.setAttribute('aWay', new THREE.InstancedBufferAttribute(way, 2))
    dustGeo.setAttribute('aEnd', new THREE.InstancedBufferAttribute(end, 1))
    dustGeo.instanceCount = all }

  // --- The barrel's mark: a gouge that runs out along its skid as it goes, and chips thrown where it lands.
  const gougeAt: number[] = [], gougeR: number[] = [], gougeIx: number[] = []
  { const segs = 9
    for (let s2 = 0; s2 <= segs; s2++) {
      const u = s2 / segs, w = (5.5 * (1 - 0.6 * u) + 1.5 * h(s2, 91)) * 0.5, off = 2.2 * (h(s2, 92) - 0.5)
      const x = bLand.x + bWay.x * bLong * u - bWay.y * off, y = bLand.y + bWay.y * bLong * u + bWay.x * off
      gougeAt.push(x - bWay.y * w, y + bWay.x * w, 0.55, x + bWay.y * w, y - bWay.x * w, 0.55)
      gougeR.push(bLong * u, bLong * u)
      if (s2 > 0) { const k = s2 * 2; gougeIx.push(k - 2, k - 1, k, k, k - 1, k + 1) }
    } }
  const gougeGeo = new THREE.BufferGeometry()
  gougeGeo.setAttribute('position', new THREE.Float32BufferAttribute(gougeAt, 3))
  gougeGeo.setAttribute('aR', new THREE.Float32BufferAttribute(gougeR, 1))
  gougeGeo.setIndex(gougeIx)
  const gougeStuff = crackStuff.clone()
  made.push(gougeGeo, gougeStuff)
  const gougeMesh = order(new THREE.Mesh(gougeGeo, gougeStuff), 45.7)
  group.add(gougeMesh)
  interface Chip { a: number; reach: number; air: number; peak: number; size: number; spin: number; turn: number }
  const chips: Chip[] = []
  for (let i = 0; i < B.chips; i++) chips.push({ a: Math.atan2(bWay.y, bWay.x) + (h(i, 95) - 0.5) * 3.6, reach: 14 + 46 * h(i, 96), air: (6 + 8 * h(i, 97)) / 60, peak: 6 + 20 * h(i, 98), size: 3 + 6 * h(i, 99) * h(i, 100), spin: (h(i, 101) - 0.5) * 26, turn: h(i, 102) * 6.28 })
  const chipMesh = new THREE.InstancedMesh(stone, lit, chips.length)
  chips.forEach((c, i) => { const k = 0.35 + 0.5 * h(i, 103); chipMesh.setColorAt(i, col.setRGB(0.15 + 0.55 * k, 0.13 + 0.58 * k, 0.12 + 0.61 * k)) })
  chipMesh.castShadow = true; chipMesh.receiveShadow = true; chipMesh.frustumCulled = false
  group.add(chipMesh)
  // --- The hit: bits of the machine's plating struck off on the frame the blast lands, thrown back and to the sides, falling to the ground and lying there; sparks from the same place.
  interface Bit { a: number; out: number; up: number; air: number; size: number; spin: number; turn: number; flat: number }
  const G = 2600
  const bits: Bit[] = []
  for (let i = 0; i < H.chips; i++) {
    // To the sides more than straight back: none goes far toward him.
    const side = i % 2 === 0 ? 1 : -1, a = hBack + side * (0.55 + 0.9 * h(i, 121)), up = 120 + 420 * h(i, 122), size = 9 + 19 * h(i, 123) * h(i, 124)
    const air = (up + Math.sqrt(up * up + 2 * G * H.up)) / G
    bits.push({ a, out: 70 + 170 * h(i, 125), up, air, size, spin: (h(i, 126) - 0.5) * 30, turn: h(i, 127) * 6.28, flat: 0.25 + 0.3 * h(i, 128) })
  }
  // Three large ones (the critic: 10 film px and more), struck off to either side of the push's line, driven fast and slowed by the air, none toward him and none on over the cap.
  for (let i = 0; i < 3; i++) {
    const side = i === 1 ? -1 : 1, a = hBack + side * (1.3 + 0.35 * h(i, 141)), up = 330 + 150 * h(i, 142), size = 48 + 14 * h(i, 143)
    const air = (up + Math.sqrt(up * up + 2 * G * H.up)) / G
    bits.push({ a, out: 210 + 50 * h(i, 144), up, air, size, spin: (i === 1 ? -1 : 1) * (14 + 8 * h(i, 145)), turn: h(i, 146) * 6.28, flat: 0.1 + 0.05 * h(i, 147) })
  }
  const bitMesh = new THREE.InstancedMesh(boxGeo, lit, H.chips)
  // The three large plates are torn in outline (the sheet critic, 5:53 PM MT): a ragged nine-cornered sheet each, flat-faced so one face takes the light.
  const torn = (k: number): THREE.BufferGeometry => {
    const n = 9, pt: [number, number][] = [], at: number[] = []
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.5 * (h(k * 17 + i, 151) - 0.5), r = 0.3 + 0.34 * h(k * 17 + i, 152); pt.push([Math.cos(a) * r * 1.3, Math.sin(a) * r]) }
    for (let i = 0; i < n; i++) {
      const [ax, ay] = pt[i]!, [bx, by] = pt[(i + 1) % n]!
      at.push(0, 0, 0.5, ax, ay, 0.5, bx, by, 0.5, 0, 0, -0.5, bx, by, -0.5, ax, ay, -0.5)
      at.push(ax, ay, 0.5, ax, ay, -0.5, bx, by, -0.5, ax, ay, 0.5, bx, by, -0.5, bx, by, 0.5)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
    g.computeVertexNormals()
    made.push(g)
    return g
  }
  const tornMesh = [0, 1, 2].map((k) => { const m = new THREE.InstancedMesh(torn(k), lit, 1); const e2 = 0.78 + 0.1 * h(k, 153); m.setColorAt(0, col.setRGB(e2 * 0.96, e2, e2 * 1.05)); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; group.add(m); return m })
  // The machine's plating: dark steel, a few with its pale enamel.
  bits.slice(0, H.chips).forEach((b, i) => { const k = h(i, 129) < 0.5 ? 0.5 + 0.2 * h(i, 130) : 0.2 + 0.14 * h(i, 130); bitMesh.setColorAt(i, col.setRGB(k * 0.96, k, k * 1.06)) })
  bitMesh.castShadow = true; bitMesh.receiveShadow = true; bitMesh.frustumCulled = false
  group.add(bitMesh)
  interface Glint { a: number; out: number; up: number; life: number; late: number }
  const glints: Glint[] = []
  for (let i = 0; i < H.sparks; i++) glints.push({ a: hBack + (h(i, 131) - 0.5) * Math.PI * 0.92, out: 420 + 1100 * h(i, 132), up: -260 + 1000 * h(i, 133), life: 5 + Math.floor(8 * h(i, 134)), late: 2 + Math.floor(4 * h(i, 135) * h(i, 136)) })
  const glintMesh = new THREE.InstancedMesh(boxGeo, sparkStuff, glints.length)
  // The kick of thrown ground at the strike: bright grit out from under the belly, all round, low.
  interface Grit { a: number; r0: number; out: number; up: number; life: number; size: number }
  const grit: Grit[] = []
  for (let i = 0; i < FALL.kick; i++) grit.push({ a: (i / FALL.kick) * Math.PI * 2 + h(i, 161), r0: FALL.belly * (0.9 + 0.7 * h(i, 162)), out: 380 + 700 * h(i, 163), up: 160 + 420 * h(i, 164), life: 4 + Math.floor(3 * h(i, 165)), size: 2.5 + 4 * h(i, 166) })
  const gritMesh = new THREE.InstancedMesh(boxGeo, gritStuff, grit.length)
  gritMesh.frustumCulled = false
  group.add(order(gritMesh, 46.1))
  glintMesh.frustumCulled = false
  group.add(order(glintMesh, 46.1))
  const dustStuff = new THREE.ShaderMaterial({ uniforms: { uOwn: { value: 0 }, uDim: { value: 1 }, uCap: { value: new THREE.Vector4(0, 0, 0, 0) } }, vertexShader: DUST_VERTEX, fragmentShader: DUST_FRAGMENT, transparent: true, depthWrite: false })
  made.push(dustGeo, dustStuff)
  const dustMesh = order(new THREE.Mesh(dustGeo, dustStuff), 46.2)
  group.add(dustMesh)
  // The cap (the boss's 'boss-button') is looked up in the scene as it is drawn, after every pose of the frame: its middle and its half length plus `clear` page px.
  { let cap: THREE.Object3D | null | undefined, reach = 0
    const box = new THREE.Box3(), mid = new THREE.Vector3(), size = new THREE.Vector3()
    dustMesh.onBeforeRender = (_r, scene): void => {
      if (cap === undefined) cap = scene.getObjectByName('boss-button') ?? null
      const u = dustStuff.uniforms.uCap!.value as THREE.Vector4
      if (!cap) { u.set(0, 0, 0, 0); return }
      box.setFromObject(cap); box.getCenter(mid); box.getSize(size)
      if (reach === 0) reach = 0.5 * Math.max(size.x, size.y, size.z) + FALL.clear
      u.set(mid.x, mid.y, mid.z, reach)
      dustStuff.uniformsNeedUpdate = true
    } }

  const m4 = new THREE.Matrix4(), none = new THREE.Matrix4().makeScale(0, 0, 0), v = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3()
  const ALONG = new THREE.Vector3(1, 0, 0), UP = new THREE.Vector3(0, 0, 1), way = new THREE.Vector3()

  const pose = (own: number, shown: boolean, dim: number): void => {
    const on = shown && own >= Math.min(H.at, B.at, FALL.strike - FALL.before)
    group.visible = on
    if (!on) return
    const age = own - FALL.strike
    // The barrel: it slows as it skids; its gouge runs out with it.
    { const p = Math.min(1, Math.max(0, (own - B.at) / (B.still - B.at)))
      gougeMesh.visible = own >= B.at
      gougeStuff.uniforms.uReach!.value = bLong * (1 - (1 - p) * (1 - p))
      gougeStuff.uniforms.uDim!.value = dim
      chips.forEach((c, i) => {
        const t = (own - B.at) / 60
        if (t < 0) { chipMesh.setMatrixAt(i, none); return }
        const u = Math.min(1, t / c.air), r = c.reach * u
        m4.compose(v.set(bLand.x + Math.cos(c.a) * r, bLand.y + Math.sin(c.a) * r, c.size * 0.3 + 4 * c.peak * u * (1 - u)), q.setFromEuler(e.set(Math.min(t, c.air) * c.spin, Math.min(t, c.air) * c.spin * 0.6, c.turn)), sc.set(c.size, c.size * 0.8, c.size * 0.6))
        chipMesh.setMatrixAt(i, m4)
      })
      chipMesh.instanceMatrix.needsUpdate = true }
    // The hit: each bit flies its arc from the place struck and lies where it comes down.
    bits.forEach((b, i) => {
      const t = Math.min(b.air, (own - H.at) / 60)
      if (t < 0) { (i < H.chips ? bitMesh : tornMesh[i - H.chips]!).setMatrixAt(i < H.chips ? i : 0, none); return }
      const r = (b.out * (1 - Math.exp(-7 * t))) / (1 - Math.exp(-7 * b.air)), z = Math.max(b.size * b.flat * 0.5, H.up + b.up * t - 0.5 * G * t * t)
      m4.compose(v.set(hAt.x + Math.cos(b.a) * r, hAt.y + Math.sin(b.a) * r, z), q.setFromEuler(t >= b.air ? e.set(0, 0, b.turn) : e.set(t * b.spin, t * b.spin * 0.7, b.turn)), sc.set(b.size, b.size * 0.7, b.size * b.flat))
      ;(i < H.chips ? bitMesh : tornMesh[i - H.chips]!).setMatrixAt(i < H.chips ? i : 0, m4)
    })
    bitMesh.instanceMatrix.needsUpdate = true
    // The pieces fly from the frame of the hit, but are not drawn for its first `hidden` frames: the fight's flash stands white over the place then, and anything
    // drawn before that flash changes its glow by one level here and there as far as the cap's word (MEASURED on played 11606: 14 film px inside the word's box).
    bitMesh.visible = own >= H.at + H.hidden
    for (const m of tornMesh) { m.visible = bitMesh.visible; m.instanceMatrix.needsUpdate = true }
    glints.forEach((s, i) => {
      const fr = own - H.at - s.late
      if (fr < 0 || fr >= s.life) { glintMesh.setMatrixAt(i, none); return }
      const t = fr / 60, g = 1400
      const r = 6 + s.out * t, z = H.up + s.up * t - 0.5 * g * t * t
      if (z < 0) { glintMesh.setMatrixAt(i, none); return }
      way.set(Math.cos(s.a) * s.out, Math.sin(s.a) * s.out, s.up - g * t)
      const speed = way.length(), thin = 1.7 * (1 - fr / s.life) + 0.7
      // Thin, and of unequal length (the sheet critic, 5:53 PM MT).
      m4.compose(v.set(hAt.x + Math.cos(s.a) * r, hAt.y + Math.sin(s.a) * r, z), q.setFromUnitVectors(ALONG, way.divideScalar(speed)), sc.set(speed * 0.03 * (0.4 + 1.6 * h(i, 137) * h(i, 138)), thin, thin))
      glintMesh.setMatrixAt(i, m4)
    })
    glintMesh.instanceMatrix.needsUpdate = true
    crackStuff.uniforms.uReach!.value = age < 0 ? -1 : FALL.body * 0.9 + age * 60
    crackStuff.uniforms.uDim!.value = dim
    dustStuff.uniforms.uOwn!.value = own
    dustStuff.uniforms.uDim!.value = dim
    dustMesh.visible = age < FALL.dustRest
    plates.forEach((p, i) => {
      const u = Math.min(1, Math.max(0, (age + 1 - p.late) / 5)), tilt = p.tilt * (u <= 0 ? 0 : 1 - (1 - u) ** 3)
      if (u <= 0 || age < 0) { plateMesh.setMatrixAt(i, none); return }
      // It turns about its outer edge: the inner edge goes down a little into the dent, the middle rides up.
      const mid = p.r + p.long * 0.5 - Math.cos(tilt) * p.long * 0.5
      q.setFromAxisAngle(UP, p.a + p.turn).multiply(q2.setFromAxisAngle(new THREE.Vector3(0, 1, 0), tilt))
      m4.compose(v.set(Math.cos(p.a) * mid, Math.sin(p.a) * mid, Math.sin(tilt) * p.long * 0.5 + p.thick * 0.5 - 1.2), q, sc.set(p.long, p.wide, p.thick))
      plateMesh.setMatrixAt(i, m4)
    })
    plateMesh.instanceMatrix.needsUpdate = true
    stones.forEach((s, i) => {
      const t = (age - s.late) / 60
      if (t < 0 || age < 0) { stoneMesh.setMatrixAt(i, none); return }
      let r = s.r0, z = s.size * s.flat * 0.4
      const turned = Math.min(t, s.air)
      if (t < s.air) { const u = t / s.air; r += s.reach * u; z += 4 * s.peak * u * (1 - u) } else r += s.reach
      m4.compose(v.set(Math.cos(s.a) * r, Math.sin(s.a) * r, z), q.setFromEuler(e.set(turned * s.spin * 0.7, turned * s.spin, s.turn)), sc.set(s.size, s.size * (0.7 + 0.3 * s.pale), s.size * s.flat))
      stoneMesh.setMatrixAt(i, m4)
    })
    stoneMesh.instanceMatrix.needsUpdate = true
    sparks.forEach((s, i) => {
      const fr = age - s.late
      if (fr < 0 || fr >= s.life || age < 0) { sparkMesh.setMatrixAt(i, none); return }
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
    grit.forEach((s, i) => {
      if (age < 0 || age >= s.life) { gritMesh.setMatrixAt(i, none); return }
      const t = age / 60, g = 2600
      const r = s.r0 + s.out * t, z = 2 + s.up * t - 0.5 * g * t * t
      if (z < 0) { gritMesh.setMatrixAt(i, none); return }
      way.set(Math.cos(s.a) * s.out, Math.sin(s.a) * s.out, s.up - g * t)
      const speed = way.length()
      m4.compose(v.set(Math.cos(s.a) * r, Math.sin(s.a) * r, z), q.setFromUnitVectors(ALONG, way.divideScalar(speed)), sc.set(s.size + speed * 0.012, s.size, s.size))
      gritMesh.setMatrixAt(i, m4)
    })
    gritMesh.instanceMatrix.needsUpdate = true
  }
  return { object: group, pose, dispose(): void { made.forEach((x) => x.dispose()) } }
}
