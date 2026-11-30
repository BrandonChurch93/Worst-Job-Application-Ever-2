// What the wounds are drawn with: the hole (a body below the floor, seen through its mouth), the flat marks on the floor (soot, cracks, molten edges) and their added light.
import * as THREE from 'three'

// What every wound reads for the picture now drawn: the film frame, what is left of the room's light for things that give no light of their own, and how dark the room is (0 day to 1 storm dusk).
export const now = { frame: { value: 0 }, dim: { value: 1 }, night: { value: 0 } }

// Molten ground by its heat, 0 to 1: a dark crust, dull red, orange, yellow. White is kept for the arrow's beam and the boss's core.
const LAVA = /* glsl */ `
vec3 wLava( float t ) {
  vec3 c = mix( vec3( 0.03, 0.016, 0.012 ), vec3( 0.62, 0.07, 0.012 ), smoothstep( 0.06, 0.3, t ) );
  c = mix( c, vec3( 1.9, 0.56, 0.05 ), smoothstep( 0.28, 0.62, t ) );
  return mix( c, vec3( 2.3, 1.05, 0.16 ), smoothstep( 0.62, 1.0, t ) );
}
float wHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float wNoise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( wHash( i ), wHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( wHash( i + vec2( 0.0, 1.0 ) ), wHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
`

// The hole. Its body lies below the floor; each corner is drawn where the eye's ray through it crosses the floor (the same place in the picture, the floor's own depth),
// so the floor does not hide it and whatever stands in front still does. A pixel whose ray does not pass through the mouth is thrown away: only what the mouth lets be seen is seen.
// aC: the mouth's middle (x, y), its radius or half width, the film frame it is made. aD: for a hole its heading, its stretch, cooling seconds, what stays lit; for the trench the unit across it, cooling seconds, what stays lit.
// aAmp, aPh: a hole's own outline. aS: how deep the corner lies (0 rim to 1 bed) and how the room's light falls on it.
const HOLE_VERTEX = /* glsl */ `
uniform vec3 uEye;
uniform float uLift;
attribute vec4 aC;
attribute vec4 aD;
attribute vec4 aAmp;
attribute vec4 aPh;
attribute vec2 aS;
varying vec2 vX;
varying vec2 vP;
varying vec4 vC;
varying vec4 vD;
varying vec4 vAmp;
varying vec4 vPh;
varying vec2 vS;
void main() {
  float t = ( uEye.z - uLift ) / max( 1e-3, uEye.z - position.z );
  vec3 x = uEye + ( position - uEye ) * t;
  vX = x.xy;
  vP = position.xy;
  vC = aC; vD = aD; vAmp = aAmp; vPh = aPh; vS = aS;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( x, 1.0 );
}
`
const HOLE_FRAGMENT = /* glsl */ `
uniform float uFrame;
uniform float uDim;
uniform float uNight;
varying vec2 vX;
varying vec2 vP;
varying vec4 vC;
varying vec4 vD;
varying vec4 vAmp;
varying vec4 vPh;
varying vec2 vS;
${LAVA}
void main() {
  float age = ( uFrame - vC.w ) / 60.0;
  if ( age < 0.0 ) discard;
  vec2 d = vX - vC.xy;
#ifdef TRENCH
  if ( abs( dot( d, normalize( vD.xy ) ) ) > vC.z ) discard;
  float bed = smoothstep( 0.42, 0.95, vS.x );
  float crust = wNoise( vP * 0.085 + vec2( uFrame * 0.003, 0.0 ) );
#else
  float c = cos( vD.x ), s = sin( vD.x );
  vec2 q = vec2( ( d.x * c + d.y * s ) / vD.y, d.y * c - d.x * s );
  float th = atan( q.y, q.x );
  float edge = vC.z * ( 1.0 + vAmp.x * cos( th - vPh.x ) + vAmp.y * cos( 2.0 * th - vPh.y ) + vAmp.z * cos( 3.0 * th - vPh.z ) + vAmp.w * cos( 5.0 * th - vPh.w ) );
  if ( length( q ) > edge * min( 1.0, 0.4 + age * 10.0 ) ) discard;
  float bed = smoothstep( 0.8, 0.97, vS.x );
  float crust = wNoise( vP * 0.16 + vec2( uFrame * 0.004, vC.w ) );
#endif
  float cooled = exp( -age / vD.z );
  float heat = vD.w + ( 1.0 - vD.w ) * cooled;
  // The wall: a thin pale lip where the page's ceramic broke, then the dark under it, lit by the room and, low down, by its own bed.
  float grain = 0.75 + 0.5 * wNoise( vP * 0.7 );
  vec3 wall = mix( vec3( 0.5, 0.49, 0.47 ), vec3( 0.03, 0.026, 0.025 ), smoothstep( 0.0, 0.2, vS.x ) ) * vS.y * grain * uDim;
  wall += wLava( 0.3 + 0.3 * heat ) * ( 0.25 + 0.5 * heat ) * smoothstep( 0.3, 0.95, vS.x ) * ( 0.45 + 0.55 * uNight );
  // The bed: a dark crust with veins that stay lit, and a hot core that cools away.
  float vein = 1.0 - smoothstep( 0.0, 0.13, abs( crust - 0.5 ) );
  float core = smoothstep( 0.86, 1.0, vS.x );
  float t = heat * ( 0.16 + 0.95 * vein ) + cooled * ( 0.35 + 0.65 * core );
  vec3 col = mix( wall, wLava( min( 1.0, t ) ) * ( 1.0 + 0.5 * uNight ), bed );
  gl_FragColor = vec4( col, 1.0 );
}
`

export function holeStuff(trench: boolean): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({
    uniforms: { uEye: { value: new THREE.Vector3(0, 0, 3000) }, uLift: { value: 1 }, uFrame: now.frame, uDim: now.dim, uNight: now.night },
    vertexShader: HOLE_VERTEX, fragmentShader: HOLE_FRAGMENT, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12
  })
  if (trench) m.defines = { TRENCH: 1 }
  return m
}

// A hole's mesh reads where the eye is in its own frame before each drawing of it: every lens, every sample, every slab's tilt.
const inv = new THREE.Matrix4(), eye = new THREE.Vector3()
export function holeMesh(g: THREE.BufferGeometry, m: THREE.ShaderMaterial): THREE.Mesh {
  const mesh = new THREE.Mesh(g, m)
  mesh.frustumCulled = false
  mesh.onBeforeRender = (_r, _s, camera): void => {
    eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inv.copy(mesh.matrixWorld).invert())
    ;(m.uniforms.uEye!.value as THREE.Vector3).copy(eye)
    m.uniformsNeedUpdate = true
  }
  return mesh
}

// A flat mark on the floor. aCol: its colour without heat and how thick it lies. aLife: the film frame it is made, cooling seconds, how much of it glows (0 to 1), what stays lit for good.
const MARK_VERTEX = /* glsl */ `
attribute vec4 aCol;
attribute vec4 aLife;
varying vec4 vCol;
varying vec4 vLife;
void main() {
  vCol = aCol; vLife = aLife;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`
const MARK_FRAGMENT = /* glsl */ `
uniform float uFrame;
uniform float uDim;
uniform float uNight;
varying vec4 vCol;
varying vec4 vLife;
${LAVA}
void main() {
  float age = ( uFrame - vLife.x ) / 60.0;
  if ( age < 0.0 ) discard;
  float heat = vLife.w + ( 1.0 - vLife.w ) * exp( -age / vLife.y );
#ifdef GLOW
  // Added light: next to nothing by day, where the pale floor would hide it, the wound's own light in the dark room.
  gl_FragColor = vec4( wLava( 0.3 + 0.5 * heat ) * heat * vCol.a * vLife.z * ( 0.1 + 0.9 * uNight ), 1.0 );
#else
  vec3 c = mix( vCol.rgb * uDim, wLava( heat ) * ( 1.0 + 0.5 * uNight ), vLife.z * smoothstep( 0.05, 0.3, heat ) );
  gl_FragColor = vec4( c, vCol.a * min( 1.0, 0.3 + age * 14.0 ) );
#endif
}
`
export function markStuff(glow: boolean): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({
    uniforms: { uFrame: now.frame, uDim: now.dim, uNight: now.night }, vertexShader: MARK_VERTEX, fragmentShader: MARK_FRAGMENT,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
    blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending
  })
  if (glow) m.defines = { GLOW: 1 }
  return m
}

// A lifted piece of floor: lit by the room's one soft light on its faces and by the hole it stands at on the faces that look into it. aLife as for a mark. Its own colour comes with each piece.
const PIECE_VERTEX = /* glsl */ `
attribute vec4 aLife;
varying vec3 vN;
varying vec3 vAt;
varying vec3 vTint;
varying vec4 vLife;
void main() {
  vN = normalize( mat3( instanceMatrix ) * normal );
  vAt = position;
  vLife = aLife;
#ifdef USE_INSTANCING_COLOR
  vTint = instanceColor;
#else
  vTint = vec3( 1.0 );
#endif
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
}
`
const PIECE_FRAGMENT = /* glsl */ `
uniform float uFrame;
uniform float uDim;
uniform float uNight;
uniform vec3 uKey;
varying vec3 vN;
varying vec3 vAt;
varying vec3 vTint;
varying vec4 vLife;
${LAVA}
void main() {
  float age = ( uFrame - vLife.x ) / 60.0;
  float heat = vLife.w + ( 1.0 - vLife.w ) * exp( -max( 0.0, age ) / vLife.y );
  vec3 n = normalize( vN );
  float top = step( 0.5, n.z );
  // The broken faces are the page's pale ceramic; the top keeps the floor's glaze, charred toward the hole.
  float grain = 0.82 + 0.36 * wNoise( vAt.xy * 9.0 + vAt.z * 5.0 );
  float char = smoothstep( 0.1, -0.5, vAt.x );
  vec3 base = vTint * mix( 1.0, mix( 1.0, 0.42, char ), top ) * grain;
  vec3 col = base * ( 0.3 + 0.85 * max( 0.0, dot( n, uKey ) ) ) * uDim;
  // The hole's light: on the end that hangs over it and on the underside; a thin hot line on the top's broken edge.
  float inward = mix( max( 0.0, -n.z ) + 0.8 * smoothstep( -0.2, -0.5, vAt.x ) * ( 1.0 - top ), smoothstep( -0.38, -0.5, vAt.x ) * 0.8, top );
  col += wLava( 0.3 + 0.45 * heat ) * heat * inward * vLife.z * ( 0.3 + 0.7 * uNight );
  gl_FragColor = vec4( col, 1.0 );
}
`
export function pieceStuff(key: THREE.Vector3): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({ uniforms: { uFrame: now.frame, uDim: now.dim, uNight: now.night, uKey: { value: key } }, vertexShader: PIECE_VERTEX, fragmentShader: PIECE_FRAGMENT, side: THREE.DoubleSide })
}

// A piece of floor as it breaks off: a slab with five uneven corners, one unit long (x, the low hinge at +0.5, the broken end at -0.5), wide and thick.
export function pieceGeometry(): THREE.BufferGeometry {
  const rim: [number, number][] = [[0.5, -0.5], [0.5, 0.5], [-0.22, 0.4], [-0.5, 0.04], [-0.3, -0.42]]
  const at: number[] = [], nor: number[] = []
  const tri = (a: number[], b: number[], c: number[], n: number[]): void => { at.push(...a, ...b, ...c); nor.push(...n, ...n, ...n) }
  for (let i = 1; i + 1 < rim.length; i++) {
    tri([...rim[0]!, 0.5], [...rim[i]!, 0.5], [...rim[i + 1]!, 0.5], [0, 0, 1])
    tri([...rim[0]!, -0.5], [...rim[i + 1]!, -0.5], [...rim[i]!, -0.5], [0, 0, -1])
  }
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i]!, b = rim[(i + 1) % rim.length]!
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    const n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]
    tri([...a, -0.5], [...b, -0.5], [...b, 0.5], n)
    tri([...a, -0.5], [...b, 0.5], [...a, 0.5], n)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  return g
}

// A growing list of corners for one mesh, each with its own numbers.
export class Corners {
  private at: number[] = []
  private more = new Map<string, { size: number; v: number[] }>()
  private ix: number[] = []
  count = 0
  add(x: number, y: number, z: number, more: Record<string, readonly number[]>): number {
    this.at.push(x, y, z)
    for (const k of Object.keys(more)) {
      let a = this.more.get(k)
      if (!a) this.more.set(k, (a = { size: more[k]!.length, v: [] }))
      a.v.push(...more[k]!)
    }
    return this.count++
  }
  tri(a: number, b: number, c: number): void { this.ix.push(a, b, c) }
  quad(a: number, b: number, c: number, d: number): void { this.ix.push(a, b, c, c, b, d) }
  place(i: number): [number, number, number] { return [this.at[i * 3]!, this.at[i * 3 + 1]!, this.at[i * 3 + 2]!] }
  set(name: string, i: number, at: number, v: number): void { this.more.get(name)!.v[i * this.more.get(name)!.size + at] = v }
  get empty(): boolean { return this.ix.length === 0 }
  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.at, 3))
    this.more.forEach((a, k) => g.setAttribute(k, new THREE.Float32BufferAttribute(a.v, a.size)))
    g.setIndex(this.ix)
    return g
  }
}
