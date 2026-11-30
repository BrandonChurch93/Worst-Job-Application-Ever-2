// The look of the cracks of the charge: fissures. A dark core that tapers to nothing at its tip, a pale chipped lip on one side, a few strong main cracks with short side cracks.
// Lines are in the ground's own frame, px from the point under the feet, y up. Where the plates of the crater lie is the caller's: it hands over its rays.
import * as THREE from 'three'
import { hash01 } from '../../core/random'

// kind: 0 a crack, 1 a seam of the crushed middle, 2 a seam between the lifted plates (gone when they have settled). run: one number for a whole crack. lip: the side its lip is on (1 left of its way, -1 right, 0 none).
export interface Seg { x0: number; y0: number; x1: number; y1: number; d0: number; d1: number; w: number; w1: number; seed: number; kind: number; run: number; lip: number }

export interface Web { seed: number; rays: number; reach: readonly [number, number]; rayAt: (i: number) => number; coreAt: (i: number) => number; midAt: (i: number) => number; whole: (i: number) => boolean; split: number }

export const FISSURE = {
  mains: 5, // of the rays, spread round the middle: the strong cracks
  main: [3.1, 3.7] as const, // px wide at the root of a main crack: the close view of the last scene shows 2 px to the px, so 3 to 8 px there with the ragged edge
  long: [0.62, 1] as const, // share of the far reach a main crack runs
  minor: [2, 2.5] as const, // px wide at the root of the rays between them
  short: [30, 62] as const, // px those run
  side: { first: [30, 52] as const, every: [46, 80] as const, long: [24, 60] as const, share: 0.58, turn: [0.6, 1.1] as const },
  seam: [1.7, 2.2] as const, // px wide, the seams of the middle
  split: 2.6, // px wide, the seam across the middle
  plate: [1.5, 2] as const, // px wide, the seams between lifted plates
  light: [-0.5, 0.866] as const, // the way the light comes from: the lip is on the side that faces it
  tip: 0.5, // share of the open reach over which a crack thins to its tip
  lift: 0.4 // px over the ground
} as const

export function fissureLines(web: Web): Seg[] {
  const out: Seg[] = []
  const h = (a: number, b: number): number => hash01(web.seed + 17, a, b)
  const pick = (r: readonly [number, number], u: number): number => r[0] + (r[1] - r[0]) * u
  const lipOf = (a: number): number => (-Math.sin(a) * FISSURE.light[0] + Math.cos(a) * FISSURE.light[1] >= 0 ? 1 : -1)
  let n = 0
  let runs = 0
  const run = (x: number, y: number, a: number, d: number, len: number, w: number, main: boolean): void => {
    const id = ++runs
    const lip = lipOf(a)
    const home0 = a
    let home = a
    let left = len
    let gone = 0
    let next = main ? pick(FISSURE.side.first, h(id, 20)) : Infinity
    let turnTo = h(id, 21) < 0.5 ? -1 : 1
    while (left > 0) {
      const k = n++
      let step = Math.min(left, 13 + 20 * h(k, 1))
      if (left - step < 7) step = left
      const big = h(k, 2) < 0.16
      const kink = gone === 0 ? 0 : big ? (h(k, 8) < 0.5 ? -1 : 1) * (0.28 + 0.34 * h(k, 9)) : (h(k, 8) - 0.5) * 0.4
      a += kink
      home += kink * (big ? 0.6 : 0.25)
      home += (home0 - home) * 0.2
      a += (home - a) * 0.16
      const x1 = x + Math.cos(a) * step
      const y1 = y + Math.sin(a) * step
      const here = w * Math.pow(left / len, 0.9)
      const there = w * Math.pow(Math.max(0, left - step) / len, 0.9)
      out.push({ x0: x, y0: y, x1, y1, d0: d, d1: d + step, w: here, w1: there, seed: h(k, 3), kind: 0, run: id, lip })
      x = x1
      y = y1
      d += step
      gone += step
      left -= step
      if (gone >= next && left > 18) {
        const turn = a + turnTo * pick(FISSURE.side.turn, h(k, 6))
        run(x, y, turn, d, pick(FISSURE.side.long, h(k, 7)), there * FISSURE.side.share, false)
        turnTo = -turnTo
        next = gone + pick(FISSURE.side.every, h(k, 5))
      }
    }
  }
  const spot = (a: number, r: number): [number, number] => [Math.cos(a) * r, Math.sin(a) * r]
  const edge = (a: [number, number], b: [number, number], d: number, w: number, seed: number, kind: number): void => {
    const way = Math.atan2(b[1] - a[1], b[0] - a[0])
    out.push({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], d0: d - 6, d1: d + 6, w, w1: w, seed, kind, run: ++runs, lip: kind === 1 ? lipOf(way) : 0 })
  }
  const mains = new Set(Array.from({ length: FISSURE.mains }, (_, k) => Math.floor((k * web.rays) / FISSURE.mains)))
  for (let i = 0; i < web.rays; i++) {
    const a = web.rayAt(i)
    const from = web.coreAt(i)
    const main = mains.has(i)
    const len = main ? web.reach[1] * pick(FISSURE.long, h(i, 12)) - from : pick(FISSURE.short, h(i, 12))
    run(Math.cos(a) * from, Math.sin(a) * from, a, from, len, pick(main ? FISSURE.main : FISSURE.minor, h(i, 13)), main)
    const b = i + 1 < web.rays ? web.rayAt(i + 1) : web.rayAt(0) + Math.PI * 2
    edge(spot(a, from), spot(b, web.coreAt(i + 1)), from, pick(FISSURE.seam, h(i, 14)), h(i, 41), 1)
    if (!web.whole(i)) edge(spot(a, web.midAt(i)), spot(b, web.midAt(i + 1)), web.midAt(i), pick(FISSURE.plate, h(i, 15)), h(i, 42), 2)
  }
  edge(spot(web.rayAt(0), web.coreAt(0)), spot(web.rayAt(web.split), web.coreAt(web.split)), 6, FISSURE.split, 0.37, 1)
  return out
}

const NOISE = /* glsl */ `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
void over(inout vec3 c, inout float a, vec3 top, float ta) { float na = ta + a * (1.0 - ta); c = (top * ta + c * a * (1.0 - ta)) / max(na, 0.0001); a = na; }
`

// uReach: px of path from the middle that have opened. uGlow: the light inside. uRoom: the room's own light, 1 in daylight. uOld: 0 to 1, the plates have settled. uCold: the light is the beam's, not the ball's. uThin is read by nobody now and stays for the caller.
function stuff(wide: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { uReach: { value: 0 }, uGlow: { value: 0 }, uTime: { value: 0 }, uWide: { value: wide }, uRoom: { value: 1 }, uThin: { value: 0 }, uOld: { value: 0 }, uCold: { value: 0 }, uTip: { value: FISSURE.tip } },
    vertexShader: /* glsl */ `
      attribute vec4 aSeg; attribute vec4 aMore; varying vec2 vUv; varying vec4 vSeg; varying vec4 vMore; varying float vLean;
      void main() {
        vUv = uv; vSeg = aSeg; vMore = aMore;
        mat4 mm = modelMatrix * instanceMatrix;
        vec4 w = mm * vec4(position, 1.0);
        vec3 side = normalize((mm * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
        vec3 up = normalize((modelMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz);
        vec3 v = cameraPosition - w.xyz;
        vLean = dot(v, side) / max(dot(v, up), 0.14 * length(v));
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uReach; uniform float uGlow; uniform float uTime; uniform float uWide; uniform float uRoom; uniform float uOld; uniform float uCold; uniform float uTip;
      varying vec2 vUv; varying vec4 vSeg; varying vec4 vMore; varying float vLean;
      ${NOISE}
      void main() {
        float d = mix(vSeg.x, vSeg.y, vUv.x);
        float open = clamp((uReach - d) / (uTip * uReach + 1.0), 0.0, 1.0);
        float keep = 1.0 - step(1.5, vMore.y) * uOld;
        if (open * keep < 0.004) discard;
        float along = vUv.x * vMore.w;
        float ends = smoothstep(0.0, 3.0, along) * smoothstep(0.0, 3.0, vMore.w - along);
        float px = max(fwidth(vUv.y) * uWide, 0.02);
        float w = mix(vSeg.z, vSeg.w, vUv.x) * pow(open, 0.8) * keep;
        float half_ = 0.5 * w * (0.78 + 0.3 * vn(vec2(d * 0.3, vMore.x * 57.0)));
        float y = (vUv.y - 0.5) * uWide - (vn(vec2(d * 0.17, vMore.x * 91.0)) - 0.5) * 0.9 * w * ends;
        float core = clamp((half_ - abs(y)) / px + 0.5, 0.0, 1.0) * smoothstep(0.0, 1.0, w / px);

        float lean = clamp(abs(vLean), 0.0, 5.0);
        float ys = vLean < 0.0 ? -y : y;
        float deep = 1.2 * w + 1.0;
        float hit = (ys + half_) / max(lean, 0.001);
        float wall = step(hit, deep);
        float u = clamp(hit / deep, 0.0, 1.0);

        float head = smoothstep(uReach - 60.0, uReach - 10.0, d);
        float flick = 0.72 + 0.28 * vn(vec2(d * 0.05 - uTime * 3.0, vSeg.x * 0.37));
        float heat = uGlow * flick * (1.0 + 1.2 * head) * smoothstep(0.3, 2.0, w);
        float on = clamp(heat * 1.3, 0.0, 1.0);
        vec3 gold = mix(vec3(1.0, 0.56, 0.12), vec3(0.55, 0.78, 1.2), uCold);
        vec3 hot = mix(gold, mix(vec3(1.0, 0.9, 0.62), vec3(0.88, 0.96, 1.0), uCold), clamp(heat - 0.7, 0.0, 1.0)) * (0.6 + 0.9 * heat);
        float day = smoothstep(0.5, 1.0, uRoom);
        vec3 dark = vec3(0.012, 0.011, 0.01);
        vec3 pale = mix(mix(vec3(0.3, 0.28, 0.25), vec3(0.21, 0.25, 0.34), uCold), vec3(1.0, 0.98, 0.94), day);
        float bed = mix(smoothstep(half_, 0.3 * half_, abs(y)), 1.0, clamp(heat - 0.4, 0.0, 1.0));
        vec3 side = mix(mix(pale * 0.14, dark, smoothstep(0.0, 0.35, u)), hot * 0.8, u * u * on);
        vec3 inside = mix(mix(dark, hot, on * bed), side, wall);

        float cell = d / 4.5 + vMore.x * 40.0;
        float chip = mix(h21(vec2(floor(cell), 3.0)), h21(vec2(floor(cell) + 1.0, 3.0)), fract(cell));
        float there = step(0.28, h21(vec2(floor(cell / 2.6), 9.0)));
        float lw = (0.6 + 0.6 * w) * (0.25 + 0.95 * chip) * there * smoothstep(0.15, 1.0, w);
        float out_ = y * vMore.z - half_;
        float lip = abs(vMore.z) * clamp(out_ / px + 0.5, 0.0, 1.0) * clamp((lw - out_) / px + 0.5, 0.0, 1.0) * ends * step(0.05, lw);
        vec3 lipC = mix(pale, pale * 0.7, 0.6 * smoothstep(lw - 0.7, lw, out_)) + hot * 0.55 * on;
        float lee = -y * (vMore.z == 0.0 ? 1.0 : vMore.z) - half_;
        float shade = 0.3 * exp(-max(lee, 0.0) / (0.5 + 0.45 * w)) * step(0.0, lee) * smoothstep(0.15, 1.0, w);
        float halo = exp(-y * y / (2.0 * (1.1 * w + 2.0) * (1.1 * w + 2.0))) * clamp(heat, 0.0, 1.0);

        vec3 c = gold * (0.85 + 0.3 * heat);
        float a = 0.26 * halo;
        over(c, a, dark, shade);
        over(c, a, lipC, 0.92 * lip);
        over(c, a, inside, core);
        a *= smoothstep(0.0, 0.08, open) * keep;
        if (a < 0.004) discard;
        gl_FragColor = vec4(c, a);
      }`
  })
}

// One piece of ground for every line, `wide` px across, laid along it. The caller sets the uniforms and where the middle is.
export function fissureMesh(segs: Seg[], wide: number): { crack: THREE.InstancedMesh; crackMat: THREE.ShaderMaterial; crackGeo: THREE.InstancedBufferGeometry } {
  const along = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0)
  const crackGeo = new THREE.InstancedBufferGeometry().copy(along as unknown as THREE.InstancedBufferGeometry)
  along.dispose()
  const crackMat = stuff(wide)
  const crack = new THREE.InstancedMesh(crackGeo, crackMat, segs.length)
  const seg = new Float32Array(segs.length * 4)
  const more = new Float32Array(segs.length * 4)
  const m4 = new THREE.Matrix4()
  segs.forEach((g, k) => {
    const a = Math.atan2(g.y1 - g.y0, g.x1 - g.x0)
    const back = 0.35 * g.w
    const long = Math.hypot(g.x1 - g.x0, g.y1 - g.y0) + back + 0.35 * g.w1
    const c = Math.cos(a)
    const s = Math.sin(a)
    m4.set(c * long, -s * wide, 0, g.x0 - c * back, s * long, c * wide, 0, g.y0 - s * back, 0, 0, 1, FISSURE.lift, 0, 0, 0, 1)
    crack.setMatrixAt(k, m4)
    seg.set([g.d0, g.d1, g.w, g.w1], k * 4)
    more.set([hash01(7, g.run, 3), g.kind, g.lip, long], k * 4)
  })
  crackGeo.setAttribute('aSeg', new THREE.InstancedBufferAttribute(seg, 4))
  crackGeo.setAttribute('aMore', new THREE.InstancedBufferAttribute(more, 4))
  return { crack, crackMat, crackGeo }
}
