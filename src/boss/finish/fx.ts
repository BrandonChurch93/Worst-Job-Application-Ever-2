// What burns round the standing arrow: the gold flame and its ring on the ground, the ball, the beam, the skid marks, the smoke and the dust.
// Frame of `object`: the ground's own. x = page x - 960, y = 540 - page y, z = 0 on the page surface, in page px.
// All of it is drawn from an `Fx` of the acting and the view time: nothing here keeps a clock or draws a random number.
import { filmFrameNow } from '../film/cues'
import * as THREE from 'three'
import { hash01 } from '../../core/random'
import type { Emitter } from '../../real/types'
import { STAND, tilt, type StandPose } from '../../cursor/stand/rig'
import type { Fx } from './acting'
import { CAMERA } from '../tune'
import { look, room } from '../../post/look'
import { beamHit, headOf, LAND, makeTube, TONGUE } from './tube'

export type Level = 'low' | 'medium' | 'high' | null

export interface FinishFx {
  object: THREE.Object3D
  pose(fx: Fx, figure: StandPose, time: number, light?: (e: Emitter) => void): void
  setLevel(level: Level): void
  counts(): { draws: number }
  dispose(): void
}

const GOLD: [number, number, number] = [1, 0.66, 0.2]
const COLD: [number, number, number] = [0.72, 0.86, 1]
// The pressure ring on the ground at the hands when the beam leaves them: how long it runs, how wide it gets in the figure's own px, how high it lies. `hit`: how many times wider the second ring is, where the head strikes.
const PRESSURE = { seconds: 0.5, size: 560, z: 0.9, hit: 1.5 } as const
const SEED = 4107

// How many pieces each level draws: flame tongues round the figure, flames of the ring, puffs.
const PIECES = { low: { tongues: 7, ring: 10, puffs: 14 }, medium: { tongues: 11, ring: 16, puffs: 24 }, high: { tongues: 14, ring: 22, puffs: 36 }, film: { tongues: 16, ring: 26, puffs: 44 } } as const
const MOST = PIECES.film
const BACK = 9

// The licks of the power-up. `rise`: how much of the figure's own rise their plane has. `tall`: for each of the nine, its foot beside the feet and in front of them (behind when negative), its height, its lean in radians (positive to the left) and its curl. `shoe`: how near a shoe, in px, no low flame may stand.
const LICK = {
  rise: 0.5,
  wide: 66,
  shoe: 15,
  tall: [
    [-86, -3, 30, 0.3, 0.55], [-67, -9, 62, 0.22, 0.62], [-49, -5, 40, 0.04, -0.55],
    [51, -5, 44, -0.06, 0.58], [69, -9, 64, -0.24, -0.6], [88, -3, 32, -0.3, -0.55],
    [-22, -15, 59, 0.12, 0.6], [6, -17, 46, -0.04, -0.62], [30, -15, 36, -0.14, 0.55]
  ]
} as const

// The power-up's glow card, in px before the size: how wide and how deep it is, how far behind the feet its middle lies, and how far behind the feet the middle of the glow round the figure lies as the film sees it.
const GLOW = { w: 440, h: 380, up: 70, mid: 42 } as const

const NOISE = /* glsl */ `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p) { return 0.6 * vn(p) + 0.3 * vn(p * 2.1 + 3.7) + 0.1 * vn(p * 4.3 + 9.1); }
`

// Laid over the picture, not added to it: the page is nearly white, and light added to white is only white.
const add = { transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide } as const

function flameStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...add,
    uniforms: { uTime: { value: 0 }, uFull: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute vec4 aFlame;
      varying vec2 vUv;
      varying vec4 vFlame;
      void main() { vUv = uv; vFlame = aFlame; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uFull;
      varying vec2 vUv;
      varying vec4 vFlame;
      ${NOISE}
      void main() {
        float seed = vFlame.x;
        float k = vFlame.y;
        float y = vUv.y;
        float m = vn(vec2(seed * 31.0, uTime * 2.3 + seed * 7.0));
        float tall = 0.6 + 0.4 * m;
        float t = clamp(y / tall, 0.0, 1.0);
        // A tongue: it leans one way, then the other, and comes to a point.
        float bent = min(1.0, abs(vFlame.z) * 3.0);
        float sway = sin(t * (4.2 + 1.6 * bent) + seed * 40.0 - uTime * 5.0) * (0.26 + 0.06 * bent) * t + (fbm(vec2(seed * 9.0, y * 3.0 - uTime * 2.6)) - 0.5) * (0.7 - 0.2 * bent) * t;
        // vFlame.z: how far the tip curls over to one side, in half widths of the card.
        float x = (vUv.x - 0.5) * 2.0 - sway - vFlame.z * t * t;
        // A flame that curls is drawn a little narrower on its card, so that its tip has room to lean over.
        float w = (0.1 + 0.52 * sin(3.14159 * pow(1.0 - t, 0.6))) * pow(1.0 - t, 0.4) * (1.0 - 0.3 * bent);
        float ax = abs(x);
        float body = smoothstep(w, w * 0.72, ax) * smoothstep(0.0, 0.05, y) * step(y, tall);
        float inner = smoothstep(w * 0.58, w * 0.1, ax) * (1.0 - t * 0.75);
        vec3 col = mix(vec3(1.35, 0.5, 0.02), vec3(2.3, 1.75, 0.75), clamp(inner, 0.0, 1.0));
        float a = body * k * (0.72 + 0.28 * inner) * (1.0 - 0.35 * t);
        if (vFlame.w > 1.5) {
          // A lick, as on the pose sheet: narrow at the foot, widest at a third of its height, drawn out into a tip that curls over to one side. Its body is see-through, its edge and its core carry it.
          float lt = clamp(y, 0.0, 1.0);
          float wave = sin(lt * 6.4 + seed * 40.0 - uTime * 4.2) * 0.2 * lt * (1.0 - 0.5 * lt) + (fbm(vec2(seed * 9.0, y * 2.4 - uTime * 2.2)) - 0.5) * 0.3 * lt;
          float lx = (vUv.x - 0.5) * 2.0 - wave - vFlame.z * (0.1 * lt + 1.35 * pow(lt, 3.6));
          float lw = 0.018 * (1.0 - lt) + 0.17 * pow(lt, 0.6) * pow(1.0 - lt, 1.2) / 0.318;
          float la = abs(lx);
          float lbody = smoothstep(lw, lw * 0.8, la) * step(0.004, lw);
          float edge = lbody * smoothstep(lw * 0.3, lw * 0.78, la);
          float core = smoothstep(lw * 0.3, 0.0, la) * (1.0 - 0.6 * lt);
          // Gold: deep orange gold at the edge, white hot in the core, a lighter gold between that one sees through.
          col = mix(vec3(1.5, 0.75, 0.02), vec3(1.5, 0.45, 0.0), clamp(edge, 0.0, 1.0));
          col = mix(col, vec3(2.2, 2.0, 1.5), clamp(core, 0.0, 1.0));
          a = lbody * k * min(1.0, 0.5 + 0.45 * edge + 0.5 * core + uFull) * smoothstep(0.0, 0.1, lt) * (1.0 - 0.22 * lt * lt);
        }
        if (a < 0.003) discard;
        gl_FragColor = vec4(col, min(1.0, a));
      }`
  })
}

function glowStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...add,
    uniforms: { uTime: { value: 0 }, uGround: { value: 1 }, uK: { value: 0 }, uBurst: { value: 0 }, uRing: { value: 1 }, uCrackle: { value: 0 }, uDark: { value: 0 }, uCold: { value: 0 }, uWide: { value: new THREE.Vector4(1, 1, 0, 0) } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uGround; uniform float uK; uniform float uBurst; uniform float uRing; uniform float uCrackle; uniform float uDark; uniform float uCold; uniform vec4 uWide;
      varying vec2 vUv;
      ${NOISE}
      void main() {
        vec2 whole = (vUv - 0.5) * 2.0;
        // In the power-up the card is larger than the ring's own: uWide carries the ring's card back onto it.
        vec2 p = vec2(whole.x * uWide.x, whole.y * uWide.y + uWide.z);
        float r = length(p);
        float ang = atan(p.y, p.x);
        float lick = fbm(vec2(cos(ang), sin(ang)) * 3.0 + uTime * vec2(0.4, -0.9));
        float edge = 0.4 + 0.07 * (lick - 0.5) + 0.42 * uBurst;
        float ring = exp(-pow((r - edge) / (0.035 + 0.05 * uBurst), 2.0)) * (0.6 + 0.8 * lick) * uRing;
        float pool = (exp(-r * r * 5.5) * 0.5 + exp(-r * r * 2.2) * 0.12) * uGround;
        float jump = floor(uTime * 15.0);
        float field = fbm(p * 3.4 + jump * 7.31);
        // The crackle keeps off the figure: it jumps round it, thin.
        float arcs = smoothstep(0.022, 0.0, abs(field - 0.5)) * 1.0 * smoothstep(0.4, 0.62, r) * smoothstep(0.98, 0.7, r) * (0.55 + 0.45 * h21(vec2(jump, 3.0))) * uCrackle * (1.0 - 0.67 * uCold);
        // While it charges and fires the ground behind the figure is darker, not brighter: a white face does not read on gold light laid over a white page.
        float shade = exp(-r * r * 3.6) * uDark;
        float bright = min(0.85, ((ring * (1.0 - uBurst) + pool * (1.0 - uDark)) * uK + arcs) * smoothstep(1.0, 0.75, r));
        float a = max(bright, shade * 0.6);
        // The power-up lights the air: a soft warm glow round the whole figure and a brighter pool on the ground inside the ring. Both are brighter than white and thin, so they add light; neither has an edge.
        vec2 h = vec2(whole.x, whole.y + uWide.w) * vec2(1.25, 1.1);
        float soft = smoothstep(1.0, 0.6, abs(whole.x)) * smoothstep(1.0, 0.6, abs(whole.y));
        float halo = exp(-dot(h, h) * 3.4) * 0.18 * min(1.0, uK) * uRing * (1.0 - 0.5 * uBurst) * soft * uGround;
        float hot = exp(-r * r * 7.0) * 0.42 * min(1.0, uK) * uRing * (1.0 - uBurst) * uGround;
        if (max(a, max(halo, hot)) < 0.002) discard;
        vec3 col = mix(mix(vec3(1.5, 0.72, 0.1), vec3(1.9, 1.3, 0.4), clamp(ring, 0.0, 1.0)), vec3(2.4, 1.25, 0.1), clamp(arcs * 1.6, 0.0, 1.0));
        col = mix(col, vec3(0.8, 1.25, 2.2), uCold);
        col = mix(mix(vec3(0.3, 0.17, 0.06), vec3(0.08, 0.1, 0.14), uCold), col, clamp(bright / max(a, 1e-4), 0.0, 1.0));
        float lit = 1.0 - (1.0 - halo) * (1.0 - hot);
        vec3 light = (vec3(2.0, 1.6, 0.9) * halo + vec3(2.4, 2.0, 1.1) * hot) / max(halo + hot, 1e-4);
        float all = 1.0 - (1.0 - a) * (1.0 - lit);
        col = (col * a + light * lit * (1.0 - a)) / max(all, 1e-4);
        gl_FragColor = vec4(col, all);
      }`
  })
}

function duskStuff(): THREE.ShaderMaterial {
  const d = CAMERA.dusk
  return new THREE.ShaderMaterial({
    depthWrite: false, toneMapped: false, fog: false, side: THREE.BackSide,
    uniforms: { uK: { value: 0 }, uClear: { value: new THREE.Vector3(...look.background) }, uTop: { value: new THREE.Vector3(...d.top) }, uLow: { value: new THREE.Vector3(...d.low) }, uBand: { value: new THREE.Vector3(...d.band) }, uHigh: { value: d.bandHigh }, uReach: { value: d.reach } },
    vertexShader: /* glsl */ `varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform vec3 uTop; uniform vec3 uLow; uniform vec3 uBand; uniform float uHigh; uniform float uReach; uniform vec3 uClear;
      varying vec3 vDir;
      void main() {
        float h = normalize(vDir).z;
        float up = max(h, 0.0);
        float under = max(-h, 0.0);
        vec3 col = mix(uTop, uLow, exp(-up * up / (uReach * uReach))) * (1.0 - 0.75 * smoothstep(0.0, 0.3, under));
        col += uBand * exp(-h * h / (uHigh * uHigh)) * (h < 0.0 ? 0.6 : 1.0);
        gl_FragColor = vec4(mix(uClear, col, uK), 1.0);
      }`
  })
}

// Half the room between the two palms and inside the fingers, in the figure's own px: the white middle of the ball is no larger.
const CAGE = 9
// px behind the beam's root, away from a low lens, at which the fire's flare stands: the hands are in front of it and hide it.
const FLARE_BACK = 34

function ballStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...add,
    uniforms: { uTime: { value: 0 }, uGlow: { value: 0 }, uCore: { value: 0.2 }, uHalo: { value: 0.2 }, uAim: { value: new THREE.Vector2(1, 0) }, uRays: { value: 1 }, uSize: { value: 1 }, uWarm: { value: 0 } },
    // It faces whoever looks at it.
    vertexShader: /* glsl */ `uniform float uSize; varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0) + vec4(position.xy * uSize, 0.0, 0.0)); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uGlow; uniform float uCore; uniform float uHalo; uniform vec2 uAim; uniform float uRays; uniform float uWarm;
      varying vec2 vUv;
      ${NOISE}
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        vec2 d = p / max(r, 1e-4);
        float core = smoothstep(uCore, uCore * 0.6, r);
        float rim = smoothstep(uCore * 1.5, uCore * 0.9, r);
        float halo = exp(-r * r / (uHalo * uHalo * 5.0));
        // Thin streaks that leave the ball, more of them the way it will go.
        float thin = pow(vn(d * 7.0 + uTime * vec2(1.3, -0.9)), 9.0) * 1.6 + pow(vn(d * 19.0 - uTime * vec2(0.8, 1.7) + 4.0), 12.0) * 1.4;
        float fore = 0.45 + 0.55 * smoothstep(-0.4, 0.9, dot(d, uAim));
        float run = fract(r * 1.6 - uTime * 1.9 + vn(d * 5.0) * 2.0);
        float rays = thin * fore * smoothstep(1.0, 0.3, r) * smoothstep(uCore * 0.8, uCore * 1.6, r) * (0.5 + 0.5 * run) * uRays;
        vec3 blue = mix(vec3(0.34, 0.62, 1.0), vec3(1.0, 0.6, 0.14), uWarm);
        vec3 col = mix(mix(blue * 1.25, mix(vec3(0.75, 0.9, 1.3), vec3(1.5, 1.2, 0.7), uWarm), clamp(rim + rays * 2.0, 0.0, 1.0)), vec3(2.3), core);
        float a = clamp(core + rim * 0.9 + halo * 0.4 + rays * 1.8, 0.0, 1.0) * min(1.0, uGlow) * smoothstep(1.0, 0.86, r);
        if (a < 0.002) discard;
        gl_FragColor = vec4(col, a);
      }`
  })
}

// The beam's sheet: `long` px along, `wide` px to each side at the far end.
// `core` and `glow`: half the width at the hands and what it gains for each px along, in the figure's own px. `lamp`: how far the light of each of its lamps reaches, px.
export const BEAM = { long: 2600, wide: 520, core: [13, 0.1], glow: [30, 0.26], speed: 4200, lamp: 340 } as const

function beamStuff(sunk = false): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...add,
    depthTest: sunk,
    uniforms: { uTime: { value: 0 }, uOpen: { value: 0 }, uPower: { value: 1 }, uAge: { value: 0 }, uWide: { value: 1 }, uKeep: { value: new THREE.Vector4(0, 0, -1, -1) }, uShare: { value: 1 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uOpen; uniform float uPower; uniform float uAge; uniform float uWide; uniform vec4 uKeep; uniform float uShare;
      varying vec2 vUv;
      ${NOISE}
      void main() {
        float d = vUv.x * ${BEAM.long.toFixed(1)};
        // Across the beam everything is measured in the figure's own px: a larger figure throws a wider beam.
        float y = (vUv.y - 0.5) * 2.0 * ${BEAM.wide.toFixed(1)};
        float s = (0.35 + 0.65 * uPower) * uOpen;
        float coreH = (${BEAM.core[0].toFixed(1)} + d * ${BEAM.core[1].toFixed(3)}) * s;
        float glowH = (${BEAM.glow[0].toFixed(1)} + d * ${BEAM.glow[1].toFixed(3)}) * s;
        float a = abs(y);
        float rough = 1.0 + (fbm(vec2(d * 0.012 - uTime * 7.0, sign(y) * 3.0)) - 0.5) * 0.8;
        float yn = y / max(glowH, 1e-3);
        float yr = y / max(glowH * rough, 1e-3);
        float head = uAge * ${BEAM.speed.toFixed(1)};
        float reach = smoothstep(head, head - 160.0, d);
        float wob = (fbm(vec2(d * 0.004 - uTime * 6.0, 1.7)) - 0.5) * 0.25;
        float core = smoothstep(coreH * 0.6 * (1.0 + wob), coreH * 0.26, a);
        float edge = smoothstep(coreH * 1.5 * (1.0 + wob), coreH * 0.9, a);
        // The body round the core is not one sheet: long ribs of light run down it and fan out with it, with darker blue between them.
        float across = y / max(coreH, 1e-3);
        float ribs = smoothstep(0.36, 0.7, vn(vec2(across * 7.0 + 3.0, d * 0.0035 - uTime * 12.0)) * 0.6 + vn(vec2(across * 17.0, d * 0.006 - uTime * 19.0)) * 0.4);
        float glow = exp(-yr * yr * 3.2);
        // The sheath's bands: bright rungs that run down the beam, swept back at its edges.
        float rung = sin(d * 0.021 - uTime * 30.0 - yn * yn * 3.4 + fbm(vec2(d * 0.006 - uTime * 5.0, 6.0)) * 2.4);
        float bands = smoothstep(0.1, 0.9, rung) * smoothstep(1.1, 0.25, abs(yn));
        // Two lines of sparks wind round it: bright where they pass in front, dim behind.
        float turn = d * 0.017 - uTime * 15.0;
        float wide = glowH * 0.82 + 5.0;
        float thinS = 1.8 + d * 0.0025;
        float lit1 = smoothstep(0.42, 0.7, vn(vec2(d * 0.045 - uTime * 38.0, 2.0)));
        float lit2 = smoothstep(0.42, 0.7, vn(vec2(d * 0.045 - uTime * 38.0, 8.0)));
        float wind = max(smoothstep(thinS, 0.0, abs(y - wide * sin(turn))) * (0.35 + 0.65 * step(0.0, cos(turn))) * lit1, smoothstep(thinS, 0.0, abs(y + wide * sin(turn + 0.6))) * (0.35 + 0.65 * step(0.0, -cos(turn + 0.6))) * lit2) * smoothstep(20.0, 80.0, d);
        // Streaks: thin lines that fan out with the beam and run along it.
        float lines = pow(vn(vec2(yn * 23.0, d * 0.003 - uTime * 9.0)), 6.0) * 2.6 + pow(vn(vec2(yn * 53.0 + 5.0, d * 0.005 - uTime * 13.0)), 8.0) * 2.8;
        float fan = pow(vn(vec2(yn * 6.0 + 11.0, d * 0.002 - uTime * 4.0)), 4.0);
        float streak = (lines * 2.2 + fan * 0.5) * smoothstep(1.25, 0.2, abs(yn));
        // The bow front: while the head travels a bright arc rides before it, swept back to both sides, with a hot knot behind its tip.
        float back = head - d;
        float span = glowH * 1.7 + 46.0;
        float going = smoothstep(${(BEAM.long * 1.02).toFixed(1)}, ${(BEAM.long * 0.8).toFixed(1)}, head) * step(0.0005, uAge);
        float arc = smoothstep(20.0, 0.0, abs(back + 26.0 - y * y / span)) * smoothstep(span * 1.25, span * 0.3, a) * going;
        float knot = exp(-(back * back * 0.35 + y * y) / (span * span * 0.2)) * step(0.0, back + 30.0) * going;
        vec3 col = mix(vec3(0.06, 0.36, 1.0), vec3(0.22, 0.58, 1.35), clamp(glow * 1.6, 0.0, 1.0));
        col = mix(col, vec3(0.5, 0.78, 1.6), clamp(bands * glow * 1.4, 0.0, 1.0));
        col = mix(col, vec3(0.7, 0.88, 1.5), clamp(streak, 0.0, 1.0));
        col = mix(col, vec3(1.3, 1.6, 2.3), wind);
        col = mix(col, mix(vec3(0.14, 0.4, 1.45), vec3(1.05, 1.4, 2.3), ribs), edge);
        col = mix(col, vec3(2.9, 2.9, 2.8), core);
        col = mix(col, vec3(1.5, 1.8, 2.4), clamp(arc + knot, 0.0, 1.0));
        float alpha = clamp(clamp(core + edge * (0.45 + 0.5 * ribs) + glow * (0.4 + 0.55 * bands) + streak * 0.85 + wind, 0.0, 1.0) * reach + arc + knot * 0.9, 0.0, 1.0) * smoothstep(0.0, 14.0, d) * uOpen;
        // The button is not the beam's to hide: the light parts round it and closes again behind.
        if (uKeep.z > 0.0) {
          vec2 q = abs(vec2(d, y * uWide) - uKeep.xy) - uKeep.zw + 12.0;
          float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 12.0;
          float lee = smoothstep(uKeep.z * 3.5, 0.0, d - uKeep.x) * step(uKeep.x, d) * smoothstep(uKeep.w * 1.15, uKeep.w * 0.4, abs(y * uWide - uKeep.y));
          alpha *= 1.0 - 0.94 * max(smoothstep(7.0, -2.0, sd), lee * 0.75);
          col = mix(col, vec3(1.7), exp(-max(sd, 0.0) / 9.0) * 0.5 * core);
        }
        if (alpha < 0.002) discard;
        gl_FragColor = vec4(col, alpha * uShare);
      }`
  })
}

function markStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `attribute vec2 aMark; varying vec2 vUv; varying vec2 vMark; void main() { vUv = uv; vMark = aMark; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; varying vec2 vMark;
      ${NOISE}
      void main() {
        float y = (vUv.y - 0.5) * 2.0;
        float grain = 0.45 + 0.55 * vn(vec2(vUv.x * 9.0 + vMark.y * 13.0, y * 5.0 + vMark.y * 7.0));
        float lines = 0.3 + 0.7 * smoothstep(0.3, 0.6, vn(vec2(vMark.y * 3.0, y * 3.0 + vMark.y)));
        float a = smoothstep(1.0, 0.4, abs(y)) * smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.85, vUv.x) * (0.6 + 0.4 * grain) * lines * vMark.x;
        if (a < 0.004) discard;
        gl_FragColor = vec4(vec3(0.12, 0.1, 0.08), a * 0.9);
      }`
  })
}

function puffStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: /* glsl */ `attribute vec4 aPuff; varying vec2 vUv; varying vec4 vPuff; void main() { vUv = uv; vPuff = aPuff; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; varying vec4 vPuff;
      ${NOISE}
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        float lumps = fbm(p * 2.2 + vPuff.x * 9.0);
        float a = smoothstep(1.0, 0.2, r + (lumps - 0.5) * 0.9) * vPuff.y;
        if (a < 0.004) discard;
        gl_FragColor = vec4(vec3(vPuff.z) * (0.75 + 0.5 * lumps), a);
      }`
  })
}

function tearStuff(depth = false): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: depth, toneMapped: false,
    uniforms: { uK: { value: 0 }, uCold: { value: 0 }, uRag: { value: 0 }, uSeed: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform float uK; uniform float uCold; uniform float uRag; uniform float uSeed;
      ${NOISE}
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (uRag < 0.0) {
          float at = 0.2 + 0.74 * (1.0 - (1.0 - uK) * (1.0 - uK));
          float wide = 0.2 + 0.1 * uK;
          float wave = smoothstep(wide, 0.0, abs(r - at));
          float grain = 0.55 + 0.45 * fbm(p * 5.0 + uK * 1.3);
          float al = wave * wave * grain * 0.42 * (1.0 - uK * uK);
          if (al < 0.004) discard;
          gl_FragColor = vec4(mix(vec3(0.34, 0.4, 0.52), vec3(0.62, 0.76, 1.0), wave * (1.0 - uK)), al);
          return;
        }
        if (uRag > 0.0) {
          vec2 dir = p / max(r, 0.001);
          float sway = vn(dir * 1.7 + uSeed);
          float wide = vn(dir * 4.3 + uSeed * 1.7 + 9.0);
          float grain = fbm(p * 6.0 + uSeed + uK * 1.5);
          float mid = 0.2 + 0.66 * (1.0 - (1.0 - uK) * (1.0 - uK)) + (sway - 0.5) * 0.2;
          float band = 0.05 + 0.16 * wide;
          float arc = smoothstep(0.36, 0.6, vn(dir * 2.6 + uSeed * 2.3 + 4.0));
          float heat = smoothstep(band * 0.5, 0.0, abs(r - mid)) * arc * (0.5 + 0.8 * grain);
          float dust = smoothstep(band * 2.6, 0.0, abs(r - mid)) * (0.2 + 0.9 * grain) * (0.35 + 0.65 * arc);
          float gone = 1.0 - uK * uK;
          float near = smoothstep(0.5, 0.24, r);
          vec3 hot = mix(vec3(0.8, 1.05, 1.6), vec3(1.5, 0.74, 0.22), near);
          vec3 haze = mix(vec3(0.3, 0.36, 0.48), vec3(0.4, 0.3, 0.22), near);
          float al = max(heat, dust * 0.6) * gone;
          if (al < 0.004) discard;
          gl_FragColor = vec4(mix(haze, hot, clamp(heat * 1.4, 0.0, 1.0)), al);
          return;
        }
        float at = 0.22 + 0.72 * (1.0 - (1.0 - uK) * (1.0 - uK));
        float thick = 0.11 * (1.0 - 0.55 * uK);
        float ring = smoothstep(thick, 0.0, abs(r - at));
        float hot = smoothstep(thick * 0.45, 0.0, abs(r - at));
        float soot = smoothstep(thick * 2.4, thick, abs(r - at));
        float flash = smoothstep(0.55, 0.0, r) * max(0.0, 1.0 - uK * 3.0);
        float rays = 0.55 + 0.45 * vn(p / max(r, 0.001) * 3.0 + 7.0);
        float lit = max(ring * rays, flash);
        float a = max(lit, soot * 0.4) * (1.0 - uK * uK);
        if (a < 0.004) discard;
        vec3 col = mix(mix(vec3(0.8, 0.22, 0.02), vec3(0.2, 0.5, 1.2), uCold), mix(vec3(1.0, 0.86, 0.5), vec3(0.9, 0.97, 1.0), uCold), max(hot * rays, flash));
        gl_FragColor = vec4(mix(vec3(0.13, 0.1, 0.07), col, smoothstep(0.0, 0.45, lit)), a);
      }`
  })
}

export function makeFinishFx(): FinishFx {
  const object = new THREE.Group()
  object.name = 'finish-fx'
  const quad = new THREE.PlaneGeometry(1, 1)
  const standing = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0)
  const along = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0)
  let pieces: { tongues: number; ring: number; puffs: number } = MOST

  const flameGeo = new THREE.InstancedBufferGeometry().copy(standing as unknown as THREE.InstancedBufferGeometry)
  const flameData = new THREE.InstancedBufferAttribute(new Float32Array((BACK + MOST.tongues + MOST.ring) * 4), 4).setUsage(THREE.DynamicDrawUsage)
  flameGeo.setAttribute('aFlame', flameData)
  const flameMat = flameStuff()
  const flames = new THREE.InstancedMesh(flameGeo, flameMat, BACK + MOST.tongues + MOST.ring)
  const glowMat = glowStuff()
  const glow = new THREE.Mesh(quad, glowMat)
  const ballMat = ballStuff()
  const ball = new THREE.Mesh(quad, ballMat)
  const flareMat = ballStuff()
  const flare = new THREE.Mesh(quad, flareMat)
  const beamMat = beamStuff()
  const beam = new THREE.Mesh(along, beamMat)
  const sunkMat = beamStuff(true)
  const sunk = new THREE.Mesh(along, sunkMat)
  const tearMat = tearStuff()
  tearMat.uniforms.uRag!.value = 1
  const tear = new THREE.Mesh(quad, tearMat)
  const pressMat = tearStuff(true)
  const press = new THREE.Mesh(quad, pressMat)
  const struckMat = tearStuff(true)
  const struck = new THREE.Mesh(quad, struckMat)
  const markGeo = new THREE.InstancedBufferGeometry().copy(along as unknown as THREE.InstancedBufferGeometry)
  const markData = new THREE.InstancedBufferAttribute(new Float32Array(12 * 2), 2).setUsage(THREE.DynamicDrawUsage)
  markGeo.setAttribute('aMark', markData)
  const markMat = markStuff()
  const marks = new THREE.InstancedMesh(markGeo, markMat, 12)
  const puffGeo = new THREE.InstancedBufferGeometry().copy(quad as unknown as THREE.InstancedBufferGeometry)
  const puffData = new THREE.InstancedBufferAttribute(new Float32Array(MOST.puffs * 4), 4).setUsage(THREE.DynamicDrawUsage)
  puffGeo.setAttribute('aPuff', puffData)
  const puffMat = puffStuff()
  const puffs = new THREE.InstancedMesh(puffGeo, puffMat, MOST.puffs)
  const duskMat = duskStuff()
  const dusk = new THREE.Mesh(new THREE.SphereGeometry(CAMERA.dusk.far, 24, 16).rotateX(Math.PI / 2), duskMat)
  dusk.frustumCulled = false
  dusk.renderOrder = -50
  dusk.visible = false
  object.add(dusk)
  const tube = makeTube()
  const all: THREE.Mesh[] = [marks, glow, flames, puffs, beam, ...tube.meshes, ball, flare, sunk, tear, press, struck]
  all.forEach((m, i) => {
    m.frustumCulled = false
    m.castShadow = false
    m.receiveShadow = false
    m.renderOrder = 8 + i
    m.userData.order = 8 + i
    m.visible = false
    object.add(m)
  })
  tube.meshes.forEach((m, i) => {
    m.renderOrder = TONGUE.over + i * 0.5
    m.userData.order = m.renderOrder
  })
  sunk.renderOrder = beam.renderOrder
  sunk.userData.order = beam.userData.order
  press.renderOrder = marks.renderOrder
  press.userData.order = marks.userData.order
  pressMat.uniforms.uCold!.value = 1
  pressMat.uniforms.uRag!.value = -1
  struck.renderOrder = marks.renderOrder
  struck.userData.order = marks.userData.order
  struckMat.uniforms.uCold!.value = 1
  struckMat.uniforms.uRag!.value = -1

  const m4 = new THREE.Matrix4()
  const X = new THREE.Vector3()
  const Yv = new THREE.Vector3()
  const Zv = new THREE.Vector3()
  const O = new THREE.Vector3()

  // A card that stands in the figure's plane: its foot at a place of that plane, `w` wide and `h` tall, turned by `turn` in the plane.
  const card = (p: StandPose, fx: number, fy: number, fz: number, w: number, h: number, turn: number): THREE.Matrix4 => {
    const a = tilt(p)
    const c = Math.cos(a)
    const s = Math.sin(a)
    const ct = Math.cos(turn)
    const st = Math.sin(turn)
    X.set(ct * w, st * c * w, st * s * w)
    Yv.set(-st * h, ct * c * h, ct * s * h)
    Zv.set(0, -s, c)
    const k = p.scale ?? 1
    O.set(p.x - 960 + k * fx, 540 - p.y + k * (fy * c - fz * s), p.ground + k * (fy * s + fz * c))
    return m4.makeBasis(X.multiplyScalar(k), Yv.multiplyScalar(k), Zv).setPosition(O)
  }

  // A lick of the power-up: its foot on the ground, `gx` beside the feet and `gy` in front of them (behind when negative), standing in a plane that lies lower than the figure's, so the film, which looks straight down, sees nearly its whole length; `turn` leans it.
  const lick = (p: StandPose, gx: number, gy: number, w: number, h: number, turn: number): THREE.Matrix4 => {
    const a = tilt(p) * LICK.rise
    const c = Math.cos(a)
    const s = Math.sin(a)
    const ct = Math.cos(turn)
    const st = Math.sin(turn)
    const k = p.scale ?? 1
    X.set(ct * w, st * c * w, st * s * w)
    Yv.set(-st * h, ct * c * h, ct * s * h)
    Zv.set(0, -s, c)
    O.set(p.x - 960 + k * gx, 540 - p.y - k * gy, p.ground + 0.8)
    return m4.makeBasis(X.multiplyScalar(k), Yv.multiplyScalar(k), Zv).setPosition(O)
  }

  const flat = (x: number, y: number, z: number, w: number, h: number, rot: number): THREE.Matrix4 => {
    const c = Math.cos(rot)
    const s = Math.sin(rot)
    X.set(c * w, -s * w, 0)
    Yv.set(s * h, c * h, 0)
    Zv.set(0, 0, 1)
    return m4.makeBasis(X, Yv, Zv).setPosition(x - 960, 540 - y, z)
  }

  const backOf = (p: StandPose, eye: readonly [number, number, number]): boolean => {
    const a = tilt(p)
    return (eye[1] - (540 - p.y)) * -Math.sin(a) + (eye[2] - p.ground) * Math.cos(a) < 0
  }

  const faceBeam = (m: THREE.Matrix4, b: { x: number; y: number; z: number; aim: number }, h: number, lens: { low: number; eye: readonly [number, number, number] }): void => {
    const c = Math.cos(b.aim)
    const s = Math.sin(b.aim)
    X.set(c, -s, 0)
    O.set(lens.eye[0] - (b.x - 960), lens.eye[1] - (540 - b.y), lens.eye[2] - b.z)
    Zv.crossVectors(O, X)
    if (Zv.lengthSq() < 1e-9) return
    Zv.normalize()
    Yv.set(s, c, 0).lerp(Zv, lens.low).normalize()
    Zv.crossVectors(X, Yv)
    const e = m.elements
    e[4] = Yv.x * h
    e[5] = Yv.y * h
    e[6] = Yv.z * h
    e[8] = Zv.x
    e[9] = Zv.y
    e[10] = Zv.z
  }

  const pose = (fx: Fx, p: StandPose, time: number, light?: (e: Emitter) => void): void => {
    const out = fx.beam ? room.beam : 1
    const k = fx.aura * (fx.beam ? 1 - Math.min(1, fx.beam.open) : 1) * out
    const big = p.scale ?? 1
    glow.visible = k > 0.01 || fx.crackle > 0.01
    flames.visible = glow.visible && out > 0.06 && !(fx.beam && fx.lens && backOf(p, fx.lens.eye))
    const side = fx.lens && backOf(p, fx.lens.eye) ? -1 : 1
    if (glow.visible) {
      flameMat.uniforms.uTime!.value = time
      flameMat.uniforms.uFull!.value = fx.full ?? 0
      glowMat.uniforms.uGround!.value = fx.ground ?? 1
      glowMat.uniforms.uTime!.value = time
      glowMat.uniforms.uK!.value = Math.min(1.2, Math.max(k, 0.55 * fx.crackle))
      glowMat.uniforms.uRing!.value = fx.ring
      glowMat.uniforms.uCrackle!.value = fx.beam ? 0 : fx.crackle
      glowMat.uniforms.uCold!.value = fx.beam ? 1 : 0
      glowMat.uniforms.uDark!.value = 0.75 * Math.min(1, fx.crackle) * (1 - fx.ring)
      glowMat.uniforms.uBurst!.value = fx.burst
      const grow = (0.3 + 0.7 * Math.min(1, k) + 0.9 * Math.sin(Math.PI * Math.min(1, fx.burst * 1.6))) * out * (fx.tall ?? 1)
      const d = flameData.array as Float32Array
      let n = 0
      // In the power-up (`ring` 1) the fire is the pose sheet's: thin wisps that rise from the ring, as high as the fists at both sides, low between. Without the ring it stands behind the whole figure.
      const low = fx.ring
      const mixed = (hi: number, lo: number): number => hi + (lo - hi) * low
      for (let j = 0; j < BACK; j++) {
        // Outside the power-up only the first five stand, where they always stood.
        const u = (Math.min(j, 4) + 0.5) / 5
        const th = Math.PI * (0.92 - 0.84 * u)
        const seed = hash01(j, 5, SEED)
        // Full flames round the figure, as on the pose sheet: three at each side that lean and lick, taller than the fists, and three low ones behind the legs. They stand behind the figure, so the fists and the arrow are never covered.
        if (low > 0.5) {
          // The power-up: nine licks that stand loosely round the figure with gaps between them, three at each side and three behind, each leaning and curling its own way.
          const L = LICK.tall[j]!
          flames.setMatrixAt(n, lick(p, L[0], L[1], LICK.wide + 8 * seed, L[2] * (0.94 + 0.12 * seed) * grow, L[3]))
          d[n * 4] = seed + 0.61
          d[n * 4 + 1] = Math.min(1, k) * (1 - 0.6 * fx.burst) * low
          d[n * 4 + 2] = L[4]
          d[n * 4 + 3] = 2
          n++
          continue
        }
        const tall = (96 + 34 * seed) * (0.8 + 0.3 * Math.sin(th)) * grow
        flames.setMatrixAt(n, card(p, 2 + Math.cos(th) * 20, 26 + Math.sin(th) * 22, -3.5 * side, 46 + 12 * seed, tall, -Math.cos(th) * 0.42))
        d[n * 4] = seed + 0.61
        d[n * 4 + 1] = 0.5 * Math.min(1, k) * (1 - 0.6 * fx.burst) * (j < 5 ? 1 : 0)
        d[n * 4 + 2] = 0
        d[n * 4 + 3] = 0
        n++
      }
      for (let j = 0; j < pieces.tongues; j++) {
        // Round the figure, from one shoe over the head to the other.
        const u = (j + 0.5) / pieces.tongues
        const th = Math.PI * (1.18 - 1.36 * u)
        const seed = hash01(j, 1, SEED)
        if (low > 0.5) {
          // The power-up: short licks on the ground behind the feet, every second place left empty, and none where a shoe stands.
          const gx = ((j + 0.5) / pieces.tongues - 0.5) * 150
          const shoe = Math.min(Math.abs(gx - p.feet[0][0]), Math.abs(gx - p.feet[1][0])) < LICK.shoe
          const tall = (20 + 16 * hash01(j, 2, SEED)) * (0.8 + 0.5 * Math.pow(Math.abs(gx) / 75, 2)) * grow
          flames.setMatrixAt(n, lick(p, gx, -4 - 9 * seed, 40 + 10 * seed, tall, -gx * 0.004 + (seed - 0.5) * 0.5))
          d[n * 4] = seed
          d[n * 4 + 1] = j % 2 === 0 && !shoe ? Math.min(1, k) * (1 - 0.6 * fx.burst) : 0
          d[n * 4 + 2] = (j % 4 < 2 ? 1 : -1) * (0.3 + 0.3 * hash01(j, 6, SEED))
          d[n * 4 + 3] = 2
          n++
          continue
        }
        const rx = 37 + 8 * seed
        const ry = 50
        // In the power-up: thin and short, along the ground from side to side, taller toward the sides.
        const lx = ((j + 0.5) / pieces.tongues - 0.5) * 136
        const ltall = (16 + 14 * hash01(j, 2, SEED)) * (0.8 + 1.9 * Math.pow(Math.abs(lx) / 68, 2))
        const bx = mixed(2 + Math.cos(th) * rx * 0.86, lx)
        const by = mixed(44 + Math.sin(th) * ry * 0.8, 0)
        const tall = mixed((44 + 38 * hash01(j, 2, SEED)) * (1.1 - 0.25 * Math.max(0, Math.sin(th))), ltall) * grow
        flames.setMatrixAt(n, card(p, bx, by, -2.5 * side, mixed(22 + 10 * seed, 18 + 8 * seed), tall, mixed(-Math.cos(th) * 0.5, (seed - 0.5) * 0.5)))
        d[n * 4] = seed
        d[n * 4 + 1] = Math.min(1, k) * (1 - 0.6 * fx.burst)
        d[n * 4 + 2] = mixed(0, (hash01(j, 6, SEED) - 0.5) * 0.7)
        d[n * 4 + 3] = 0
        n++
      }
      const wide = 1 + 0.9 * fx.burst
      for (let j = 0; j < pieces.ring; j++) {
        const ph = (j / pieces.ring) * Math.PI * 2 + 0.3
        const seed = hash01(j, 3, SEED)
        const gx = Math.cos(ph) * 56 * wide
        const gy = Math.sin(ph) * 21 * wide
        // The ring is the main fire: many thin flames.
        const tall = (10 + 18 * hash01(j, 4, SEED)) * grow
        // On the ground: the card's foot is carried from the page to the figure's plane at height 0.
        const a = tilt(p)
        flames.setMatrixAt(n, card(p, gx, -gy * Math.cos(a), gy * Math.sin(a), 8 + 5 * seed, tall, (seed - 0.5) * 0.5))
        d[n * 4] = seed + 0.37
        // No flame of the ring stands in front of a shoe.
        const shod = gy > 0 && Math.min(Math.abs(gx - p.feet[0][0]), Math.abs(gx - p.feet[1][0])) < LICK.shoe
        d[n * 4 + 1] = shod ? 0 : Math.min(1, k) * (1 - fx.burst) * fx.ring
        d[n * 4 + 2] = (seed - 0.5) * 0.5
        d[n * 4 + 3] = 1
        n++
      }
      flames.count = n
      flames.instanceMatrix.needsUpdate = true
      flameData.needsUpdate = true
      glow.matrixAutoUpdate = false
      const shape = glowMat.uniforms.uWide!.value as THREE.Vector4
      if (fx.ring > 0.5) {
        // The power-up's card: wide enough for the glow round the figure as the film sees it, its middle `GLOW.up` px behind the feet. The ring keeps its own size on it.
        glow.matrix.copy(flat(p.x, p.y - GLOW.up * big, p.ground + 0.6, big * GLOW.w, big * GLOW.h, 0))
        shape.set(GLOW.w / 280, GLOW.h / 105, (2 * GLOW.up) / 105, (2 * (GLOW.up - GLOW.mid)) / GLOW.h)
      } else {
        glow.matrix.copy(flat(p.x, p.y - 30 * big, p.ground + 0.6, big * 230, big * 200, 0))
        shape.set(1, 1, 0, 0)
      }
      const flick = 0.85 + 0.15 * Math.sin(time * 23) * Math.sin(time * 7.3)
      light?.({ x: p.x, y: p.y - 26 * big, z: p.ground + 44 * big, colour: GOLD, power: (1.3 * Math.min(1, k) + 2.5 * Math.sin(Math.PI * Math.min(1, fx.burst * 1.6))) * flick * out * (fx.lamp ?? 1), reach: 620 })
    }

    const sky = fx.lens ?? fx.sky
    dusk.visible = sky !== undefined && sky.low > 0.004 && filmFrameNow() === null
    if (sky) {
      duskMat.uniforms.uK!.value = sky.low * (fx.lens ? CAMERA.dusk.finish.k : 1) * room.beam
      duskMat.uniforms.uReach!.value = fx.lens ? CAMERA.dusk.finish.reach : CAMERA.dusk.reach
      dusk.position.set(sky.eye[0], sky.eye[1], 0)
    }
    ball.visible = fx.ball !== null
    if (fx.ball) {
      const b = fx.ball
      const u = ballMat.uniforms
      u.uTime!.value = time
      const g = fx.lens?.glare ?? 0
      u.uGlow!.value = Math.max(Math.min(1.5, b.glow * 1.25), 1.5 * g)
      // Few rays while it is held at the hip: they would cross the figure.
      u.uRays!.value = 0.1 + 0.25 * Math.min(1, b.glow)
      u.uSize!.value = b.size * 11 + (CAMERA.flash * big - b.size * 11) * g
      // The white middle stays inside the cage of the fingers, whatever the glare of a cut does to the glow round it.
      u.uHalo!.value = 0.07 + 0.55 * g
      u.uCore!.value = Math.min(b.cage ? 1 : 0.07 + 0.55 * g, ((b.cage ?? CAGE) * big * 2) / (u.uSize!.value as number))
      ball.position.set(b.x - 960, 540 - b.y, b.z + b.size * 0.3)
      light?.({ x: b.x, y: b.y, z: b.z + 6, colour: COLD, power: 0.2 + 1.0 * b.glow, reach: 170 + 110 * b.glow, shadow: true })
    }

    const under = fx.under ?? 0
    tear.visible = fx.tear !== undefined
    if (fx.tear) {
      tearMat.uniforms.uK!.value = fx.tear.k
      tearMat.uniforms.uSeed!.value = fx.tear.size * 0.037
      tear.matrixAutoUpdate = false
      tear.matrix.copy(flat(fx.tear.x, fx.tear.y, CAMERA.tear.z, fx.tear.size * 2, fx.tear.size * 2, 0))
    }
    flare.visible = fx.beam !== null
    press.visible = fx.beam !== null && fx.beam.age < PRESSURE.seconds
    const since = fx.beam ? fx.beam.age - LAND : -1
    const far = fx.beam ? beamHit(fx.beam) : null
    struck.visible = far !== null && since >= 0 && since < PRESSURE.seconds
    beam.visible = false
    sunk.visible = false
    tube.pose(fx.beam, time, big, fx.beam ? beamHit(fx.beam) : null)
    if (fx.beam) {
      const b = fx.beam
      const u = beamMat.uniforms
      u.uShare!.value = 1 - under
      u.uTime!.value = time
      u.uOpen!.value = b.open
      u.uPower!.value = b.power
      u.uAge!.value = b.age
      u.uWide!.value = big
      const keep = u.uKeep!.value as THREE.Vector4
      if (b.keep) {
        const kx = b.keep.x - b.x
        const ky = b.keep.y - b.y
        keep.set(kx * Math.cos(b.aim) + ky * Math.sin(b.aim), kx * Math.sin(b.aim) - ky * Math.cos(b.aim), b.keep.w / 2, b.keep.h / 2)
      } else keep.set(0, 0, -1, -1)
      beam.matrixAutoUpdate = false
      beam.matrix.copy(flat(b.x, b.y, b.z, BEAM.long, BEAM.wide * 2 * big, b.aim))
      if (fx.lens) faceBeam(beam.matrix, b, BEAM.wide * 2 * big, fx.lens)
      if (sunk.visible) {
        const v = sunkMat.uniforms
        for (const n of ['uTime', 'uOpen', 'uPower', 'uAge', 'uWide'] as const) v[n]!.value = u[n]!.value
        ;(v.uKeep!.value as THREE.Vector4).copy(keep)
        v.uShare!.value = under
        sunk.matrixAutoUpdate = false
        sunk.matrix.copy(flat(b.x, b.y, CAMERA.sunk, BEAM.long, BEAM.wide * 2 * big, b.aim))
      }
      // The sheet that stands up to a low lens is not on the ground: the button's window is not cut into it.
      if (fx.lens && keep.z > 0) {
        const cut = 1 - Math.min(1, Math.max(0, (fx.lens.low - 0.2) / 0.3))
        if (cut < 0.02) keep.set(0, 0, -1, -1)
        else keep.set(keep.x, keep.y, keep.z * cut, keep.w * cut)
      }
      if (press.visible) {
        pressMat.uniforms.uK!.value = b.age / PRESSURE.seconds
        press.matrixAutoUpdate = false
        press.matrix.copy(flat(b.x, b.y, PRESSURE.z, PRESSURE.size * big * (0.6 + 0.4 * b.power), PRESSURE.size * big * (0.6 + 0.4 * b.power), 0))
      }
      // The ring of pressure on the floor where the head strikes.
      if (struck.visible && far !== null) {
        const wide = PRESSURE.size * PRESSURE.hit * big * (0.6 + 0.4 * b.power)
        struckMat.uniforms.uK!.value = since / PRESSURE.seconds
        struck.matrixAutoUpdate = false
        struck.matrix.copy(flat(b.x + Math.cos(b.aim) * far, b.y + Math.sin(b.aim) * far, PRESSURE.z, wide, wide, 0))
      }
      const f = flareMat.uniforms
      f.uTime!.value = time * 1.7
      f.uGlow!.value = Math.min(1.4, b.open * 1.4)
      f.uRays!.value = 1
      ;(f.uAim!.value as THREE.Vector2).set(Math.cos(b.aim), -Math.sin(b.aim))
      f.uSize!.value = big * (120 + 70 * b.power) * (0.5 + 0.5 * b.open) * (1 + 1.6 * Math.exp(-b.age * 9))
      f.uHalo!.value = 0.1
      f.uCore!.value = Math.min(0.1, (CAGE * big * 2) / (f.uSize!.value as number))
      flare.position.set(b.x - 960, 540 - b.y, b.z + 2)
      const low = fx.lens && fx.lens.low > 0.5 ? fx.lens : null
      flareMat.depthTest = low !== null
      if (low) {
        const dx = b.x - 960 - low.eye[0], dy = 540 - b.y - low.eye[1], dz = b.z + 2 - low.eye[2]
        const back = (FLARE_BACK * big) / Math.max(1, Math.hypot(dx, dy, dz))
        flare.position.set(b.x - 960 + dx * back, 540 - b.y + dy * back, b.z + 2 + dz * back)
      }
      const s = (0.4 + 0.6 * b.power) * b.open * (0.92 + 0.08 * Math.sin(time * 61))
      const c = Math.cos(b.aim)
      const sn = Math.sin(b.aim)
      const kick = 1 + 1.5 * Math.exp(-b.age * 9)
      const head = headOf(b)
      const met = b.keep ? Math.max(60, (b.keep.x - b.x) * c + (b.keep.y - b.y) * sn - 150 * big) : 330
      const l1 = Math.min(80, head), l2 = Math.min(330, met, head), l3 = Math.min(800, head)
      light?.({ x: b.x + c * l1, y: b.y + sn * l1, z: b.z + 6, colour: COLD, power: 1.0 * s * kick, reach: BEAM.lamp })
      light?.({ x: b.x + c * l2, y: b.y + sn * l2, z: b.z + 14, colour: COLD, power: 1.1 * s * (head > met ? 0.4 : 1), reach: BEAM.lamp })
      light?.({ x: b.x + c * l3, y: b.y + sn * l3, z: b.z + 40, colour: COLD, power: 0.9 * s, reach: BEAM.lamp })
    }

    let n = 0
    const md = markData.array as Float32Array
    for (const s of fx.skid) {
      if (n >= 12 || s.k <= 0.01) continue
      const long = Math.hypot(s.x1 - s.x0, s.y1 - s.y0)
      marks.setMatrixAt(n, flat(s.x0, s.y0, 0.35, long, 6.5 * big, Math.atan2(s.y1 - s.y0, s.x1 - s.x0)))
      md[n * 2] = s.k
      md[n * 2 + 1] = 0.3 + n
      n++
    }
    for (const s of fx.scuffs) {
      if (n >= 12) continue
      marks.setMatrixAt(n, flat(s.x - s.long / 2, s.y, 0.35, s.long, 4.5 * big, 0))
      md[n * 2] = 0.7
      md[n * 2 + 1] = 2.1 + n
      n++
    }
    marks.visible = n > 0
    marks.count = n
    if (n > 0) {
      marks.instanceMatrix.needsUpdate = true
      markData.needsUpdate = true
    }

    let q = 0
    const pd = puffData.array as Float32Array
    const puff = (x: number, y: number, z: number, size: number, seed: number, alpha: number, grey: number): void => {
      if (q >= pieces.puffs || alpha <= 0.004) return
      puffs.setMatrixAt(q, flat(x, y, z, size, size, seed * 6.28))
      pd[q * 4] = seed
      pd[q * 4 + 1] = alpha
      pd[q * 4 + 2] = grey
      pd[q * 4 + 3] = 0
      q++
    }
    const wisp = pieces.puffs >= 36 ? 9 : pieces.puffs >= 24 ? 7 : 5
    fx.smoke.forEach((s, hnd) => {
      // A wisp: puffs leave the hand one after another, rise up the screen, widen and thin.
      for (let j = 0; j < wisp; j++) {
        const life = 1.5
        const born = (j / wisp) * life
        const age = ((s.age - born) % life + life) % life
        if (s.age < born) continue
        const u = age / life
        const seed = hash01(j, 7 + hnd, SEED)
        const sway = Math.sin(u * 5 + seed * 6 + hnd) * (3 + 9 * u) * big
        // The smoke keeps low, under the figure: it drifts off behind it and never lies over the white face.
        puff(s.x + sway + (s.x < p.x ? -1 : 1) * big * (4 + 14 * u), s.y - big * (3 + 58 * u), Math.min(s.z, big * (3 + 5 * u)), big * (7 + 19 * u), seed, 1.7 * s.k * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - 0.55 * u), 0.36)
      }
    })
    for (const dd of fx.dust) {
      const life = 0.9
      if (dd.age < 0 || dd.age >= life) continue
      const u = dd.age / life
      const ring = Math.min(8, Math.max(4, Math.floor(pieces.puffs / 5)))
      for (let j = 0; j < ring; j++) {
        const a = (j / ring) * Math.PI * 2 + 0.4
        const seed = hash01(j, 11, SEED)
        const far = dd.size * (0.25 + 0.85 * (1 - (1 - u) * (1 - u))) * (0.8 + 0.4 * seed)
        puff(dd.x + Math.cos(a) * far, dd.y + Math.sin(a) * far * 0.5, 3 + 8 * u, dd.size * (0.3 + 0.5 * u), seed, 0.42 * (1 - u) * (1 - u), 0.66)
      }
    }
    puffs.visible = q > 0
    puffs.count = q
    if (q > 0) {
      puffs.instanceMatrix.needsUpdate = true
      puffData.needsUpdate = true
    }
  }

  return {
    object,
    pose,
    setLevel(level: Level): void {
      pieces = level === null ? PIECES.film : PIECES[level]
      tube.setRich(level === 'low' ? 0 : 1)
    },
    counts(): { draws: number } {
      return { draws: all.filter((m) => m.visible).length }
    },
    dispose(): void {
      for (const g of [quad, standing, along, flameGeo, markGeo, puffGeo]) g.dispose()
      for (const m of [flameMat, glowMat, ballMat, flareMat, beamMat, sunkMat, tearMat, pressMat, struckMat, markMat, puffMat, duskMat]) m.dispose()
      dusk.geometry.dispose()
      tube.dispose()
      flames.dispose()
      marks.dispose()
      puffs.dispose()
    }
  }
}
