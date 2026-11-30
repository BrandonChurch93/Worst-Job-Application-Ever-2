// The beam as a body of light: a round tube from the hands, a ball at them, a fat round head while it travels and a dome where it meets the boss.
// Frame: the ground's own, as in fx.ts. Each shape is drawn twice: its far wall, which carries the light and against which what stands inside is a dark shape, and its near wall, a thin skin of rim, flakes and ribbons.
import * as THREE from 'three'

// `radius`: half the tube's width in the figure's own px. `ball`: where the ball's middle lies before the hands and how wide it is, in radii. `head`: the head's width in radii. `dome`: the dome's, and the seconds it takes to swell. `glow`: how far out the halo's shell lies, in radii of the shape it wraps.
// `travel`: the head's way to the boss: the seconds and the share of the way of its start out of the hands, the seconds at which it strikes, and how it gathers speed in between. `speed`: px a second past the boss. `reach`: px to strike at when there is no button.
export const TUBE = { long: 2600, speed: 4200, travel: [0.1, 0.4, 0.75, 1.5], reach: 400, glow: 1.4, radius: 62, ball: [1.15, 1.25], head: 1.55, dome: [1.6, 0.22], floor: 1.2, rings: 200, round: 40 } as const

const NOISE = /* glsl */ `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
`

const VERTEX = /* glsl */ `
uniform float uTime; uniform float uR; uniform float uHead; uniform float uSwell; uniform float uFat;
attribute vec2 aT;
varying vec3 vN; varying vec3 vV; varying vec2 vS; varying float vOn;
const float TAU = 6.2831853;
#ifdef DOME
float radius(float lat, float th) {
  float w = 0.04 * sin(lat * 5.0 - uTime * 31.0 + 1.9 * sin(th * 2.0 + uTime * 5.0)) + 0.022 * sin(lat * 8.0 - uTime * 53.0 + th * 3.0);
  float tongue = pow(max(0.0, sin(lat * 3.0 - uTime * 17.0 + th * 2.0 + sin(th * 3.0))), 3.0) * 0.14;
  return uR * ${TUBE.dome[0].toFixed(2)} * uSwell * (1.0 + w + tongue);
}
vec3 place(float lat, float th) { float r = radius(lat, th) * uFat; return vec3(-cos(lat), sin(lat) * cos(th), sin(lat) * sin(th)) * r; }
void main() {
  float lat = aT.x * 3.14159265;
  float th = aT.y * TAU;
  vec3 p = place(lat, th);
  vec3 n = normalize(p);
  vS = vec2(lat * uR * 2.4, th);
  vOn = step(0.004, uSwell);
#else
float radius(float d, float th) {
  float body = uR;
  float w = 0.085 * sin(d * 0.013 - uTime * 26.0 + 1.7 * sin(th * 2.0 + d * 0.004)) + 0.055 * sin(d * 0.031 - uTime * 47.0 + th * 3.0) + 0.045 * sin(d * 0.0071 - uTime * 13.0 + th);
  float tongue = pow(max(0.0, sin(d * 0.009 - uTime * 19.0 + th * 2.0 + sin(th * 5.0))), 6.0) * 0.22;
  float grown = smoothstep(uR * 1.2, uR * 3.2, d);
  body *= 1.0 + (w + tongue) * grown;
  float head = uHead;
  float rh = uR * ${TUBE.head.toFixed(2)};
  float hc = head - rh;
  float going = 1.0 - smoothstep(${(TUBE.long * 0.9).toFixed(1)}, ${(TUBE.long * 1.05).toFixed(1)}, head);
  float fat = d > hc ? sqrt(max(0.0, rh * rh - (d - hc) * (d - hc))) : body + (rh - uR) * exp(-(hc - d) / (rh * 1.3));
  float r = d > head ? 0.0 : mix(body, fat, going);
  float bc = uR * ${TUBE.ball[0].toFixed(2)};
  float br = uR * ${TUBE.ball[1].toFixed(2)};
  float ball = sqrt(max(0.0, br * br - (d - bc) * (d - bc)));
  return max(d < 0.0 ? 0.0 : r, ball);
}
vec3 place(float d, float th) { float r = radius(d, th) * uFat; return vec3(d, r * cos(th), r * sin(th)); }
void main() {
  float back = uR * ${(TUBE.ball[1] - TUBE.ball[0]).toFixed(2)};
  float d = aT.x * (${TUBE.long.toFixed(1)} + back) - back;
  float th = aT.y * TAU;
  vec3 p = place(d, th);
  float slope = (radius(d + 2.0, th) - radius(d - 2.0, th)) / 4.0;
  vec3 n = normalize(vec3(-clamp(slope, -30.0, 30.0), cos(th), sin(th)));
  vS = vec2(d, th);
  vOn = max(step(d, uHead + 2.0), step(d, uR * ${(TUBE.ball[0] + TUBE.ball[1]).toFixed(2)}));
#endif
  vec4 w = modelMatrix * vec4(p, 1.0);
  w.z = max(w.z, ${TUBE.floor.toFixed(1)});
  vec4 mv = viewMatrix * w;
  vN = normalize((viewMatrix * modelMatrix * vec4(n, 0.0)).xyz);
  vV = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`

const FRAGMENT = /* glsl */ `
uniform float uTime; uniform float uOpen; uniform float uNear; uniform float uRich; uniform float uHot;
varying vec3 vN; varying vec3 vV; varying vec2 vS; varying float vOn;
${NOISE}
void main() {
  if (vOn < 0.5) discard;
  float ndv = abs(dot(normalize(vN), normalize(vV)));
  float d = vS.x;
  float th = vS.y;
  float a1 = cos(th), a2 = sin(th);
  // Flakes of darker blue ride the skin downstream, and thin bright streaks run with them.
  float f = vn(vec2(d * 0.011 - uTime * 17.0, a1 * 2.3 + a2 * 1.1)) * 0.6 + vn(vec2(d * 0.027 - uTime * 31.0, a2 * 4.7 - a1 * 2.0 + 3.0)) * 0.4;
  float flakes = smoothstep(0.56, 0.72, f) * uRich;
  float streak = pow(vn(vec2(a1 * 9.0 + a2 * 13.0, d * 0.004 - uTime * 11.0)), 7.0) * 2.4 * uRich;
  // Two ribbons wind round it.
  float turn = th / 6.2831853;
  float r1 = smoothstep(0.045, 0.0, abs(fract(turn + d * 0.0017 - uTime * 2.6) - 0.5));
  float r2 = smoothstep(0.03, 0.0, abs(fract(-turn + d * 0.0023 - uTime * 3.4 + 0.3) - 0.5));
  float lit = smoothstep(0.35, 0.7, vn(vec2(d * 0.02 - uTime * 23.0, 4.0)));
  float ribbon = max(r1, r2 * 0.8) * lit * uRich;
  float rim = smoothstep(0.55, 0.2, ndv);
  float edge = smoothstep(0.0, 0.07, ndv);
  vec3 deep = vec3(0.04, 0.2, 0.95);
  vec3 pale = vec3(0.5, 0.74, 1.5);
  vec3 col;
  float alpha;
  if (uNear > 1.5) {
    float g = smoothstep(0.0, 0.67, ndv);
    col = vec3(0.22, 0.48, 1.5);
    alpha = g * g * (1.0 - smoothstep(0.67, 0.84, ndv)) * 0.75;
  } else if (uNear > 0.5) {
    col = mix(deep * 1.15, pale, clamp(streak, 0.0, 1.0) * (1.0 - flakes));
    col = mix(col, vec3(1.5, 1.8, 2.5), ribbon);
    alpha = clamp(rim * 0.85 + flakes * (0.3 + 0.35 * rim) + streak * 0.35 + ribbon * 0.9, 0.0, 1.0);
#ifdef DOME
    alpha *= 0.5;
#endif
  } else {
    float core = smoothstep(0.55, 0.92, ndv);
    col = mix(mix(vec3(0.2, 0.46, 1.3), pale, smoothstep(0.3, 0.6, ndv)), mix(vec3(1.0, 1.22, 1.7), vec3(2.8, 2.85, 2.9), uHot), core);
    col = mix(col, deep * 1.3, flakes * (1.0 - core) * 0.7);
#ifdef DOME
    col = mix(col, deep, rim * 0.45);
    alpha = smoothstep(0.03, 0.5, ndv);
#else
    col = mix(col, deep, rim * 0.9);
    alpha = 1.0;
#endif
    col = mix(col, vec3(1.4, 1.7, 2.4), ribbon * 0.5);
  }
  alpha *= edge * uOpen;
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col, alpha);
}`

function stuff(dome: boolean, wall: 0 | 1 | 2): THREE.ShaderMaterial {
  const near = wall > 0
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, side: near ? THREE.FrontSide : THREE.BackSide, blending: wall === 2 ? THREE.AdditiveBlending : THREE.NormalBlending,
    defines: dome ? { DOME: 1 } : {},
    uniforms: { uTime: { value: 0 }, uR: { value: TUBE.radius }, uHead: { value: 0 }, uSwell: { value: 0 }, uOpen: { value: 0 }, uNear: { value: wall }, uFat: { value: wall === 2 ? TUBE.glow : 1 }, uRich: { value: 1 }, uHot: { value: dome ? 0.35 : 1 } },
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
  const [out, share, land, gather] = TUBE.travel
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
  const round = grid(40, 48)
  const far = stuff(false, 0)
  const near = stuff(false, 1)
  const glow = stuff(false, 2)
  const domeFar = stuff(true, 0)
  const domeNear = stuff(true, 1)
  const domeGlow = stuff(true, 2)
  const tubeGlow = new THREE.Mesh(long, glow)
  const capGlow = new THREE.Mesh(round, domeGlow)
  const tubeFar = new THREE.Mesh(long, far)
  const tubeNear = new THREE.Mesh(long, near)
  const capFar = new THREE.Mesh(round, domeFar)
  const capNear = new THREE.Mesh(round, domeNear)
  const meshes = [tubeFar, capFar, tubeNear, capNear, tubeGlow, capGlow]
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
      if (!beam) {
        capFar.visible = false
        capNear.visible = false
        capGlow.visible = false
        return
      }
      const c = Math.cos(beam.aim)
      const s = Math.sin(beam.aim)
      const r = TUBE.radius * big * (0.35 + 0.65 * beam.power) * (0.25 + 0.75 * beam.open)
      const z = Math.max(beam.z, r * 0.94)
      X.set(c, -s, 0)
      Y.set(s, c, 0)
      m4.makeBasis(X, Y, Z).setPosition(beam.x - 960, 540 - beam.y, z)
      for (const m of [tubeFar, tubeNear, tubeGlow]) {
        m.matrix.copy(m4)
        const u = (m.material as THREE.ShaderMaterial).uniforms
        u.uTime!.value = time
        u.uR!.value = r
        u.uHead!.value = headAt(beam.age, hit)
        u.uOpen!.value = Math.min(1, beam.open * 3)
        u.uRich!.value = rich
      }
      const since = hit === null ? -1 : beam.age - (TUBE.travel[2] - 0.05)
      const swell = since <= 0 ? 0 : 1 - (1 - Math.min(1, since / TUBE.dome[1])) ** 3
      capFar.visible = swell > 0
      capNear.visible = swell > 0
      capGlow.visible = swell > 0 && rich > 0
      if (swell > 0 && hit !== null) {
        m4.setPosition(beam.x - 960 + c * hit, 540 - beam.y + s * hit, z)
        for (const m of [capFar, capNear, capGlow]) {
          m.matrix.copy(m4)
          const u = (m.material as THREE.ShaderMaterial).uniforms
          u.uTime!.value = time
          u.uR!.value = r
          u.uSwell!.value = swell * (1 + 0.05 * Math.sin(time * 37))
          u.uOpen!.value = Math.min(1, beam.open * 3)
          u.uRich!.value = rich
        }
      }
    },
    setRich(k: number): void { rich = k },
    dispose(): void {
      long.dispose()
      round.dispose()
      for (const m of [far, near, glow, domeFar, domeNear, domeGlow]) m.dispose()
    }
  }
}
