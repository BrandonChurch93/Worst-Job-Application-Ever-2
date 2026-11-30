// The beam as a body of light: one round tube that opens out of the hands, a fat round head while it travels and, where it meets the boss, a splash that folds back round it.
// Frame: the ground's own, as in fx.ts. The tube is drawn three times: its far wall, which carries the light and against which what stands inside is a dark shape, its near wall, a thin skin of streaks, ribbons and licks, and a halo round it. The splash is the tube's own outline thrown wide.
import * as THREE from 'three'
import { HEAD } from '../look1/pose'

// `radius`: half the tube's width in the figure's own px. `root`: over how many radii the tube opens out of the hands, how much wider it flares as the beam leaves and for how many seconds, and its width at the hands as a share of its own. `head`: the head's width in radii. `lead`: how far past the head that is seen the wall closes, in radii, so that the light ends as a soft round front where the head is.
// `splash`: how much wider than the tube the splash stands, how deep it folds back along the beam, both in radii, the seconds it takes to open, how far before the button it stands and how far its lip curls back toward the hands, in radii. `glow`: how far out the halo's shell lies, in radii. `back`: how far behind itself, in radii, the near wall and the halo are taken to lie when they are hidden by what stands in the tube, so that a body in the light is a dark shape and not a pale one. `tongues`: how many tongues of energy leave the body at once, how many of them at the low level, and over how many px from the hands they start.
// `travel`: the head's way to the boss: the share of its time and the share of the way of its start out of the hands, and how it gathers speed after that; the seconds at which it strikes are `LAND`. `speed`: px a second past the boss. `reach`: px to strike at when there is no button.
export const TUBE = { long: 2600, speed: 4200, travel: [0.123, 0.4, 1.7], reach: 400, glow: 1.22, back: 1.7, radius: 62, root: [1.3, 0.06, 0.05, 0.36], head: 1.04, lead: 1.5, splash: [0.045, 0.6, 0.22, 0.75, 0.05], floor: 1.2, rings: 220, round: 64, tongues: [7, 5, 760] } as const

// The seconds after the fire mark at which the head that is seen strikes.
export const LAND = HEAD[HEAD.pace]

const NOISE = /* glsl */ `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
`

const VERTEX = /* glsl */ `
uniform float uTime; uniform float uR; uniform float uHead; uniform float uSwell; uniform float uWall; uniform float uFat; uniform float uFlare; uniform float uBack;
attribute vec2 aT;
varying vec3 vN; varying vec3 vAx; varying vec3 vOr; varying float vRad; varying vec3 vV; varying vec2 vS; varying float vFold; varying float vSide; varying float vLick;
const float TAU = 6.2831853;
// A lick: a tongue of the outline that grows downstream and tears off, each at its own place round the tube.
float lick(float run, float th) {
  float cell = floor(run);
  float s = run - cell;
  float h = fract(sin(cell * 12.9898) * 43758.5453);
  return pow(s, 2.2) * (1.0 - smoothstep(0.72, 1.0, s)) * pow(max(0.0, cos(th - h * TAU)), 3.0);
}
float licks(float d, float th) {
  return 0.4 * lick(d * 0.0052 - uTime * 8.0, th) + 0.28 * lick(d * 0.0083 - uTime * 12.0 + 3.7, th + 2.1) + 0.2 * lick(d * 0.0127 - uTime * 17.0 + 1.3, th + 4.0);
}
// The splash front: how much of it stands at a place along the beam.
float folded(float d) {
  float up = (uWall - d) / (uR * ${TUBE.splash[1].toFixed(2)});
  return uSwell * (up > 0.0 ? exp(-pow(up, 1.5) * 1.3) : exp(-up * up * 6.0));
}
float radius(float d, float th) {
  float grown = smoothstep(uR * 0.6, uR * 2.2, d);
  float w = 0.03 * sin(d * 0.013 - uTime * 26.0 + 1.7 * sin(th * 2.0 + d * 0.004)) + 0.03 * sin(d * 0.031 - uTime * 47.0 + th * 3.0);
  float body = uR * (1.0 + w * grown * (uFat > 1.01 ? 0.25 : 1.0));
  // The splash: where the beam meets the boss the light is thrown outward and folds back, torn at its lip.
  float fold = folded(d);
  float torn = 1.0 + 0.16 * sin(th * 3.0 + uTime * 23.0) + 0.12 * sin(th * 5.0 - uTime * 37.0 + 1.5 * sin(th * 2.0 + uTime * 11.0));
  body += uR * ${TUBE.splash[0].toFixed(2)} * fold * torn * (uFat > 1.01 ? 0.5 : 1.0);
  float cap = uR * ${TUBE.root[0].toFixed(2)};
  float root = mix(${TUBE.root[3].toFixed(2)}, 1.0, smoothstep(0.0, 1.0, d / cap));
  body *= root * (0.92 + 0.08 * smoothstep(0.0, uR * 2.0, d)) * (1.0 + uFlare * exp(-d / (uR * 0.8)));
  float rh = uR * ${TUBE.head.toFixed(2)};
  float hc = uHead - rh;
  float going = 1.0 - smoothstep(${(TUBE.long * 0.9).toFixed(1)}, ${(TUBE.long * 1.05).toFixed(1)}, uHead);
  float fat = d > hc ? sqrt(max(0.0, rh * rh - (d - hc) * (d - hc))) * min(1.0, uHead / rh) : body + (rh - uR) * exp(-(hc - d) / (rh * 1.3)) * root;
  return d > uHead || d < 0.0 ? 0.0 : mix(body, min(fat, max(body, rh)), going);
}
// The lip of the splash curls back toward the hands.
vec3 place(float d, float th) { float r = radius(d, th) * uFat; float f = folded(d); return vec3(d - uR * ${TUBE.splash[4].toFixed(2)} * f * f, r * cos(th), r * sin(th)); }
void main() {
  // The rings: most of them along the body, set closer toward the hands, and the last of them round the head, so that the head is round and not a few flat bands.
  float rh = uR * ${TUBE.head.toFixed(2)};
  float hc = clamp(uHead - rh, 0.0, ${TUBE.long.toFixed(1)});
  float along = aT.x / 0.88;
  float d = min(uHead, aT.x < 0.88 ? along * along * hc : hc + min(uHead, rh) * sin((aT.x - 0.88) / 0.12 * 1.5708));
  float th = aT.y * TAU;
  vec3 p = place(d, th);
  float slope = clamp((radius(d + 2.0, th) - radius(d - 2.0, th)) / 4.0, -30.0, 30.0);
  vS = vec2(d, th);
  vFold = folded(d);
  vSide = 1.0 / sqrt(1.0 + slope * slope);
  vLick = 0.12 * licks(d, th) * smoothstep(uR * 0.6, uR * 2.2, d);
  vec4 w = modelMatrix * vec4(p, 1.0);
  w.z = max(w.z, ${TUBE.floor.toFixed(1)});
  vec4 mv = viewMatrix * w;
  vN = normalize((viewMatrix * modelMatrix * vec4(-slope, cos(th), sin(th), 0.0)).xyz);
  vAx = normalize((viewMatrix * modelMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
  vOr = (viewMatrix * modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vRad = length((viewMatrix * modelMatrix * vec4(0.0, radius(d, th) * uFat, 0.0, 0.0)).xyz);
  vV = -mv.xyz;
  gl_Position = projectionMatrix * mv;
  if (uBack > 0.0) {
    vec4 back = projectionMatrix * viewMatrix * vec4(w.xyz + normalize(w.xyz - cameraPosition) * uBack, 1.0);
    gl_Position.z = back.z / back.w * gl_Position.w;
  }
}`

const FRAGMENT = /* glsl */ `
uniform float uTime; uniform float uOpen; uniform float uNear; uniform float uRich; uniform float uR; uniform float uHead;
varying vec3 vN; varying vec3 vAx; varying vec3 vOr; varying float vRad; varying vec3 vV; varying vec2 vS; varying float vFold; varying float vSide; varying float vLick;
${NOISE}
void main() {
  // How deep in the light the lens looks: how near the line of sight passes to the beam's axis, in the tube's own width there. The body is lit by that alone, so no bulge, nozzle or head carries a rim of its own.
  vec3 across = cross(normalize(vV), normalize(vAx));
  float off = min(1.0, abs(dot(vOr, across)) / max(length(across), 0.0001) / max(vRad, 1.0));
  float ndv = sqrt(1.0 - off * off);
  // Where the wall itself turns away from the lens the light thins out, so the head and the opening at the hands end softly from every side.
  float thin = smoothstep(0.0, 0.5, min(ndv, abs(dot(normalize(vN), normalize(vV)))));
  float d = vS.x;
  float th = vS.y;
  float a1 = cos(th), a2 = sin(th);
  vec3 deep = vec3(0.04, 0.2, 0.95);
  vec3 pale = vec3(0.5, 0.74, 1.5);
  vec3 white = vec3(2.8, 2.85, 2.9);
  vec3 col;
  float alpha;
  // Streaks and ribbons run along the beam and go downstream.
  float streak = pow(vn(vec2(a1 * 3.0 + a2 * 4.0, d * 0.003 - uTime * 16.0)), 3.0) * 1.3 * uRich;
  float dark = smoothstep(0.5, 0.75, vn(vec2(a1 * 4.0 - a2 * 6.0 + 7.0, d * 0.005 - uTime * 21.0))) * uRich;
  float turn = th / 6.2831853;
  float r1 = smoothstep(0.08, 0.0, abs(fract(turn + d * 0.0005 - uTime * 0.9) - 0.5));
  float r2 = smoothstep(0.06, 0.0, abs(fract(-turn + d * 0.0007 - uTime * 1.3 + 0.3) - 0.5));
  float lit = smoothstep(0.3, 0.7, vn(vec2(d * 0.012 - uTime * 29.0, 4.0)));
  float ribbon = max(r1 * r1, r2 * r2 * 0.8) * lit * vSide * uRich;
  float edge = smoothstep(0.58, 0.22, ndv) * vSide;
  if (uNear > 1.5) {
    float g = smoothstep(0.0, 0.67, ndv) * thin;
    col = vec3(0.22, 0.48, 1.5);
    alpha = g * g * (1.0 - smoothstep(0.67, 0.84, ndv)) * 0.5 * smoothstep(uR * 0.35, uR * 1.3, d) * (1.0 - smoothstep(uHead - uR * 2.4, uHead - uR * 1.2, d));
  } else if (uNear > 0.5) {
    col = mix(deep * 1.15, pale, clamp(streak, 0.0, 1.0));
    col = mix(col, vec3(1.5, 1.8, 2.5), ribbon);
    alpha = clamp(edge * 0.1 + vLick * 1.2 * (0.4 + 0.6 * edge) + dark * 0.18 * (1.0 - edge) + streak * 0.22 + ribbon * 0.6 + vFold * 0.2, 0.0, 1.0) * thin;
    col = mix(col, pale * 1.25, vFold * 0.7);
  } else {
    // A cylinder of light: white along the axis for about half the width, pale blue, a deeper blue edge.
    float core = smoothstep(0.78, 0.9, ndv);
    col = mix(mix(vec3(0.2, 0.46, 1.3), pale, smoothstep(0.35, 0.7, ndv)), white, core);
    col = mix(col, deep, edge * 0.85);
    col += vec3(0.5, 0.7, 1.1) * streak * (1.0 - core);
    col = mix(col, vec3(1.4, 1.7, 2.4), ribbon * 0.5);
    col = mix(col, pale * 1.25, vFold * 0.35 * (1.0 - core));
    alpha = thin;
  }
  // The head is a round front of light and not a shell: the light ends softly before the wall closes, sooner at the sides than on the axis.
  alpha *= 1.0 - smoothstep(-0.9 * uR, 0.0, d - (uHead - uR * (2.0 - ndv)));
  // Round the hands the near wall and the halo thin out: the fingers stand dark against the white of the far wall.
  if (uNear > 0.5 && uNear < 1.5) alpha *= 0.12 + 0.88 * smoothstep(uR * 0.35, uR * 1.3, d);
  alpha *= uOpen;
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col, alpha);
}`

// The tongues: bodies of light that start on the tube, lift off it as they go downstream and leave it. Each stands on the tube's outline as the lens sees it, wide and bright at its root, narrowing and fading to a torn tip; the room shows between it and the body.
const TONGUE_VERTEX = /* glsl */ `
uniform float uTime; uniform float uR; uniform float uHead; uniform float uReach;
attribute vec2 aT; attribute float aSeed;
varying vec2 vT; varying float vLife; varying float vSeed;
float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
void main() {
  float run = uTime * (2.2 + 1.6 * h1(aSeed + 0.3)) + h1(aSeed) * 7.0;
  float cell = floor(run);
  float s = run - cell;
  float k = aSeed * 17.0 + cell;
  float far = min(uHead - uR * 1.3, uReach);
  float d0 = uR * 1.2 + pow(h1(k + 2.9), 1.6) * max(0.0, far - uR * 2.1);
  float len = uR * (1.3 + 2.0 * h1(k + 4.1) * h1(k + 4.1));
  float u = aT.x;
  float v = aT.y * 2.0 - 1.0;
  float base = d0 + s * uR * 1.5;
  float d = base + u * len;
  float lift = uR * (0.6 + 0.6 * h1(k + 5.3));
  float c = lift * pow(u, 1.25) * (0.3 + 0.7 * s) + uR * 0.45 * smoothstep(0.55, 1.0, s) - uR * 0.22 * (1.0 - u);
  c += uR * 0.14 * u * sin(u * 5.0 + k * 3.1 + uTime * 11.0);
  float thick = uR * (0.15 + 0.13 * h1(k + 7.7)) * pow(1.0 - u, 0.8);
  vec3 axis = normalize((modelMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
  vec3 on = (modelMatrix * vec4(d, 0.0, 0.0, 1.0)).xyz;
  vec3 seen = cross(axis, cameraPosition - on);
  vec3 e = normalize(seen);
  float side = h1(k + 6.7) < 0.5 ? -1.0 : 1.0;
  vec3 w;
  if (h1(aSeed + 8.9) < 0.35) {
    // On the floor: from the foot of the tube out over the ground, on the side the lens stands on, rising a little.
    vec3 lay = normalize(vec3(-axis.y, axis.x, 0.0));
    if (dot(lay, cameraPosition - on) < 0.0) lay = -lay;
    if (abs(e.z) < 0.5) lay *= side;
    float foot = sqrt(max(0.0, uR * uR - on.z * on.z));
    w = vec3(on.xy, 0.0) + lay * (foot + c * 1.5 + v * thick * 1.6);
    w.z = ${TUBE.floor.toFixed(1)} + 7.0 + c * 0.3;
  } else {
    if (e.z * side < -0.35) side = -side;
    w = on + e * side * (uR * 1.02 + c + v * thick);
    w.z = max(w.z, ${TUBE.floor.toFixed(1)});
  }
  vT = vec2(u, v);
  vSeed = k;
  vLife = step(uR * 1.6, far) * pow(sin(3.14159 * s), 0.5) * step(d, uHead - uR);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`

const TONGUE_FRAGMENT = /* glsl */ `
uniform float uOpen; uniform float uTime;
varying vec2 vT; varying float vLife; varying float vSeed;
${NOISE}
void main() {
  float a = abs(vT.y);
  float u = vT.x;
  float soft = 1.0 - smoothstep(0.2, 1.0, a);
  float fade = pow(1.0 - u, 1.3);
  float torn = mix(1.0, smoothstep(0.38, 0.62, vn(vec2(u * 7.0 - uTime * 5.0 + vSeed * 3.7, vT.y * 1.5 + vSeed))), smoothstep(0.3, 0.9, u));
  float flick = 0.8 + 0.2 * sin(uTime * 43.0 + vSeed * 5.0);
  vec3 col = mix(vec3(0.16, 0.42, 1.35), vec3(1.5, 1.8, 2.5), fade * fade * soft);
  float alpha = vLife * soft * (0.12 + 0.88 * fade) * smoothstep(0.0, 0.1, u) * torn * flick * uOpen;
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col, alpha);
}`

function tongueStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uR: { value: TUBE.radius }, uHead: { value: 0 }, uOpen: { value: 0 }, uReach: { value: TUBE.tongues[2] } },
    vertexShader: TONGUE_VERTEX,
    fragmentShader: TONGUE_FRAGMENT
  })
}

function stuff(wall: 0 | 1 | 2): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, side: wall > 0 ? THREE.FrontSide : THREE.BackSide, blending: wall === 2 ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uTime: { value: 0 }, uR: { value: TUBE.radius }, uHead: { value: 0 }, uSwell: { value: 0 }, uWall: { value: 0 }, uOpen: { value: 0 }, uNear: { value: wall }, uFat: { value: wall === 2 ? TUBE.glow : 1 }, uFlare: { value: 0 }, uRich: { value: 1 }, uBack: { value: 0 } },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT
  })
}

function grid(nu: number, nv: number): THREE.BufferGeometry {
  const at = new Float32Array((nu + 1) * (nv + 1) * 2)
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3)
  const index: number[] = []
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const k = i * (nv + 1) + j
    at[k * 2] = i / nu
    at[k * 2 + 1] = j / nv
    if (i < nu && j < nv) index.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('aT', new THREE.BufferAttribute(at, 2))
  g.setIndex(index)
  return g
}

type Beam = { x: number; y: number; z: number; aim: number; open: number; power: number; age: number; keep?: { x: number; y: number } | null }

// How far along the beam the button the boss holds lies, px; null with no button.
export const beamHit = (b: Beam): number | null => (b.keep ? (b.keep.x - b.x) * Math.cos(b.aim) + (b.keep.y - b.y) * Math.sin(b.aim) : null)

// Where the head's front is, px from the hands: out of the hands at once, then gathering speed to the strike, then on past the boss.
export function headAt(age: number, hit: number | null): number {
  const far = hit ?? TUBE.reach
  const [first, share, gather] = TUBE.travel
  const land = LAND
  const out = land * first
  if (age <= 0) return 0
  if (age < out) return far * share * (1 - (1 - age / out) ** 2)
  if (age < land) return far * (share + (1 - share) * ((age - out) / (land - out)) ** gather)
  return far + (age - land) * TUBE.speed
}

export const headOf = (b: Beam): number => headAt(b.age, beamHit(b))

export interface Tube {
  meshes: THREE.Mesh[]
  // The beam as the acting gives it, the figure's size, and how far along it the boss stands (null: nothing to meet).
  pose(beam: Beam | null, time: number, big: number, hit: number | null): void
  setRich(rich: number): void
  dispose(): void
}

export function makeTube(): Tube {
  const long = grid(TUBE.rings, TUBE.round)
  const far = stuff(0)
  const near = stuff(1)
  const glow = stuff(2)
  const tubeFar = new THREE.Mesh(long, far)
  const tubeNear = new THREE.Mesh(long, near)
  const tubeGlow = new THREE.Mesh(long, glow)
  const band = grid(14, 2)
  const blades = new THREE.InstancedBufferGeometry()
  blades.setAttribute('position', band.getAttribute('position'))
  blades.setAttribute('aT', band.getAttribute('aT'))
  blades.setIndex(band.getIndex())
  blades.setAttribute('aSeed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: TUBE.tongues[0] }, (_, i) => i + 1), 1))
  blades.instanceCount = TUBE.tongues[0]
  const lick = tongueStuff()
  const tongues = new THREE.Mesh(blades, lick)
  const meshes = [tubeFar, tubeNear, tubeGlow, tongues]
  for (const m of meshes) m.matrixAutoUpdate = false
  const X = new THREE.Vector3()
  const Y = new THREE.Vector3()
  const Z = new THREE.Vector3(0, 0, 1)
  const m4 = new THREE.Matrix4()
  let rich = 1
  return {
    meshes,
    pose(beam, time, big, hit): void {
      const on = beam !== null
      tubeFar.visible = on
      tubeNear.visible = on
      tubeGlow.visible = on && rich > 0
      tongues.visible = on
      if (!beam) return
      const c = Math.cos(beam.aim)
      const s = Math.sin(beam.aim)
      const r = TUBE.radius * big * (0.35 + 0.65 * beam.power) * (0.25 + 0.75 * beam.open)
      const z = Math.max(beam.z, r * 0.94)
      X.set(c, -s, 0)
      Y.set(s, c, 0)
      m4.makeBasis(X, Y, Z).setPosition(beam.x - 960, 540 - beam.y, z)
      const open = Math.min(1, beam.open * 3)
      const since = hit === null ? -1 : beam.age - (LAND - 0.03)
      const swell = since <= 0 ? 0 : (1 - (1 - Math.min(1, since / TUBE.splash[2])) ** 3) * (1 + 0.06 * Math.sin(time * 37))
      for (const m of [tubeFar, tubeNear, tubeGlow]) {
        m.matrix.copy(m4)
        const u = (m.material as THREE.ShaderMaterial).uniforms
        u.uTime!.value = time
        u.uR!.value = r
        u.uHead!.value = headAt(beam.age, hit) + r * TUBE.lead
        u.uFlare!.value = TUBE.root[1] * Math.exp(-Math.max(0, beam.age) / TUBE.root[2])
        u.uSwell!.value = swell
        u.uWall!.value = hit === null ? 0 : Math.max(r, hit - r * TUBE.splash[3])
        u.uOpen!.value = open
        u.uRich!.value = rich
        u.uBack!.value = m === tubeFar ? 0 : r * TUBE.back
      }
      tongues.matrix.copy(m4)
      blades.instanceCount = rich > 0 ? TUBE.tongues[0] : TUBE.tongues[1]
      const t = lick.uniforms
      t.uTime!.value = time
      t.uR!.value = r
      t.uHead!.value = headAt(beam.age, hit)
      t.uOpen!.value = open
    },
    setRich(k: number): void { rich = k },
    dispose(): void {
      long.dispose()
      band.dispose()
      blades.dispose()
      for (const m of [far, near, glow, lick]) m.dispose()
    }
  }
}
