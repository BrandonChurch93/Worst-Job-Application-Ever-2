// The effects of the pinball scene, drawn: the burning ball. In the film alone: nothing here is built until the page hands over a shape `pinfx.*`, and the live site never does.
// One mesh of flat pieces that face the camera draws all of a fire: smoke first (it darkens what lies behind it), then the tongues from the oldest to the youngest (each a ragged flame with a hot heart and a dark edge, laid over what lies behind it and not added to it, so it holds on a bright table), then the embers.
import * as THREE from 'three'
import type { RealContext } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { zoneAt } from '../../draw'
import { BALL } from '../../layout'
import { chance, FIRE, FLAME_CLEAR, FLAME_STEEL, LIGHT_CLEAR, LIGHT_STEEL, ROOT_CLEAR, SCORCH, TRACK } from '../../pinfx'
import { local, zones, type Zone } from '../zone'

const BALLS = 4
const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 2
const MOST = BALLS * EACH

const NOISE = /* glsl */ `
vec2 hash2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0; }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash2(i), f); float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)); float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return clamp(0.5 + 0.7 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y), 0.0, 1.0);
}
const mat2 TURN = mat2(0.8, -0.6, 0.6, 0.8);
float fbm(vec2 p) {
  float v = 0.5 * noise(p);
  p = TURN * p * 2.07 + 11.3; v += 0.27 * noise(p);
  p = TURN * p * 2.03 + 3.7; v += 0.15 * noise(p);
  p = TURN * p * 2.11 + 1.9; v += 0.08 * noise(p);
  return v;
}
`

const VERT = /* glsl */ `
attribute vec3 aAt;
attribute vec3 aAxis;
attribute vec4 aP;
attribute vec4 aQ;
uniform vec3 uHero;
varying vec2 vUv;
varying vec4 vP;
varying vec4 vQ;
varying vec3 vView;
varying vec3 vHero;
void main() {
  vec4 c = modelViewMatrix * vec4(aAt, 1.0);
  vec3 toEye = normalize(-c.xyz);
  vec3 ax = (modelViewMatrix * vec4(aAxis, 0.0)).xyz;
  float round = step(dot(aAxis, aAxis), 0.000001);
  ax -= toEye * dot(ax, toEye);
  float len = length(ax);
  vec3 dir = len > 0.0001 ? ax / len : vec3(0.0, 1.0, 0.0);
  len = max(len, aP.x * 1.7);
  vec3 side = normalize(cross(dir, toEye)) * aP.x;
  vec3 p = mix(c.xyz + dir * len * position.y + side * position.x, c.xyz + vec3(position.x, position.y * 2.0 - 1.0, 0.0) * aP.x, round);
  vUv = position.xy;
  vP = aP;
  vQ = aQ;
  vView = p;
  vHero = (modelViewMatrix * vec4(uHero, 1.0)).xyz;
  gl_Position = projectionMatrix * vec4(p, 1.0);
}`

const FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uBerth;
uniform float uGuard;
uniform float uBehind;
uniform vec3 uClear[4];
uniform vec3 uSteel[4];
uniform vec3 uRoot;
varying vec2 vUv;
varying vec4 vP;
varying vec4 vQ;
varying vec3 vView;
varying vec3 vHero;
${NOISE}
vec3 ramp(vec3 c[4], float h) {
  h = clamp(h, 0.0, 1.0) * 3.0;
  return h < 1.0 ? mix(c[0], c[1], h) : h < 2.0 ? mix(c[1], c[2], h - 1.0) : mix(c[2], c[3], h - 2.0);
}
void main() {
  float kind = vP.w;
  float age = vP.y;
  float seed = vP.z;
  float level = vQ.x;
  float steel = vQ.y;
  vec3 rgb = vec3(0.0);
  float a = 0.0;
  if (kind < 0.5) {
    // Smoke: a ragged dark puff.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);
    float n = fbm(q * 1.6 + seed * 37.0 + vec2(0.0, -uTime * 0.6));
    float d = 1.0 - length(q) - n * 0.55;
    a = smoothstep(0.0, 0.45, d) * vQ.z * smoothstep(0.0, 0.12, age) * (1.0 - smoothstep(0.45, 1.0, age));
    rgb = vec3(0.016, 0.013, 0.012) * a;
  } else if (kind < 1.5) {
    // A tongue of flame: wide at the root, drawn to a point, torn by noise that climbs it; more of it is torn away as it ages and toward its tip.
    float y = vUv.y;
    float t = uTime * 2.6;
    float wob = (fbm(vec2(seed * 53.0 + y * 2.6 - t, seed * 19.0)) - 0.5) * 0.6 * y;
    float x = vUv.x + wob;
    float wide = smoothstep(0.0, 0.14, y) * pow(max(0.0, 1.0 - y), 0.75) * 0.82;
    float body = (1.0 - abs(x) / max(wide, 0.0001)) * (1.0 - smoothstep(0.7, 1.0, abs(vUv.x)));
    vec2 at = vec2(x * 3.1 + seed * 71.0, y * 4.2 - t * 1.7 + seed * 13.0);
    float n = fbm(at);
    float dens = body * (1.1 - 0.4 * age) - n * (0.25 + 0.62 * age + 0.6 * y);
    float lick = fbm(vec2(x * 4.4 + seed * 29.0, y * 2.6 - t * 2.4));
    float tail = vQ.z;
    float heat = clamp(dens * (0.55 + 1.1 * lick) * (1.0 - 0.75 * age) * (1.0 - 0.45 * y) * (1.0 - 0.6 * tail), 0.0, 1.0);
    a = smoothstep(0.0, 0.16, dens);
    rgb = steel > 0.5 ? ramp(uSteel, heat) : ramp(uClear, heat);
    // White only in the small heart at the ball; a blue root on the clear ball's fire.
    float heart = smoothstep(0.62, 0.95, heat) * (1.0 - smoothstep(0.05, 0.3, age)) * (1.0 - smoothstep(0.1, 0.45, y));
    rgb = mix(rgb, vec3(1.5, 1.5, 1.4), heart * (1.0 - 0.5 * steel));
    float root = (1.0 - steel) * (1.0 - smoothstep(0.0, 0.34, y + age * 0.6)) * (1.0 - smoothstep(0.1, 0.55, heat));
    rgb = mix(rgb, uRoot, root * 0.85);
    a *= mix(0.7, 1.0, smoothstep(0.1, 0.5, heat)) * level * (1.0 - 0.55 * tail * tail);
    rgb *= a;
  } else if (kind < 2.5) {
    // An ember: a bright streak with a solid heart, dying red.
    float d = 1.0 - length(vec2(vUv.x, (vUv.y * 2.0 - 1.0)));
    float core = smoothstep(0.0, 0.6, d);
    vec3 hot = steel > 0.5 ? mix(uSteel[3], uSteel[1], age) : mix(uClear[3], uClear[1], age);
    float fade = (1.0 - smoothstep(0.55, 1.0, age)) * level;
    rgb = hot * core * fade;
    a = smoothstep(0.35, 0.8, d) * fade;
  } else {
    // Heat: soft uneven light round the fire, added to the picture. It shows where the picture is dark.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);
    float n = fbm(q * 1.3 + seed * 9.0 + vec2(0.0, -uTime * 1.4));
    float d = max(0.0, 1.0 - length(q) * (0.85 + 0.4 * n));
    rgb = (steel > 0.5 ? uSteel[2] : uClear[2]) * d * d * vQ.z * level;
    a = 0.0;
  }
  // The ball with the arrow stays clear of it all.
  vec3 ray = normalize(vView);
  float off = length(cross(ray, vHero));
  float front = smoothstep(uBerth.x, uBerth.y, off);
  float behind = smoothstep(0.0, uBerth.x, vHero.z - vView.z) * uBehind;
  float keep = mix(1.0, max(front, behind), uGuard);
  gl_FragColor = vec4(rgb * keep, a * keep);
}`

interface Built { mesh: THREE.Mesh; geo: THREE.InstancedBufferGeometry; at: Float32Array; axis: Float32Array; p: Float32Array; q: Float32Array; mat: THREE.ShaderMaterial }
const made = new WeakMap<THREE.Object3D, Built>()

function build(group: THREE.Object3D): Built {
  const geo = new THREE.InstancedBufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const at = new Float32Array(MOST * 3)
  const axis = new Float32Array(MOST * 3)
  const p = new Float32Array(MOST * 4)
  const q = new Float32Array(MOST * 4)
  geo.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 3))
  geo.setAttribute('aAxis', new THREE.InstancedBufferAttribute(axis, 3))
  geo.setAttribute('aP', new THREE.InstancedBufferAttribute(p, 4))
  geo.setAttribute('aQ', new THREE.InstancedBufferAttribute(q, 4))
  geo.instanceCount = 0
  const vec = (c: [number, number, number]): THREE.Vector3 => new THREE.Vector3(c[0], c[1], c[2])
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: { uTime: { value: 0 }, uHero: { value: new THREE.Vector3() }, uBerth: { value: new THREE.Vector2(FIRE.hero[0]! * BALL / 2, FIRE.hero[1]! * BALL / 2) }, uGuard: { value: 0 }, uBehind: { value: FIRE.heroBehind }, uClear: { value: FLAME_CLEAR.map(vec) }, uSteel: { value: FLAME_STEEL.map(vec) }, uRoot: { value: vec(ROOT_CLEAR) } },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    toneMapped: false
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.name = 'pinfx-fire'
  mesh.frustumCulled = false
  mesh.renderOrder = 7
  mesh.userData.order = 7
  mesh.visible = false
  group.add(mesh)
  const b: Built = { mesh, geo, at, axis, p, q, mat }
  made.set(group, b)
  return b
}

// The zone a place is drawn in: its own when that is a tier, otherwise the nearest tier.
const tiers = zones.filter((z) => z.tier >= 0)
function home(pageY: number): string {
  const id = zoneAt(pageY)
  if (tiers.some((z) => z.id === id)) return id
  return (pageY < tiers[0]!.top ? tiers[0]! : tiers[tiers.length - 1]!).id
}

const span = (r: number[], u: number): number => r[0]! + (r[1]! - r[0]!) * u
const P: [number, number, number] = [0, 0, 0]
const B: [number, number, number] = [0, 0, 0]

// Where the ball was `age` seconds ago in the zone's frame, read off the way it came (`v` from its fifth number on), into `to`.
function along(path: Float32Array, age: number, to: [number, number, number]): void {
  const f = Math.max(0, Math.min(TRACK.points - 1.001, age * TRACK.hz))
  const i = Math.floor(f)
  const k = f - i
  for (let c = 0; c < 3; c++) to[c] = path[i * 3 + c]! + (path[(i + 1) * 3 + c]! - path[i * 3 + c]!) * k
}
const path = new Float32Array(TRACK.points * 3)

// The fires of the balls that are in this zone. The answer is where each stands and how strongly it shines, for the light it throws on the floor.
function fire(group: THREE.Object3D, z: Zone, ctx: RealContext): number[][] {
  let b = made.get(group)
  const fires: Shape[] = []
  for (let ball = 0; ball < BALLS; ball++) {
    const s = ctx.byId.get(`pinfx.fire.${ball}`)
    if (s && s.v && s.v.length >= 5 + TRACK.points * 3 && (s.v[0]! > 0 || s.v[4]! > 0) && home(s.y) === z.id) fires.push(s)
  }
  if (fires.length === 0) {
    if (b) b.mesh.visible = false
    return []
  }
  if (!b) b = build(group)
  const layers: number[][] = [[], [], [], []]
  let n = 0
  const put = (layer: number, x: number, y: number, zz: number, ax: number, ay: number, az: number, wide: number, age: number, seed: number, kind: number, level: number, steel: number, extra: number): void => {
    if (n >= MOST) return
    b!.at.set([x, y, zz], n * 3)
    b!.axis.set([ax, ay, az], n * 3)
    b!.p.set([wide, age, seed, kind], n * 4)
    b!.q.set([level, steel, extra, 0], n * 4)
    layers[layer]!.push(n, age)
    n++
  }
  let time = 0
  let guard = false
  const pools: number[][] = []
  for (const s of fires) {
    const v = s.v!
    const level = v[0]!
    const ball = Math.round(v[1]!)
    const steel = ball === 0 ? 0 : 1
    time = v[2]!
    const since = v[3]!
    for (let j = 0; j < TRACK.points; j++) path.set(local(z, v[5 + j * 3]!, v[6 + j * 3]!, v[7 + j * 3]!), j * 3)
    if (ball === 0) {
      guard = true
      b.mat.uniforms.uHero!.value.set(path[0]!, path[1]!, path[2]!)
    }
    const burst = Math.max(0, 1 - since / FIRE.burst)
    const reach = since + FIRE.burst * 0.5
    const smoulder = level > 0 ? 0 : v[4]!
    // How fast the ball goes now, in balls a second: a slow ball's fire is short and upright, a fast ball's a long tail.
    along(path, 0, P)
    along(path, 3 / TRACK.hz, B)
    const pace = Math.hypot(B[0] - P[0], B[1] - P[1], B[2] - P[2]) * TRACK.hz / 3 / BALL
    const fast = Math.min(1, pace / FIRE.fast)
    const lives = FIRE.slowLife + (1 - FIRE.slowLife) * fast
    // The tongues.
    for (let i = 0; i < FIRE.flames && level > 0; i++) {
      // A share of the tongues is the crown: it stays on the ball and stands up, so the ball is seen to burn from every side. The rest is the tail: left where the ball was, thinning and cooling to its end.
      const crown = chance(i, ball * 97 + 12) < FIRE.crown
      const life = FIRE.life * (crown ? FIRE.crownLife : 1) * (1 + FIRE.lifeVary * (chance(i, ball * 97 + 1) - 0.5))
      const u = time / life + chance(i, ball * 97 + 2)
      const cyc = Math.floor(u)
      const age = (u - cyc) * life
      const a01 = age / (life * (crown ? 1 : lives))
      if (age > reach || a01 >= 1) continue
      const key = i + cyc * 131
      if (!crown && chance(key, 13) < FIRE.torn * a01 * a01) continue
      const back = crown ? age * FIRE.crownDrag : age
      along(path, back, P)
      along(path, back + 2 / TRACK.hz, B)
      const bx = (B[0] - P[0]) * TRACK.hz / 2
      const by = (B[1] - P[1]) * TRACK.hz / 2
      const bz = (B[2] - P[2]) * TRACK.hz / 2
      const speed = Math.hypot(bx, by, bz) / BALL
      const turn = chance(key, 3) * Math.PI * 2
      const up = crown ? 0.3 + 0.7 * chance(key, 4) : chance(key, 4) * 1.1 - 0.1
      const flat = Math.sqrt(Math.max(0, 1 - Math.min(1, up) * Math.min(1, up)))
      const shell = FIRE.shell * BALL * (0.5 + 0.6 * chance(key, 5)) * (crown ? 1 : 1 + 1.2 * a01)
      const rise = FIRE.climb * BALL * age * (0.5 + chance(key, 6)) * (crown ? 1.5 : 1)
      const sway = Math.sin(time * FIRE.swayHz * 2 * Math.PI * (0.6 + 0.8 * chance(i, 7)) + chance(i, 8) * 6.3) * FIRE.sway * BALL * a01
      const x = P[0] + Math.cos(turn) * flat * shell + sway
      const y = P[1] + Math.sin(turn) * flat * shell
      const zz = P[2] + up * shell + rise
      const grow = (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, 0.15 + a01 * 1.1))) * (0.7 + 0.6 * chance(key, 9)) * (1 + 0.45 * burst)
      const long = FIRE.tall * BALL * grow * (1 + Math.min(FIRE.stretch, speed * 0.05))
      const lean = FIRE.lean * (crown ? FIRE.crownLean : 1)
      let ax = bx * lean + (chance(key, 14) - 0.5) * FIRE.climb * BALL
      let ay = by * lean + (chance(key, 15) - 0.5) * FIRE.climb * BALL
      let az = bz * lean + FIRE.climb * BALL
      const al = Math.hypot(ax, ay, az) || 1
      ax = (ax / al) * long
      ay = (ay / al) * long
      az = (az / al) * long
      const swell = 0.55 + 0.45 * Math.min(1, a01 * 5)
      const wide = span(FIRE.wide, a01) * swell * BALL * (0.7 + 0.6 * chance(key, 10)) * (1 + 0.2 * burst)
      put(1, x - ax * 0.18, y - ay * 0.18, zz - az * 0.18, ax, ay, az, wide, a01, chance(key, 11), 1, level, steel, crown ? 0 : a01)
    }
    // The smoke: a dark thread behind and above the fire.
    for (let i = 0; i < FIRE.smoke; i++) {
      const life = FIRE.smokeLife * (0.8 + 0.4 * chance(i, ball * 97 + 21))
      const u = time / life + chance(i, ball * 97 + 22)
      const cyc = Math.floor(u)
      const a01 = u - cyc
      const age = a01 * life
      if (age > since) continue
      if (smoulder > 0 && chance(i, 28) > 0.35 + 0.5 * smoulder) continue
      const key = i + cyc * 131
      along(path, Math.min(0.92, FIRE.smokeFrom + age * 0.85), P)
      const x = P[0] + (chance(key, 23) - 0.5) * 0.5 * BALL
      const y = P[1] + (chance(key, 24) - 0.5) * 0.5 * BALL
      const zz = P[2] + (0.5 + FIRE.smokeClimb * age * (0.7 + 0.6 * chance(key, 25))) * BALL
      put(0, x, y, zz, 0, 0, 0, span(FIRE.smokeWide, a01) * BALL * (0.8 + 0.4 * chance(key, 26)), a01, chance(key, 27), 0, 1, steel, FIRE.smokeDark * Math.max(level, smoulder))
    }
    // The embers: thrown out, falling, dying on the floor.
    for (let i = 0; i < FIRE.embers; i++) {
      const life = FIRE.emberLife * (0.5 + chance(i, ball * 97 + 31))
      const u = time / life + chance(i, ball * 97 + 32)
      const cyc = Math.floor(u)
      const a01 = u - cyc
      const age = a01 * life
      if (age > since) continue
      if (level <= 0 && chance(i, 38) > smoulder - 0.6) continue
      const key = i + cyc * 131
      along(path, age, P)
      along(path, age + 2 / TRACK.hz, B)
      const turn = chance(key, 33) * Math.PI * 2
      const out = span(FIRE.emberOut, chance(key, 34)) * BALL
      const vx = Math.cos(turn) * out - (B[0] - P[0]) * TRACK.hz / 2 * 0.2
      const vy = Math.sin(turn) * out - (B[1] - P[1]) * TRACK.hz / 2 * 0.2
      const vz0 = span(FIRE.emberUp, chance(key, 35)) * BALL
      const zz = P[2] + vz0 * age - 0.5 * FIRE.emberFall * BALL * age * age
      if (zz < 2) continue
      const vz = vz0 - FIRE.emberFall * BALL * age
      const wide = FIRE.emberWide * BALL * (0.6 + 0.8 * chance(key, 36))
      put(2, P[0] + vx * age, P[1] + vy * age, zz, vx * FIRE.emberLong, vy * FIRE.emberLong, vz * FIRE.emberLong, wide, a01, chance(key, 37), 2, Math.max(level, smoulder), steel, 0)
    }
    // The heat round it, and the true light it throws on the table.
    const flick = 1 - FIRE.flicker * (0.5 + 0.5 * Math.sin(time * FIRE.flickerHz * 6.283 + Math.sin(time * 7.3) * 2.4))
    const glow = Math.max(level, smoulder * 0.8)
    put(3, path[0]!, path[1]!, path[2]! + 0.3 * BALL, 0, 0, 0, 1.7 * BALL * (1 + 0.4 * burst), 0, ball * 0.37, 3, glow, steel, FIRE.heat * flick * (1 + burst))
    const power = FIRE.lightPower * Math.max(level, smoulder * 0.35) * flick * (1 + 0.8 * burst)
    ctx.light({ x: v[5]!, y: v[6]!, z: v[7]! + FIRE.lightHigh * BALL, colour: steel ? LIGHT_STEEL : LIGHT_CLEAR, power, reach: FIRE.lightReach * BALL })
    pools.push([path[0]!, path[1]!, path[2]!, glow * flick * (1 + 0.6 * burst), steel, ball])
  }
  // The order they are drawn in: smoke, then the tongues from the oldest, then the embers and the heat. The pieces are moved into that order in place.
  const order: number[] = []
  for (let l = 0; l < layers.length; l++) {
    const list = layers[l]!
    const idx: number[] = []
    for (let i = 0; i < list.length; i += 2) idx.push(i)
    if (l === 1) idx.sort((p, q) => list[q + 1]! - list[p + 1]! || list[p]! - list[q]!)
    for (const i of idx) order.push(list[i]!)
  }
  const sort = (arr: Float32Array, size: number): void => {
    const was = arr.slice(0, n * size)
    for (let i = 0; i < n; i++) for (let c = 0; c < size; c++) arr[i * size + c] = was[order[i]! * size + c]!
  }
  sort(b.at, 3)
  sort(b.axis, 3)
  sort(b.p, 4)
  sort(b.q, 4)
  for (const name of ['aAt', 'aAxis', 'aP', 'aQ']) (b.geo.getAttribute(name) as THREE.InstancedBufferAttribute).needsUpdate = true
  b.geo.instanceCount = n
  b.mat.uniforms.uTime!.value = time
  b.mat.uniforms.uGuard!.value = guard ? 1 : 0
  b.mesh.visible = n > 0
  return pools
}

// What lies on the floor: the scorch where a burning ball struck, with cinders that cool, and the pool of warm light a fire throws on the table. Flat pieces a little over the zone's floor.
const FLOOR_VERT = /* glsl */ `
attribute vec3 aAt;
attribute vec4 aP;
attribute vec4 aQ;
varying vec2 vUv;
varying vec4 vP;
varying vec4 vQ;
void main() {
  float c = cos(aQ.w); float s = sin(aQ.w);
  vec2 q = vec2(position.x * c - position.y * s, position.x * s + position.y * c) * aP.x;
  vUv = position.xy;
  vP = aP;
  vQ = aQ;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(aAt + vec3(q, 0.0), 1.0);
}`

const FLOOR_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec3 uClear[4];
uniform vec3 uSteel[4];
varying vec2 vUv;
varying vec4 vP;
varying vec4 vQ;
${NOISE}
void main() {
  float r = length(vUv);
  float seed = vP.z;
  vec3 rgb = vec3(0.0);
  float a = 0.0;
  if (vP.w < 0.5) {
    // Scorch: a ragged black burn, darkest in the middle, with spatters thrown out of it; cinders glow in its cracks and cool.
    float ang = atan(vUv.y, vUv.x);
    float edge = 0.34 + 0.5 * fbm(vec2(cos(ang), sin(ang)) * 1.7 + seed * 41.0);
    float grain = fbm(vUv * 5.0 + seed * 17.0);
    float soot = (1.0 - smoothstep(edge * 0.35, edge, r + (grain - 0.5) * 0.3)) * (0.55 + 0.45 * grain);
    float spat = smoothstep(0.62, 0.8, fbm(vUv * 9.0 + seed * 3.0)) * (1.0 - smoothstep(edge * 0.8, min(1.0, edge * 1.9), r));
    a = clamp(max(soot, spat * 0.8), 0.0, 1.0) * vQ.x * (1.0 - smoothstep(0.9, 1.0, r));
    float crack = pow(1.0 - abs(fbm(vUv * 6.5 + seed * 59.0) - 0.5) * 2.0, 9.0);
    float cool = vQ.z;
    vec3 hot = vQ.y > 0.5 ? mix(uSteel[1], uSteel[3], cool * cool) : mix(uClear[1], uClear[3], cool * cool);
    rgb = hot * crack * cool * soot * (0.6 + 0.4 * sin(uTime * 9.0 + seed * 40.0 + grain * 12.0)) * 1.4;
  } else {
    // The pool of light: soft and uneven, added to the floor.
    float n = fbm(vUv * 2.2 + seed * 7.0 + vec2(uTime * 0.9, -uTime * 0.6));
    float d = max(0.0, 1.0 - r * (0.9 + 0.35 * n));
    rgb = (vQ.y > 0.5 ? uSteel[2] : uClear[2]) * d * d * (0.6 + 0.4 * d) * vQ.x;
  }
  gl_FragColor = vec4(rgb, a);
}`

interface Floor { mesh: THREE.Mesh; geo: THREE.InstancedBufferGeometry; at: Float32Array; p: Float32Array; q: Float32Array; mat: THREE.ShaderMaterial }
const floors = new WeakMap<THREE.Object3D, Floor>()
const MOST_FLOOR = SCORCH.marks + BALLS

function buildFloor(group: THREE.Object3D): Floor {
  const geo = new THREE.InstancedBufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const at = new Float32Array(MOST_FLOOR * 3)
  const p = new Float32Array(MOST_FLOOR * 4)
  const q = new Float32Array(MOST_FLOOR * 4)
  geo.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 3))
  geo.setAttribute('aP', new THREE.InstancedBufferAttribute(p, 4))
  geo.setAttribute('aQ', new THREE.InstancedBufferAttribute(q, 4))
  geo.instanceCount = 0
  const vec = (c: [number, number, number]): THREE.Vector3 => new THREE.Vector3(c[0], c[1], c[2])
  const mat = new THREE.ShaderMaterial({
    vertexShader: FLOOR_VERT,
    fragmentShader: FLOOR_FRAG,
    uniforms: { uTime: { value: 0 }, uClear: { value: FLAME_CLEAR.map(vec) }, uSteel: { value: FLAME_STEEL.map(vec) } },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    toneMapped: false
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.name = 'pinfx-floor'
  mesh.frustumCulled = false
  mesh.renderOrder = 5
  mesh.userData.order = 5
  mesh.visible = false
  group.add(mesh)
  const f: Floor = { mesh, geo, at, p, q, mat }
  floors.set(group, f)
  return f
}

export function posePinfx(group: THREE.Object3D, z: Zone, ctx: RealContext): void {
  if (z.tier < 0) return
  const pools = fire(group, z, ctx)
  let f = floors.get(group)
  const marks: Shape[] = []
  for (const s of ctx.list) if (s.id.startsWith('pinfx.mark.') && s.v && s.v.length >= 4 && zoneAt(s.y) === z.id) marks.push(s)
  if (marks.length === 0 && pools.length === 0) {
    if (f) f.mesh.visible = false
    return
  }
  if (!f) f = buildFloor(group)
  let n = 0
  let time = ctx.time
  for (const s of marks) {
    if (n >= SCORCH.marks) break
    const v = s.v!
    const age = v[0]!
    const at = local(z, s.x, s.y, s.z0)
    const size = span(SCORCH.scorch, v[3]!) * BALL * 0.5 * (0.6 + 0.4 * Math.min(1, age / 0.08))
    f.at.set([at[0], at[1], at[2] + SCORCH.lift], n * 3)
    f.p.set([size / 0.62, age, chance(Math.round(v[1]!), 3), 0], n * 4)
    f.q.set([SCORCH.dark * (v[4] ?? 1), v[2]! === 0 ? 0 : 1, Math.max(0, 1 - age / SCORCH.glow) * (v[4] ?? 1), v[3]! * 6.283], n * 4)
    n++
  }
  for (const pool of pools) {
    const high = Math.max(0, pool[2]! - BALL / 2) / BALL
    const size = (FIRE.pool + high * 0.8) * BALL
    time = Math.max(time, 0)
    f.at.set([pool[0]!, pool[1]!, SCORCH.lift + 1], n * 3)
    f.p.set([size, 0, pool[5]! * 0.31, 1], n * 4)
    f.q.set([(FIRE.poolLevel * pool[3]!) / (1 + high * high * 0.5), pool[4]!, 0, 0], n * 4)
    n++
  }
  for (const name of ['aAt', 'aP', 'aQ']) (f.geo.getAttribute(name) as THREE.InstancedBufferAttribute).needsUpdate = true
  f.geo.instanceCount = n
  f.mat.uniforms.uTime!.value = made.get(group)?.mat.uniforms.uTime!.value ?? time
  f.mesh.visible = n > 0
}
