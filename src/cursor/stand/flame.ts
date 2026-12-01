import * as THREE from 'three'
import { hash01 } from '../../core/random'
import { SCENE } from '../../boss/film/cues'
import { POWER_AURA } from '../act/aura'
import { STAND, tilt, type StandPose } from './rig'

// The film's power-up flame: many narrow tongues with torn tips that rise from a ring of small flames on the ground round the feet. `r`: the ring's radius in the figure's own px round the flat arrow, `stand` round the standing figure. `tall`: the tallest tongue and the lowest. `wide`: a tongue's card; the tongue itself is a fifth of it at its widest, and the widest is three times the narrowest. `shin`: how high a tongue between the lens and the figure stands. `air`: with `low`, how far off the floor his lower sole is when the ring and the tongues on the floor are gone. `line`: the ring's bright band. `glow`: the light behind the figure, its share of the figure's height and its strength.
export const FLAME = { arc: 3, r: 60, stand: 72, tongues: 64, small: 36, low: [22, 15, 9] as const, tall: [86, 58, 32] as const, wide: 24, shin: 17, air: 26, line: 4.5, wash: 0.1, glow: [0.8, 0.55] as const, trail: 22, burst: 0.4, top: 0.66, gloss: [14, 0, 8, 2.5] as const, wisps: 27, wisp: [20, 34, 11, 5] as const, column: [4.4, 0.12, POWER_AURA.card, 0.5] as const, streaks: [10, 7] as const, body: [4, 0.3, 0.14] as const, shell: 0, shock: POWER_AURA.reach, seed: 5209 } as const

const NOISE = /* glsl */ `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p) { return 0.6 * vn(p) + 0.3 * vn(p * 2.1 + 3.7) + 0.1 * vn(p * 4.3 + 9.1); }
`

const over = { transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide } as const

function tongueStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...over,
    uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uHot: { value: 0 }, uMid: { value: new THREE.Vector3() }, uR: { value: 1 }, uShin: { value: FLAME.shin }, uFlat: { value: 0 }, uLow: { value: 0 }, uSmall: { value: 0 }, uTop: { value: FLAME.top }, uWisp: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute vec3 aFoot; attribute vec4 aShape;
      uniform vec3 uMid; uniform float uR; uniform float uShin; uniform float uFlat; uniform float uLow; uniform float uSmall; uniform float uTop; uniform float uWisp;
      varying vec2 vUv; varying vec4 vShape; varying float vLean; varying float vNear;
      void main() {
        vUv = uv; vShape = aShape;
        float s = length(modelMatrix[0].xyz);
        vec4 foot = viewMatrix * modelMatrix * vec4(aFoot, 1.0);
        vec4 mid = viewMatrix * modelMatrix * vec4(uMid, 1.0);
        vec2 up = (viewMatrix * vec4(normalize(modelMatrix[2].xyz), 0.0)).xy + vec2(0.0, 0.3);
        up = normalize(up);
        float near = smoothstep(-0.35, 0.1, (foot.z - mid.z) / max(uR * s, 1e-3));
        vNear = smoothstep(-0.9, 0.9, (foot.z - mid.z) / max(uR * s, 1e-3));
        float side = smoothstep(0.35, 0.95, abs(foot.x - mid.x) / max(uR * s, 1e-3));
        float sideH = aShape.y * mix(0.3, 1.0, side);
        float h = mix(mix(sideH, min(sideH, uShin * (0.7 + 0.6 * fract(aShape.z * 7.3))), near), aShape.y * 0.7, uFlat);
        if (aShape.y < uSmall) h = aShape.y * mix(0.8, 1.25, vNear);
        h = mix(h, min(h, uShin * (0.7 + 0.6 * fract(aShape.z * 7.3))), near * uLow);
        if (uWisp > 0.5) { h = aShape.y; vNear = 1.0; }
        vec4 footC = projectionMatrix * foot;
        vec4 tipC = projectionMatrix * (foot + vec4(up * h * s, 0.0, 0.0));
        float fy = footC.y / footC.w;
        float ty = tipC.y / tipC.w;
        if (ty > uTop && ty > fy) h *= clamp((uTop - fy) / (ty - fy), 0.0, 1.0);
        vLean = mix(clamp((mid.x - foot.x) / max(uR * s, 1e-3), -1.0, 1.0) * (0.45 + 0.55 * abs(aShape.w)), aShape.w * 0.6, uFlat);
        if (uWisp > 0.5) vLean = aShape.w * 0.45;
        vec2 at = vec2(up.y, -up.x) * (position.x * aShape.x) + up * (position.y * h);
        gl_Position = projectionMatrix * (foot + vec4(at * s, 0.0, 0.0));
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uK; uniform float uHot; uniform float uWisp;
      varying vec2 vUv; varying vec4 vShape; varying float vLean; varying float vNear;
      ${NOISE}
      void main() {
        float seed = vShape.z;
        float tall = 0.74 + 0.26 * vn(vec2(seed * 31.0, uTime * 3.1 + seed * 7.0));
        float t = clamp(vUv.y / tall, 0.0, 1.0);
        float sway = (sin(t * 5.2 + seed * 40.0 - uTime * 5.5) * 0.14 * t + (fbm(vec2(seed * 9.0, t * 2.6 - uTime * 2.4)) - 0.5) * 0.3 * t) * (1.0 + 0.9 * uWisp);
        float x = (vUv.x - 0.5) * 2.0 - sway - vLean * 0.62 * pow(t, 2.0);
        float w = 0.46 * pow(t + 0.02, 0.35) * pow(1.0 - t, 1.25) + 0.02 * (1.0 - t);
        float ax = abs(x);
        w *= 0.72 + 0.56 * fbm(vec2(sign(x) * 3.7 + seed * 11.0, t * 7.0 - uTime * 6.0));
        float body = smoothstep(w, w * 0.75, ax) * step(vUv.y, tall);
        float u = ax / max(w, 1e-3);
        float rip = fbm(vec2(x * 7.0 + seed * 13.0, t * 6.0 - uTime * 3.4));
        body *= smoothstep(-0.12, 0.02, rip + 0.25 - 0.8 * smoothstep(0.55, 1.0, t));
        float edge = smoothstep(w * 0.3, w * 0.8, ax);
        float core = smoothstep(w * 0.45, 0.0, ax) * (1.0 - t);
        vec3 col = mix(vec3(1.0, 0.7, 0.09), vec3(1.0, 0.45, 0.02), smoothstep(0.3, 0.95, t));
        col = mix(col, vec3(0.93, 0.3, 0.015), 0.4 * smoothstep(0.5, 0.72, fbm(vec2(x * 4.0 + seed * 17.0, t * 5.0 - uTime * 3.0))));
        col = mix(col, vec3(0.95, 0.27, 0.01), smoothstep(0.6, 0.9, u));
        col = mix(col, mix(vec3(1.0, 0.95, 0.66), vec3(1.0, 0.97, 0.8), uWisp), smoothstep(mix(0.52, 0.7, uWisp), 0.12, u) * smoothstep(mix(0.8, 0.97, uWisp), mix(0.2, 0.45, uWisp), t));
        col = mix(col, vec3(1.0, 0.98, 0.84), (1.0 - smoothstep(0.06, 0.2, t)) * smoothstep(1.0, 0.35, u));
        float a = body * uK * (0.86 + 0.14 * max(edge, core)) * mix(1.0, 0.7, smoothstep(0.5, 1.0, t));
        if (a < 0.004) discard;
        gl_FragColor = vec4(col * mix(0.86, 1.0, vNear), min(1.0, a * (1.0 + 0.3 * uHot)));
      }`
  })
}

function ringStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...over,
    uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uLine: { value: 0.03 }, uWash: { value: FLAME.wash }, uLow: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; varying float vDeep; void main() { vUv = uv; vec4 at = modelViewMatrix * vec4(position, 1.0); vDeep = (at.z - (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z) / max(length(modelViewMatrix[0].xyz) * 0.5, 1e-4); gl_Position = projectionMatrix * at; }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uK; uniform float uLine; uniform float uWash; uniform float uLow;
      varying vec2 vUv; varying float vDeep;
      ${NOISE}
      void main() {
        vec2 p = (vUv - 0.5) * 3.6;
        float r = length(p);
        float ang = atan(p.y, p.x);
        float lick = fbm(vec2(cos(ang), sin(ang)) * 4.0 + uTime * vec2(0.7, -1.3));
        float d = r - (1.0 + 0.03 * (lick - 0.5));
        float near = clamp(0.5 + 0.9 * vDeep, 0.0, 1.0);
        float wide = uLine * mix(0.75, 1.6, near);
        float band = exp(-pow(d / wide, 2.0)) * mix(0.55, 1.0, near);
        float hot = exp(-pow(d / (wide * 0.3), 2.0)) * near;
        float spill = exp(-max(d, 0.0) / (uLine * 2.6)) * step(0.0, d) * 0.6 * smoothstep(1.45, 1.05, r);
        float wash = exp(-pow(max(-d, 0.0) / 0.3, 2.0)) * step(d, 0.0) * uWash;
        float light = exp(-pow(r / 0.8, 2.0)) * 0.34;
        band *= 1.0 - 0.6 * uLow; hot *= 1.0 - 0.6 * uLow; spill *= 1.0 - uLow;
        float a = min(1.0, max(band, max(spill, mix(wash, light, uLow)))) * uK;
        if (a < 0.004) discard;
        vec3 col = mix(mix(vec3(1.0, 0.42, 0.03), vec3(1.0, 0.8, 0.46), uLow), vec3(1.0, 0.68, 0.1), band);
        col = mix(col, vec3(1.0, 0.95, 0.72), clamp(hot, 0.0, 1.0));
        gl_FragColor = vec4(col, a);
      }`
  })
}

function glowStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...over,
    uniforms: { uK: { value: 0 }, uFlash: { value: 0 }, uMid: { value: new THREE.Vector3() }, uSize: { value: new THREE.Vector2(1, 1) }, uBack: { value: 1 } },
    vertexShader: /* glsl */ `
      uniform vec3 uMid; uniform vec2 uSize; uniform float uBack;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        float s = length(modelMatrix[0].xyz);
        vec3 high = normalize(modelMatrix[2].xyz);
        vec3 midW = (modelMatrix * vec4(uMid, 1.0)).xyz;
        vec3 away = midW - cameraPosition;
        away = normalize(away - high * dot(away, high) + vec3(1e-4));
        vec4 c = viewMatrix * vec4(midW + away * uBack * s, 1.0);
        vec2 up = normalize((viewMatrix * vec4(high, 0.0)).xy + vec2(0.0, 0.3));
        vec2 at = vec2(up.y, -up.x) * (position.x * uSize.x) + up * ((position.y - 0.12) * uSize.y);
        gl_Position = projectionMatrix * (c + vec4(at * s, 0.0, 0.0));
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform float uFlash;
      varying vec2 vUv;
      void main() {
        float x = (vUv.x - 0.5) * 2.0;
        float y = (vUv.y - 0.12) / 0.88;
        float across = exp(-x * x * mix(3.0, 2.4, uFlash)) * smoothstep(1.0, 0.6, abs(x));
        float up = y < 0.0 ? smoothstep(-0.136, 0.0, y) : pow(max(0.0, 1.0 - y), 0.8);
        float a = across * up * min(1.0, uK + uFlash);
        if (a < 0.004) discard;
        vec3 col = mix(mix(vec3(1.0, 0.5, 0.06), vec3(1.0, 0.72, 0.2), clamp(across * up, 0.0, 1.0)), vec3(1.0, 0.97, 0.85), clamp(across * up * uFlash, 0.0, 1.0));
        gl_FragColor = vec4(col, min(1.0, a));
      }`
  })
}

// The aura: one tall card of flame behind the figure, a closed flame in flat tones: red orange at its toothed edge, gold inside, pale gold nearest the figure. `body`: how many figure heights a second its teeth climb, and how far the large and the small teeth stand out. `shell`: how strong the bright line of the card in front is. Its streaks stream up its whole height in about seven frames.
function columnStuff(front: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...over,
    uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uMid: { value: new THREE.Vector3() }, uSize: { value: new THREE.Vector2(1, 1) }, uBack: { value: 1 }, uHeart: { value: 0.33 }, uWide: { value: 0.3 }, uLanes: { value: FLAME.streaks[0] + (front ? 2 : 0) }, uRuns: { value: SCENE.fps / FLAME.streaks[1] }, uFront: { value: front ? 1 : 0 }, uBeat: { value: 0 }, uBody: { value: new THREE.Vector3(...FLAME.body) }, uShell: { value: FLAME.shell }, uArc: { value: SCENE.fps / FLAME.arc } },
    vertexShader: /* glsl */ `
      uniform vec3 uMid; uniform vec2 uSize; uniform float uBack;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        float s = length(modelMatrix[0].xyz);
        vec3 high = normalize(modelMatrix[2].xyz);
        vec3 midW = (modelMatrix * vec4(uMid, 1.0)).xyz;
        vec3 away = midW - cameraPosition;
        away = normalize(away - high * dot(away, high) + vec3(1e-4));
        vec4 c = viewMatrix * vec4(midW + away * uBack * s, 1.0);
        vec2 up = normalize((viewMatrix * vec4(high, 0.0)).xy + vec2(0.0, 0.3));
        vec2 at = vec2(up.y, -up.x) * (position.x * uSize.x) + up * ((position.y - 0.05) * uSize.y);
        gl_Position = projectionMatrix * (c + vec4(at * s, 0.0, 0.0));
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uK; uniform float uHeart; uniform float uWide; uniform float uLanes; uniform float uRuns; uniform float uFront; uniform float uBeat; uniform float uArc; uniform vec3 uBody; uniform float uShell;
      varying vec2 vUv;
      ${NOISE}
      float tooth(float au, float yh, float s, float n, float seed) {
        float v = yh * n - au * 1.1 - s * n * uBody.x + seed * 3.7;
        return pow(fract(v), 1.5) * mix(0.3, 1.0, h21(vec2(floor(v), seed + 2.0)));
      }
      float lick(float xs, float yy, float u, float s, float lanes, float seed) {
        float lu = (xs * (1.0 - 0.1 * uBeat) * 0.5 + 0.5) * lanes;
        float lane = floor(lu) + seed + 31.0 * uFront;
        float lx = fract(lu) * 2.0 - 1.0;
        float r1 = h21(vec2(lane, 3.7));
        float r2 = h21(vec2(lane, 9.1));
        float many = mix(1.5, 2.5, r1);
        float v = yy * many - s * uRuns * many * mix(0.85, 1.15, r2) + r1 * 7.0;
        float id = floor(v);
        float rr = h21(vec2(lane * 7.0 + 1.0, id));
        float qq = fract(v) / mix(0.7, 1.0, rr);
        float shape = pow(max(1.0 - qq, 0.0), 0.7) * smoothstep(0.0, 0.1, qq) * mix(1.0, 0.55, yy) * smoothstep(0.0, 0.3, 1.0 - abs(u) + (rr - 0.5) * 0.3);
        float off = (h21(vec2(id, lane + 2.0)) - 0.5) * 0.1;
        float wig = (vn(vec2(yy * 9.0 - s * 20.0, lane * 3.1)) - 0.5) * 0.2;
        float d = abs(lx - off - wig * qq) / max(shape * mix(0.6, 0.85, rr) * (1.0 - 0.62 * uFront), 1e-3);
        float f = (1.0 - d) * step(qq, 1.0) * step(abs(u), 1.0);
        return f * mix(1.0, step(0.4, h21(vec2(id + 4.0, lane))) * (1.0 - smoothstep(uHeart * 0.45, uHeart * 0.95, yy)), uFront);
      }
      void main() {
        float x = (vUv.x - 0.5) * 2.0;
        float y = (vUv.y - 0.05) / 0.95;
        float yy = max(y, 0.0);
        float s = uTime;
        float one = uHeart;
        float w = (0.5 + 0.42 * exp(-pow(yy / (one * 0.45), 2.0))) * pow(max(1.0 - yy, 0.0), 0.4) * (1.0 + 0.22 * uBeat * (1.0 - yy));
        float sway = (fbm(vec2(yy * 1.3 - s * 5.0, 3.0)) - 0.5) * 0.3 * yy;
        float u = (x - sway) / max(w, 1e-3);
        float yh = yy / one;
        float run = uRuns * 0.33 / max(one, 1e-3);
        float torn = fbm(vec2(x * 3.0 + 2.0, yh * 1.5 - s * run * 1.5));
        float fine = fbm(vec2(x * 10.0, yh * 5.0 - s * run * 5.0));
        float t = abs(u) + (torn - 0.5) * (0.55 + 0.9 * yy) + (fine - 0.5) * 0.2;
        float ws = uWide * 0.8 * (1.0 + 0.45 * exp(-pow(yh / 0.3, 2.0))) * pow(max(1.0 - yh / 1.45, 0.0), 0.45) * (1.0 + 0.25 * uBeat);
        float rip = fbm(vec2(sign(x) * 5.0 + 2.0 + x * 2.0, yh * 2.2 - s * run * 2.2));
        float t2 = abs(x - sway) / max(ws, 1e-3) + (rip - 0.5) * (0.5 + 0.5 * yh) + (fine - 0.5) * 0.3;
        float f = max(lick(x - sway, yy, u, s, uLanes, 0.0), lick(x - sway + 0.13, yy, u, s * 0.9, uLanes * 0.62, 17.0) * (1.0 - uFront)) * mix(1.0 - smoothstep(1.0, 1.3, t), 1.0 - smoothstep(0.7, 0.95, t2), uFront);
        float c1 = smoothstep(0.3, 0.34, f - 0.2 * yy);
        float c2 = smoothstep(0.58, 0.62, f - 0.3 * yy);
        vec3 col = mix(vec3(1.0, 0.84, 0.4), vec3(1.0, 0.52, 0.05), smoothstep(0.0, 0.4, t));
        col = mix(col, vec3(0.93, 0.24, 0.02), smoothstep(0.55, 0.98, t));
        col = mix(col, vec3(1.0, 0.72, 0.18), c1);
        col = mix(col, vec3(1.0, 0.9, 0.5), c2);
        float a = smoothstep(0.0, 0.05, f) * mix(0.95, 0.6, smoothstep(0.3, 1.0, t)) * mix(1.0, 0.82, smoothstep(0.4, 1.0, yy)) * uK * step(0.0, y);
        if (uFront < 0.5) {
          float n = fbm(vec2(x * 6.0 + 11.0, yy * 2.2 - s * 27.0));
          float spike = fbm(vec2(x * 5.0 + 3.0, yy * 2.0 - s * 12.0));
          float side = sign(x - sway);
          float lk = uBody.y * tooth(abs(u), yh, s, 1.6, side + 2.0) + uBody.z * tooth(abs(u), yh, s * 1.3, 4.1, side + 8.0);
          float d = abs(u) * 1.3 + (torn - 0.5) * (0.3 + 0.5 * yy) + (fine - 0.5) * 0.1 - lk * (0.5 + yy);
          float whole = 1.0 - smoothstep(0.97, 1.0, d);
          float rim = 1.0 - smoothstep(0.8, 0.83, d + (fine - 0.5) * 0.1);
          float gold = 1.0 - smoothstep(0.58, 0.61, d + (n - 0.5) * 0.22);
          float pale = 1.0 - smoothstep(0.3, 0.33, d + (spike - 0.5) * 0.3);
          float white = 1.0 - smoothstep(0.94, 1.0, pow(d / 0.3, 2.0) + pow((yh - 0.45) / 0.95, 2.0) - lk * 0.9 + (spike - 0.5) * 0.4);
          float fleck = step(0.66, fbm(vec2(x * 7.0 + 3.0, yh * 2.4 - s * uBody.x * 2.4))) * step(1.0, d) * (1.0 - smoothstep(1.0, 1.5, d));
          col = vec3(0.9, 0.22, 0.02);
          col = mix(col, vec3(1.0, 0.48, 0.05), rim);
          col = mix(col, vec3(1.0, 0.68, 0.14), gold);
          col = mix(col, vec3(1.0, 0.76, 0.24), c2 * gold * 0.7);
          col = mix(col, vec3(1.0, 0.79, 0.3), pale);
          col = mix(col, vec3(1.0, 0.89, 0.55), white);
          a = max(whole * mix(0.8, 0.94, gold), fleck * 0.85) * uK * step(0.0, y);
        }
        if (uFront > 0.5) {
          float in1 = 1.0 - step(1.0, t2);
          float brk = smoothstep(0.32, 0.5, fbm(vec2(sign(x) * 3.0 + 1.0, yh * 3.5 - s * run * 3.5)));
          float dl = abs(t2 - 0.9) / max(fwidth(t2), 1e-4);
          float sane = step(fwidth(t2), 0.15) * (1.0 - step(1.3, t2));
          float line = (1.0 - smoothstep(4.0, 8.0, dl)) * brk * sane;
          float hard = (1.0 - smoothstep(1.5, 3.0, dl)) * brk * sane;
          float veil = in1 * 0.035;
          vec3 shell = mix(vec3(1.0, 0.5, 0.05), vec3(1.0, 0.74, 0.2), line);
          shell = mix(shell, vec3(1.0, 0.95, 0.7), hard);
          float sa = max(veil, max(0.75 * line, hard) * uShell) * uK * step(0.0, y);
          col = mix(shell, col, step(sa, a));
          a = max(a, sa);
          float jump = floor(s * uArc);
          float lit = step(0.45, h21(vec2(jump, 5.0)));
          float field = fbm(vec2(x / max(uWide, 1e-3) * 1.3, yh * 2.6) + jump * 7.31);
          float arc = smoothstep(0.016, 0.004, abs(field - 0.5)) * smoothstep(0.35, 0.6, t2) * (1.0 - smoothstep(1.05, 1.3, t2)) * step(0.5, fbm(vec2(x * 3.0 + jump * 3.1, yh * 1.7))) * lit * uK * step(0.0, y);
          col = mix(col, vec3(0.86, 0.93, 1.0), arc);
          a = max(a, arc);
        }
        if (a < 0.004) discard;
        gl_FragColor = vec4(col, min(1.0, a));
      }`
  })
}

// The rings a pulse throws along the floor: a torn band of fire with dust behind it, four at most at one time.
function shockStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    ...over,
    uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uRun: { value: new THREE.Vector4(-1, -1, -1, -1) }, uFrom: { value: 0.2 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uK; uniform vec4 uRun; uniform float uFrom;
      varying vec2 vUv;
      ${NOISE}
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        float ang = atan(p.y, p.x);
        vec2 round = vec2(cos(ang), sin(ang));
        vec4 fire = vec4(0.0);
        float dust = 0.0;
        for (int i = 0; i < 4; i++) {
          float run = uRun[i];
          if (run < 0.0) continue;
          float out1 = 1.0 - pow(1.0 - run, 2.4);
          float at = mix(uFrom, 0.96, out1);
          float tear = fbm(round * 5.0 + vec2(float(i) * 7.0, uTime * 3.0));
          float d = r - at - 0.05 * (tear - 0.5);
          float wide = mix(0.035, 0.07, run);
          float band = smoothstep(wide, wide * 0.55, abs(d)) * step(0.3, tear + 0.25 * (1.0 - run));
          float hot = smoothstep(wide * 0.5, 0.0, abs(d));
          float fade = 1.0 - smoothstep(0.55, 1.0, run);
          vec3 c = mix(mix(vec3(0.98, 0.36, 0.02), vec3(1.0, 0.68, 0.1), hot), vec3(1.0, 0.94, 0.66), hot * hot * (1.0 - run));
          float a = band * fade;
          fire = vec4(mix(fire.rgb, c, a), max(fire.a, a));
          float cloud = fbm(round * 3.0 * (1.0 + r) + vec2(float(i) * 3.0 + 1.7, r * 6.0 - uTime * 1.5));
          dust = max(dust, smoothstep(0.0, -0.22, d) * smoothstep(-0.34, -0.1, d) * (0.35 + 0.65 * cloud) * (1.0 - smoothstep(0.4, 1.0, run)) * 0.55);
        }
        vec3 col = mix(vec3(0.62, 0.5, 0.36), fire.rgb, fire.a);
        float a = max(fire.a, dust) * uK;
        if (a < 0.004) discard;
        gl_FragColor = vec4(col, a);
      }`
  })
}

export interface Flame { object: THREE.Object3D; apply(p: StandPose, time: number, mid: readonly [number, number, number], edge?: readonly number[]): void; dispose(): void }

export function makeFlame(): Flame {
  const object = new THREE.Group()
  const n = FLAME.tongues + FLAME.small
  const geo = new THREE.InstancedBufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const foot = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)
  const shape = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage)
  geo.setAttribute('aFoot', foot)
  geo.setAttribute('aShape', shape)
  geo.instanceCount = n
  const tongueMat = tongueStuff()
  const tongues = new THREE.Mesh(geo, tongueMat)
  const wispGeo = new THREE.InstancedBufferGeometry()
  wispGeo.setAttribute('position', geo.getAttribute('position'))
  wispGeo.setAttribute('uv', geo.getAttribute('uv'))
  wispGeo.setIndex(geo.getIndex())
  const wispFoot = new THREE.InstancedBufferAttribute(new Float32Array(FLAME.wisps * 3), 3).setUsage(THREE.DynamicDrawUsage)
  const wispShape = new THREE.InstancedBufferAttribute(new Float32Array(FLAME.wisps * 4), 4).setUsage(THREE.DynamicDrawUsage)
  wispGeo.setAttribute('aFoot', wispFoot)
  wispGeo.setAttribute('aShape', wispShape)
  wispGeo.instanceCount = 0
  const wispMat = tongueStuff()
  wispMat.uniforms.uWisp!.value = 1
  const wisps = new THREE.Mesh(wispGeo, wispMat)
  const ringGeo = new THREE.PlaneGeometry(1, 1)
  const ringMat = ringStuff()
  const ring = new THREE.Mesh(ringGeo, ringMat)
  const glowMat = glowStuff()
  const columnMat = columnStuff(false)
  const frontMat = columnStuff(true)
  const shockMat = shockStuff()
  const shock = new THREE.Mesh(ringGeo, shockMat)
  const trailMat = new THREE.ShaderMaterial({
    ...over,
    uniforms: { uK: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uK; varying vec2 vUv;
      void main() {
        float v = (vUv.y - 0.5) * 2.0;
        float a = pow(vUv.x, 1.4) * exp(-v * v * 5.0) * uK;
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(vec3(2.0, 1.1, 0.16), vec3(2.6, 2.3, 1.5), exp(-v * v * 30.0) * vUv.x), a);
      }`
  })
  const trail = new THREE.Mesh(ringGeo, trailMat)
  const glossMat = [1, -1].map((side) => new THREE.ShaderMaterial({
    ...over, depthTest: false, blending: THREE.AdditiveBlending,
    uniforms: { uK: { value: 0 }, uSize: { value: FLAME.gloss[0] }, uSide: { value: side } },
    vertexShader: /* glsl */ `uniform float uSize; varying vec2 vUv; void main() { vUv = uv; vec4 at = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); at.xy += (uv - 0.5) * uSize * length(modelViewMatrix[0].xyz); gl_Position = projectionMatrix * at; }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform float uSide; varying vec2 vUv;
      void main() {
        vec2 q = (vUv - 0.5) * 2.0;
        q.x *= uSide;
        q = vec2(q.x * 0.82 + q.y * 0.57, (q.y * 0.82 - q.x * 0.57) * 2.6);
        float a = exp(-dot(q, q) * 5.0) * uK;
        if (a < 0.004) discard;
        gl_FragColor = vec4(1.0, 0.62, 0.2, a);
      }`
  }))
  const gloss = glossMat.map((m) => new THREE.Mesh(ringGeo, m))
  const cardGeo = new THREE.BufferGeometry()
  cardGeo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3))
  cardGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2))
  cardGeo.setIndex([0, 1, 2, 0, 2, 3])
  const glow = new THREE.Mesh(cardGeo, glowMat)
  const column = new THREE.Mesh(cardGeo, columnMat)
  const front = new THREE.Mesh(cardGeo, frontMat)
  for (const [m, order] of [[column, 6.3], [front, 8.5], [shock, 8.1], [glow, 6.4], [wisps, 6.6], [ring, 8.2], [trail, 8.3], [tongues, 8.6], [gloss[0]!, 8.4], [gloss[1]!, 8.4]] as const) {
    m.frustumCulled = false
    m.castShadow = false
    m.receiveShadow = false
    m.renderOrder = order
    m.userData.order = order
    object.add(m)
  }
  object.visible = false
  return {
    object,
    apply(p, time, mid, edge) {
      const f = p.flame
      object.visible = f !== undefined && f.k > 0.01
      if (!f || !object.visible) return
      const big = p.scale ?? 1
      const flat = 1 - Math.min(1, p.legs)
      const r = (FLAME.r + (FLAME.stand - FLAME.r) * (1 - flat)) * (0.55 + 0.45 * Math.min(1, f.grown))
      const back = f.back
      const bx = mid[0] * flat
      const by = mid[1] * flat
      const z = back ? (0.9 + (p.floor ?? 0) - p.ground) / big : 0.9 / big + mid[2] * flat
      const cx = bx + (back ? back[0] / big : 0)
      const cy = by - (back ? back[1] / big : 0)
      const long = Math.hypot(bx - cx, by - cy)
      trail.visible = back !== undefined && long > 6
      if (trail.visible) {
        trail.position.set((bx + cx) / 2, (by + cy) / 2, (0.5 + (p.floor ?? 0) - p.ground) / big)
        trail.rotation.set(0, 0, Math.atan2(by - cy, bx - cx))
        trail.scale.set(long, FLAME.trail, 1)
        trailMat.uniforms.uK!.value = Math.min(1, long / 30)
      }
      const k = Math.min(1, f.k)
      const high = (0.35 + 0.65 * k) * (1 + FLAME.burst * f.burst) * (0.55 + 0.45 * p.rise)
      const fa = foot.array as Float32Array
      const sa = shape.array as Float32Array
      for (let j = 0; j < n; j++) {
        const small = j >= FLAME.tongues
        const of = small ? FLAME.small : FLAME.tongues
        const i = small ? j - FLAME.tongues : j
        const seed = hash01(i, small ? 2 : 1, FLAME.seed)
        const pick = hash01(i, small ? 4 : 3, FLAME.seed)
        const ph = ((i + 0.7 * (seed - 0.5)) / of) * Math.PI * 2 + (small ? 0.4 : 0)
        const off = small ? 1 : 1 + 0.07 * (pick - 0.5)
        fa[j * 3] = cx + Math.cos(ph) * r * off
        fa[j * 3 + 1] = cy + Math.sin(ph) * r * off
        fa[j * 3 + 2] = z
        const tall = small ? FLAME.low[pick > 0.66 ? 0 : pick > 0.33 ? 1 : 2] * (0.9 + 0.2 * hash01(i, 9, FLAME.seed)) : FLAME.tall[pick > 0.74 ? 0 : pick > 0.4 ? 1 : 2] * (0.88 + 0.24 * hash01(i, 9, FLAME.seed))
        sa[j * 4] = small ? tall * 2.3 * (0.85 + 0.3 * hash01(i, 8, FLAME.seed)) : (0.45 + 0.55 * Math.min(1, tall / 60)) * (0.75 + 0.9 * hash01(i, 7, FLAME.seed)) * FLAME.wide * (1 + 0.9 * f.burst)
        sa[j * 4 + 1] = tall * high
        sa[j * 4 + 2] = seed + (small ? 0.37 : 0.61)
        sa[j * 4 + 3] = (hash01(i, 5, FLAME.seed) < 0.5 ? -1 : 1) * (0.5 + 0.5 * hash01(i, 6, FLAME.seed))
      }
      foot.needsUpdate = true
      shape.needsUpdate = true
      const u = tongueMat.uniforms
      u.uTime!.value = time
      u.uK!.value = k
      u.uHot!.value = Math.min(1, f.burst)
      ;(u.uMid!.value as THREE.Vector3).set(cx, cy, z)
      u.uR!.value = r
      u.uShin!.value = FLAME.shin * high
      u.uSmall!.value = 26 * high
      u.uFlat!.value = flat
      const low = f.low ?? 0
      const air = low * Math.min(1, Math.max(0, Math.min(p.feet[0][1], p.feet[1][1]) / FLAME.air))
      u.uLow!.value = low
      u.uK!.value = k * (1 - air)
      const lit = edge && flat < 0.5 ? Math.min(FLAME.wisps, Math.floor(edge.length / 3)) : 0
      wisps.visible = lit > 0
      wispGeo.instanceCount = lit
      if (lit > 0) {
        const wf = wispFoot.array as Float32Array
        const ws = wispShape.array as Float32Array
        for (let j = 0; j < lit; j++) {
          wf[j * 3] = edge![j * 3]!
          wf[j * 3 + 1] = edge![j * 3 + 1]!
          wf[j * 3 + 2] = edge![j * 3 + 2]!
          ws[j * 4] = FLAME.wisp[2] * (0.8 + 0.5 * hash01(j, 11, FLAME.seed))
          ws[j * 4 + 1] = (FLAME.wisp[0] + (FLAME.wisp[1] - FLAME.wisp[0]) * hash01(j, 12, FLAME.seed)) * (0.4 + 0.6 * k) * (1 - flat)
          ws[j * 4 + 2] = hash01(j, 13, FLAME.seed) + 0.83
          ws[j * 4 + 3] = (hash01(j, 14, FLAME.seed) < 0.5 ? -1 : 1) * (0.4 + 0.6 * hash01(j, 15, FLAME.seed))
        }
        wispFoot.needsUpdate = true
        wispShape.needsUpdate = true
        const w = wispMat.uniforms
        w.uTime!.value = time
        w.uK!.value = k
        w.uHot!.value = Math.min(1, f.burst)
        ;(w.uMid!.value as THREE.Vector3).set(cx, cy, z)
        w.uR!.value = r
      }
      ring.position.set(cx, cy, z - 0.2 / big)
      ring.scale.set(3.6 * r, 3.6 * r, 1)
      ringMat.uniforms.uTime!.value = time
      ringMat.uniforms.uK!.value = Math.min(1, k * 1.15) * (1 - air)
      ringMat.uniforms.uLow!.value = low
      ringMat.uniforms.uLine!.value = FLAME.line / r
      const flash = f.flash ?? 0
      const t = tilt(p)
      for (let i = 0; i < 2; i++) {
        const h = p.hands[i]!
        const y = h[1] + FLAME.gloss[2]
        gloss[i]!.visible = FLAME.gloss[1] > 0 && flat < 0.5 && p.arms > 0.6
        gloss[i]!.position.set(h[0] + Math.sign(h[0]) * FLAME.gloss[3], y * Math.cos(t) - h[2] * Math.sin(t), y * Math.sin(t) + h[2] * Math.cos(t))
        glossMat[i]!.uniforms.uK!.value = FLAME.gloss[1] * k * (1 - flat) * Math.min(1, p.arms)
      }
      glow.visible = flat < 0.98
      const g = glowMat.uniforms
      g.uK!.value = FLAME.glow[1] * k * (1 - flat)
      g.uFlash!.value = flash * (1 - flat)
      ;(g.uMid!.value as THREE.Vector3).set(cx, cy, z)
      ;(g.uSize!.value as THREE.Vector2).set(r * (4.4 + 1.2 * flash), STAND.tip[1] * FLAME.glow[0] * (1 + 0.25 * flash))
      g.uBack!.value = r * 1.2
      const tall = (f.column ?? 0) * (1 - flat)
      column.visible = tall > 0.02
      front.visible = column.visible
      const beat = (f.rings ?? []).reduce((m, v) => Math.max(m, v >= 0 ? (1 - v) * (1 - v) : 0), 0)
      for (const [c, back] of [[columnMat.uniforms, 1.5], [frontMat.uniforms, -1.2]] as const) {
        if (!column.visible) break
        c.uTime!.value = time
        c.uBeat!.value = beat
        c.uK!.value = Math.min(1, k * 1.2)
        ;(c.uMid!.value as THREE.Vector3).set(cx, cy, z)
        const wide = r * FLAME.column[0] * (1 + FLAME.column[1] * tall)
        ;(c.uSize!.value as THREE.Vector2).set(wide, (STAND.tip[1] * tall * FLAME.column[2]) / 0.95)
        c.uWide!.value = (r * FLAME.column[3]) / (wide * 0.5)
        c.uBack!.value = r * back
        c.uHeart!.value = 1 / Math.max(1, tall * FLAME.column[2])
      }
      const runs = f.rings
      shock.visible = runs !== undefined && runs.some((v) => v >= 0)
      if (shock.visible) {
        const reach = FLAME.shock / big
        shock.position.set(cx, cy, z + 0.1 / big)
        shock.scale.set(2 * (r + reach), 2 * (r + reach), 1)
        shockMat.uniforms.uTime!.value = time
        shockMat.uniforms.uK!.value = 1
        shockMat.uniforms.uFrom!.value = r / (r + reach)
        ;(shockMat.uniforms.uRun!.value as THREE.Vector4).set(runs![0] ?? -1, runs![1] ?? -1, runs![2] ?? -1, runs![3] ?? -1)
      }
    },
    dispose() {
      geo.dispose()
      tongueMat.dispose()
      wispGeo.dispose()
      wispMat.dispose()
      ringGeo.dispose()
      ringMat.dispose()
      glowMat.dispose()
      columnMat.dispose()
      frontMat.dispose()
      shockMat.dispose()
      trailMat.dispose()
      for (const m of glossMat) m.dispose()
      cardGeo.dispose()
    }
  }
}
