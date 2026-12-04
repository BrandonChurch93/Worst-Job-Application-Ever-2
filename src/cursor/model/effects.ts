import * as THREE from 'three'
import { config } from '../../config'
import { hash01 } from '../../core/random'
import { look as picture } from '../../post/look'
import { studio } from '../../post/studio'
import { OUTLINE, UNIT, type BodyModel, type EffectsLook, type EffectsModel } from '../contract'
import { CENTRE, inside } from './shape'
import { detailTexture } from './texture'

// The key's colour by day, as the look holds it when this file is first read: the smoke keeps it whatever film frame the arrow is first made in.
const KEY_DAY = [...picture.key.colour] as const
// The film's dust of a landing: how many times further it runs, how much more even its front is, how much less it swells, how much lower it lies, how much faster it thins, how much thinner it is from the first, how much greyer, how much longer and slimmer each puff is drawn along its way out, the way it fell toward, how little of the dust goes the other way and the share of puffs left out.
const RUNS = { far: 1.6, even: 0.75, small: 0.25, low: 0.2, thins: 1.4, thin: 0.6, grey: 0.5, long: 2.2, slim: 0.55, toward: 2.7, lee: 0.25, gaps: 0.35 }
// The film's small dust from under an end that fell: how many puffs, over what angle, from how far out, how much further they run, their size and its growth, in outline units, how pale and how thick.
const UNDER = { puffs: 7, fan: 1.9, from: 1, far: [2, 3.5], size: [0.8, 1.3], grey: 0.84, alpha: 0.3 }
// The shade under a lifted body, the body's own outline laid on the floor: over how many outline units its edge is soft, how dense it is, how far it is thrown for each unit of height as a share of what the key's own direction gives, and how far over the floor it lies.
const SHADE = { soft: 1.3, dense: 0.6, throw: 0.14, over: 0.03 } as const
const SHADE_VERTEX = /* glsl */ `
uniform vec4 uBox;
uniform float uFloor;
varying vec2 vFloor;
void main() {
  vFloor = uBox.xy + position.xy * uBox.zw;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( vFloor, uFloor, 1.0 );
}
`
const SHADE_FRAGMENT = /* glsl */ `
uniform vec2 uAt[ ${OUTLINE.length} ];
uniform float uSoft;
uniform float uDense;
varying vec2 vFloor;
void main() {
  float d = dot( vFloor - uAt[ 0 ], vFloor - uAt[ 0 ] );
  float s = 1.0;
  for ( int i = 0; i < ${OUTLINE.length}; i ++ ) {
    int j = i == 0 ? ${OUTLINE.length - 1} : i - 1;
    vec2 e = uAt[ j ] - uAt[ i ];
    vec2 w = vFloor - uAt[ i ];
    vec2 b = w - e * clamp( dot( w, e ) / max( dot( e, e ), 1e-6 ), 0.0, 1.0 );
    d = min( d, dot( b, b ) );
    bvec3 c = bvec3( vFloor.y >= uAt[ i ].y, vFloor.y < uAt[ j ].y, e.x * w.y > e.y * w.x );
    if ( all( c ) || all( not( c ) ) ) s *= -1.0;
  }
  float a = uDense * ( 1.0 - smoothstep( -0.5 * uSoft, 0.5 * uSoft, s * sqrt( d ) ) );
  if ( a < 0.003 ) discard;
  gl_FragColor = vec4( 0.0, 0.0, 0.0, a );
}
`
const DROPS = 26
const STEAM = 96
const SMOKE_POINTS = 4
const SMOKE_EACH = 36
const DUST = 22
const PUFFS = STEAM + SMOKE_POINTS * SMOKE_EACH + DUST
const SEED = config.seed
const HOVER = config.scale.heights.cursorHover
const FACE_DROPS = 18
// Where each bead sits: the first lot spread over the face with room between them, the rest a trail on the page off the right edge.
const HOMES: [number, number][] = (() => {
  const out: [number, number][] = []
  for (let i = 0; i < FACE_DROPS; i++) {
    let best: [number, number] = [2.6, 8]
    let room = -1
    for (let k = 0; k < 40; k++) {
      const y = 2.6 + 12.4 * hash01(i * 41 + k, 3, SEED)
      const x = 0.6 + 9 * hash01(i * 41 + k, 4, SEED)
      if (inside(x, y) < 0.95) continue
      let near = 99
      for (const o of out) near = Math.min(near, Math.hypot(o[0] - x, o[1] - y))
      if (near > room) {
        room = near
        best = [x, y]
      }
      if (near > 2.1) break
    }
    out.push(best)
  }
  for (let i = FACE_DROPS; i < DROPS; i++) {
    const k = i - FACE_DROPS
    const y = 4.6 + 1.3 * k + 0.7 * hash01(i, 8, SEED)
    let x = 0.9
    while (x < 14 && inside(x, y) > 0.3) x += 0.2
    out.push([x + 0.5 + 1.5 * hash01(i, 9, SEED), y])
  }
  return out
})()
// The order the beads come in: face and trail by turns, so a little sweat already shows both.
const ORDER: number[] = (() => {
  const out: number[] = new Array(DROPS).fill(0)
  let f = 0
  let t = FACE_DROPS
  for (let n = 0; n < DROPS; n++) {
    const trail = t < DROPS && (n % 3 === 2 || f >= FACE_DROPS)
    out[trail ? t++ : f++] = n
  }
  return out
})()
const WISPS: [number, number, number][] = [[2.6, 4.4, 15], [4.0, 6.2, 12.5]]

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => {
  const t = clamp01(v)
  return t * t * (3 - 2 * t)
}

type Surface = (x: number, y: number, out: THREE.Vector3) => THREE.Vector3

// A bead of water: no colour of its own, the studio in its skin, a dark thin edge, and the light it gathers on the side away from the lamp.
function dropMaterial(): THREE.MeshPhysicalMaterial {
  const m = studio(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(0.03, 0.035, 0.04), roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, ior: 1.45, transparent: true, depthWrite: false }))
  m.blending = THREE.CustomBlending
  m.blendSrc = THREE.OneFactor
  m.blendDst = THREE.OneMinusSrcAlphaFactor
  const law = m.onBeforeCompile
  const key = { value: new THREE.Vector3(...picture.key.direction).normalize() }
  m.onBeforeCompile = (shader, renderer) => {
    law.call(m, shader, renderer)
    shader.uniforms.uKey = key
    shader.fragmentShader = ('uniform vec3 uKey;\n' + shader.fragmentShader).replace(
      '#include <opaque_fragment>',
      `
      vec3 wjaN = normalize( normal );
      vec3 wjaV = normalize( vViewPosition );
      vec3 wjaL = normalize( ( viewMatrix * vec4( uKey, 0.0 ) ).xyz );
      float wjaFacing = saturate( dot( wjaN, wjaV ) );
      vec3 wjaSide = wjaN - wjaV * dot( wjaN, wjaV );
      vec3 wjaLamp = normalize( wjaL - wjaV * dot( wjaL, wjaV ) );
      float wjaAway = -dot( wjaSide, wjaLamp );
      float wjaGather = smoothstep( 0.1, 0.7, wjaAway ) * ( 1.0 - smoothstep( 0.84, 0.98, length( wjaSide ) ) );
      float wjaEdge = pow( 1.0 - wjaFacing, 1.7 );
      float wjaSmall = smoothstep( 0.08, 0.4, fwidth( wjaFacing ) );
      float wjaGlint = smoothstep( 0.9, 0.965, dot( reflect( -wjaV, wjaN ), wjaL ) ) * ( 1.0 - 0.7 * wjaSmall );
      float wjaRim = pow( 1.0 - wjaFacing, 5.0 );
      diffuseColor.a = 0.06 + ( 0.8 * wjaRim + 0.62 * smoothstep( -0.1, 0.8, -wjaAway ) * ( 1.0 - wjaRim ) ) * ( 1.0 - 0.72 * wjaSmall );
      outgoingLight *= 0.12 * ( 1.0 - 0.9 * wjaEdge );
      outgoingLight += vec3( 0.78, 0.78, 0.74 ) * wjaGather * ( 1.0 - 0.6 * wjaSmall ) + vec3( 2.8, 2.75, 2.65 ) * wjaGlint;
      #include <opaque_fragment>
      `
    )
  }
  m.customProgramCacheKey = () => 'wja-studio-cursor-drop'
  return m
}

const PUFF_VERTEX = `
attribute vec4 aTint;
attribute vec3 aSeed;
varying vec3 vN;
varying vec3 vRound;
varying vec3 vV;
varying vec3 vAt;
varying vec4 vTint;
varying vec3 vSeed;
void main() {
  vTint = aTint;
  vSeed = aSeed;
  vAt = position;
  vec4 mv = modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
  mat3 im = mat3( instanceMatrix );
  vec3 scale2 = vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
  vN = normalize( normalMatrix * ( im * ( normal / scale2 ) ) );
  vRound = normalize( normalMatrix * ( im * ( normal / sqrt( scale2 ) ) ) );
  vV = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`

const PUFF_FRAGMENT = `
uniform sampler2D uDetail;
uniform vec3 uKey;
uniform vec3 uKeyColour;
varying vec3 vN;
varying vec3 vRound;
varying vec3 vV;
varying vec3 vAt;
varying vec4 vTint;
varying vec3 vSeed;
void main() {
  vec3 v = normalize( vV );
  vec3 l = normalize( ( viewMatrix * vec4( uKey, 0.0 ) ).xyz );
  float facing = clamp( dot( normalize( vRound ), v ), 0.0, 1.0 );
  vec2 at = vec2( vAt.x, vAt.y * 0.45 ) + vAt.z * vec2( 0.31, 0.17 );
  vec4 wide = texture2D( uDetail, at * 0.11 + vSeed.xy );
  vec4 fine = texture2D( uDetail, at * 0.34 + vSeed.yx * 1.7 );
  float cloud = clamp( ( wide.g * 0.6 + fine.b * 0.4 - 0.3 ) * 2.5, 0.0, 1.0 );
  float dense = facing * ( 0.6 + 0.4 * facing );
  float from = 0.03 + 0.62 * ( 1.0 - cloud );
  float thick = smoothstep( from, from + 0.5, dense );
  float alpha = vTint.a * thick;
  if ( alpha < 0.003 ) discard;
  vec3 n = normalize( mix( vRound, vN, 0.5 ) );
  float lit = 0.62 + 0.38 * dot( n, l ) + 0.16 * ( cloud - 0.5 );
  gl_FragColor = vec4( vTint.rgb * uKeyColour * lit, alpha );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

class Effects implements EffectsModel {
  readonly root = new THREE.Group()
  private drops: THREE.InstancedMesh
  private puffs: THREE.InstancedMesh
  private tint: THREE.InstancedBufferAttribute
  private seeds: THREE.InstancedBufferAttribute
  private m = new THREE.Matrix4()
  private p = new THREE.Vector3()
  private s = new THREE.Vector3()
  private q = new THREE.Quaternion()
  private up = new THREE.Vector3(0, 0, 1)
  private a = new THREE.Vector3()
  private shade: THREE.Mesh | null = null
  private shadeAt = OUTLINE.map(() => new THREE.Vector2())
  private cos = 1
  private sin = 0

  constructor() {
    const bead = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)
    bead.rotateX(Math.PI / 2)
    this.drops = new THREE.InstancedMesh(bead, dropMaterial(), DROPS)
    this.drops.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    const ball = new THREE.IcosahedronGeometry(1, 2)
    this.tint = new THREE.InstancedBufferAttribute(new Float32Array(PUFFS * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute
    this.seeds = new THREE.InstancedBufferAttribute(new Float32Array(PUFFS * 3), 3).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute
    ball.setAttribute('aTint', this.tint)
    ball.setAttribute('aSeed', this.seeds)
    const cloud = new THREE.ShaderMaterial({
      uniforms: {
        uDetail: { value: detailTexture() },
        uKey: { value: new THREE.Vector3(...picture.key.direction).normalize() },
        uKeyColour: { value: new THREE.Vector3(...KEY_DAY) }
      },
      vertexShader: PUFF_VERTEX,
      fragmentShader: PUFF_FRAGMENT,
      transparent: true,
      depthWrite: false
    })
    this.puffs = new THREE.InstancedMesh(ball, cloud, PUFFS)
    this.puffs.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    for (const mesh of [this.drops, this.puffs]) {
      mesh.userData.small = 'count'
      mesh.frustumCulled = false
      mesh.castShadow = mesh === this.drops
      mesh.receiveShadow = false
      mesh.count = 0
      mesh.visible = false
      mesh.userData.part = 'cursor-effects'
      this.root.add(mesh)
    }
  }

  // A point of the body, turned the way the body is turned, in the space the effects live in.
  private on(surface: Surface, x: number, y: number, out: THREE.Vector3): THREE.Vector3 {
    surface(x, y, out)
    const px = out.x * this.cos - out.y * this.sin
    out.y = out.x * this.sin + out.y * this.cos
    out.x = px
    return out
  }

  apply(look: EffectsLook, body: BodyModel, turn: number): void {
    this.cos = Math.cos(turn)
    this.sin = Math.sin(turn)
    const own = (body as { surface?: Surface }).surface
    const surface: Surface = own ? (x, y, out) => own.call(body, x, y, out) : (x, y, out) => body.anchor(x, y, out)
    this.sweat(look, surface)
    this.cloud(look, surface)
    this.shadow(look, surface)
  }

  private shadow(look: EffectsLook, surface: Surface): void {
    const shade = look.shade ?? null
    if (!shade || shade.amount <= 0.01) {
      if (this.shade) this.shade.visible = false
      return
    }
    if (!this.shade) {
      const m = new THREE.ShaderMaterial({
        uniforms: { uAt: { value: this.shadeAt }, uBox: { value: new THREE.Vector4() }, uFloor: { value: 0 }, uSoft: { value: SHADE.soft * UNIT }, uDense: { value: 0 } },
        vertexShader: SHADE_VERTEX,
        fragmentShader: SHADE_FRAGMENT,
        transparent: true,
        depthWrite: false
      })
      this.shade = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)
      this.shade.frustumCulled = false
      this.shade.userData.part = 'cursor-effects'
      this.root.add(this.shade)
    }
    const u = (this.shade.material as THREE.ShaderMaterial).uniforms
    const far = (shade.far ?? SHADE.throw) / picture.key.direction[2]
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
    OUTLINE.forEach(([x, y], i) => {
      this.on(surface, x, y, this.a)
      const high = Math.max(0, this.a.z + shade.deep) * far
      const at = this.shadeAt[i]!.set(this.a.x - picture.key.direction[0] * high, this.a.y - picture.key.direction[1] * high)
      x0 = Math.min(x0, at.x); x1 = Math.max(x1, at.x); y0 = Math.min(y0, at.y); y1 = Math.max(y1, at.y)
    })
    const pad = SHADE.soft * UNIT * (shade.soft ?? 1)
    if (shade.small) for (const at of this.shadeAt) at.set((x0 + x1) / 2 + (at.x - (x0 + x1) / 2) * (1 - shade.small), (y0 + y1) / 2 + (at.y - (y0 + y1) / 2) * (1 - shade.small))
    u.uSoft!.value = pad
    u.uBox!.value.set((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 + pad, (y1 - y0) / 2 + pad)
    u.uFloor!.value = -shade.deep + SHADE.over * UNIT
    u.uDense!.value = clamp01(shade.amount) * SHADE.dense
    this.shade.visible = true
  }

  private sweat(look: EffectsLook, surface: Surface): void {
    const amount = clamp01(look.sweat)
    let n = 0
    if (amount > 0.01) {
      const dx = -this.sin
      const dy = this.cos
      const floor = -HOVER + 0.05
      const p = this.p
      for (let i = 0; i < DROPS; i++) {
        const on = clamp01(amount * (DROPS + 1) - ORDER[i]!)
        if (on <= 0) continue
        const home = HOMES[i]!
        const period = 3.2 + 2.6 * hash01(i, 1, SEED)
        const clock = look.time / period + hash01(i, 2, SEED)
        const cycle = Math.floor(clock)
        const t = clock - cycle
        const big = Math.pow(hash01(i, 5, SEED), 2.4)
        const size = (0.2 + 0.46 * big) * (0.85 + 0.15 * amount) * on * UNIT
        const grow = smooth(t / 0.16)
        const gone = 1 - smooth((t - 0.86) / 0.14)
        let r = size * grow * gone
        let long = 1.12 + 0.3 * big
        let high = 0.62
        if (i < FACE_DROPS) {
          const u = clamp01((t - 0.3) / 0.56)
          const ran = (0.25 + 1.1 * big) * u * u
          this.on(surface, home[0] + dx * ran, home[1] + dy * ran, p)
          long += 0.35 * big * Math.sin(Math.PI * u)
        } else {
          this.on(surface, home[0], home[1], p)
          p.z = floor
          high = 0.5
          long = 1.05
          r *= 0.9
        }
        if (r < 0.02) continue
        this.q.setFromAxisAngle(this.up, 0)
        this.s.set(r, r * long, r * high)
        this.m.compose(p, this.q, this.s)
        this.drops.setMatrixAt(n++, this.m)
      }
    }
    this.drops.count = n
    this.drops.visible = n > 0
    if (n > 0) {
      this.drops.instanceMatrix.needsUpdate = true
      this.drops.computeBoundingSphere()
    }
  }

  private puff(n: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, turn: number, r: number, g: number, b: number, alpha: number, salt: number): number {
    if (alpha < 0.004 || n >= PUFFS) return n
    this.p.set(x, y, z + rz)
    this.q.setFromAxisAngle(this.up, turn)
    this.s.set(rx, ry, rz)
    this.m.compose(this.p, this.q, this.s)
    this.puffs.setMatrixAt(n, this.m)
    this.tint.setXYZW(n, r, g, b, alpha)
    this.seeds.setXYZ(n, hash01(salt, 11, SEED), hash01(salt, 12, SEED), hash01(salt, 13, SEED))
    return n + 1
  }

  // One rising column: its puffs follow one curling path, thin at the foot and wide at the head.
  private plume(n: number, x: number, y: number, z: number, amount: number, time: number, count: number, strands: number, high: number, period: number, thin: number, wide: number, dark: number, pale: number, dense: number, salt: number): number {
    const a0 = hash01(salt, 51, SEED) * 6.28
    const a1 = hash01(salt, 52, SEED) * 6.28
    const lean = (hash01(salt, 53, SEED) - 0.35) * 0.2
    const each = count / strands
    for (let i = 0; i < count; i++) {
      const s = i % strands
      const j = Math.floor(i / strands)
      const path = (h: number): number =>
        (lean + 0.07) * h + (0.05 * h + 0.024 * h * h) * Math.sin(h * (0.55 + 0.06 * s) + a0 + s * 0.8 - time * 1.6) + 0.075 * h * Math.sin(h * 0.23 + a1 + time * 0.55)
      const clock = time / period + (j + 0.41 * s) / each
      const cycle = Math.floor(clock)
      const t = clock - cycle
      const h = high * Math.pow(t, 0.9) * (1 - 0.07 * s)
      const off = path(h)
      const slope = (path(h + 0.2) - off) / 0.2
      const size = (thin + (wide - thin) * Math.pow(t, 1.5)) * (0.8 + 0.4 * hash01(i, cycle, SEED + salt + 1)) * UNIT
      const long = 3.4 - 1.6 * t
      const shade = dark + (pale - dark) * t
      const alpha = amount * dense * smooth(t / (thin < 0.25 ? 0.1 : 0.06)) * Math.pow(1 - t, 0.8) * (1 - 0.3 * t * t)
      n = this.puff(n, x + off * UNIT, y + h * UNIT, z + (0.1 + 3.2 * t + 0.5 * s * t) * UNIT, size, size * long, size * 0.7, -Math.atan(slope), shade, shade * 1.005, shade * 1.02, alpha, salt * 13 + i * 7 + cycle * 3)
    }
    return n
  }

  private cloud(look: EffectsLook, surface: Surface): void {
    let n = 0
    const steam = clamp01(look.steam)
    if (steam > 0.01) {
      // Wisps leave the heated face itself, each from its own place, and curl before they thin.
      WISPS.forEach((w, i) => {
        this.on(surface, w[0], w[1], this.a)
        n = this.plume(n, this.a.x, this.a.y, this.a.z, steam, look.time, STEAM / WISPS.length, 2, w[2], 1.9 + 0.3 * i, 0.14, 2.3, 1.3, 1.18, 0.55, 3 + i * 5)
      })
    }
    const points = Math.min(SMOKE_POINTS, look.smoke.length)
    for (let k = 0; k < points; k++) {
      const s = look.smoke[k]!
      const amount = clamp01(s.amount)
      if (amount <= 0.01) continue
      this.on(surface, s.x, s.y, this.a)
      n = this.plume(n, this.a.x, this.a.y, this.a.z, amount, look.time, SMOKE_EACH, 2, 15, 4.8, 0.2, 1.9, 0.56, 0.84, 0.95, 40 + k * 9)
    }
    if (look.dust >= 0 && look.dust < 1) {
      const d = look.dust
      const ease = 1 - Math.pow(1 - d, 3)
      const runs = clamp01(look.runs ?? 0)
      this.on(surface, CENTRE[0], CENTRE[1], this.a)
      const cx = this.a.x
      const cy = this.a.y
      const under = look.under ?? null
      if (under) {
        this.on(surface, under[0], under[1], this.a)
        const out = Math.atan2(this.a.y - cy, this.a.x - cx)
        for (let i = 0; i < UNDER.puffs; i++) {
          const ang = out + ((i + 0.7 * hash01(i, 41, SEED)) / UNDER.puffs - 0.5) * UNDER.fan
          const reach = (UNDER.from + (UNDER.far[0] + UNDER.far[1] * hash01(i, 42, SEED)) * ease) * UNIT
          const size = (UNDER.size[0] + UNDER.size[1] * ease) * (0.6 + 0.8 * hash01(i, 43, SEED)) * UNIT
          const alpha = UNDER.alpha * smooth(d / 0.1) * Math.pow(1 - d, 2)
          n = this.puff(n, this.a.x + Math.cos(ang) * reach, this.a.y + Math.sin(ang) * reach, -HOVER, size * 1.45, size, size * 0.2, ang, UNDER.grey, UNDER.grey, UNDER.grey, alpha, 400 + i)
        }
      } else {
        for (let i = 0; i < DUST; i++) {
          const ang = ((i + 0.7 * hash01(i, 41, SEED)) / DUST) * Math.PI * 2
          const from = (4.4 + 2.6 * Math.abs(Math.sin(ang)) + 1.6 * hash01(i, 44, SEED)) * UNIT
          const reach = from + (2 + 2.5 * RUNS.even * runs + 5 * (1 - RUNS.even * runs) * hash01(i, 42, SEED)) * UNIT * ease * (1 + RUNS.far * runs)
          const size = (1.7 + 3.0 * ease * (1 - RUNS.small * runs)) * (0.6 + 0.8 * hash01(i, 43, SEED)) * UNIT
          if (runs > 0 && hash01(i, 45, SEED) < RUNS.gaps) continue
          const side = 1 - runs + runs * (RUNS.lee + (1 - RUNS.lee) * (0.5 + 0.5 * Math.cos(ang - RUNS.toward)) * (0.6 + 0.8 * hash01(i, 46, SEED)))
          const alpha = 0.46 * side * (1 - RUNS.thin * runs) * smooth(d / 0.07) * Math.pow(1 - d, 1.5 + RUNS.thins * runs)
          n = this.puff(n, cx + Math.cos(ang) * reach, cy + Math.sin(ang) * reach, -HOVER + 0.4 * UNIT * ease * (1 - runs), size * (1.45 + RUNS.long * runs), size * (1 - RUNS.slim * runs), size * (0.36 - RUNS.low * runs), ang, 0.74 + 0.08 * RUNS.grey * runs, 0.7 + 0.12 * RUNS.grey * runs, 0.64 + 0.18 * RUNS.grey * runs, alpha, 400 + i)
        }
      }
    }
    this.puffs.count = n
    this.puffs.visible = n > 0
    if (n > 0) {
      this.puffs.instanceMatrix.needsUpdate = true
      this.puffs.computeBoundingSphere()
      this.tint.needsUpdate = true
      this.seeds.needsUpdate = true
    }
  }

  dispose(): void {
    this.drops.geometry.dispose()
    this.puffs.geometry.dispose()
    ;(this.drops.material as THREE.Material).dispose()
    ;(this.puffs.material as THREE.Material).dispose()
    if (this.shade) {
      this.shade.geometry.dispose()
      ;(this.shade.material as THREE.Material).dispose()
    }
  }
}

export const makeEffects: (() => EffectsModel) | null = () => new Effects()
