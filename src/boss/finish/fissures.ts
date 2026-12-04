// The look of the cracks of the charge: fissures. A dark core of uneven width that tapers to nothing at its tip, a low grey lip in broken pieces on the side that faces the light, a few strong main cracks with short side cracks.
// Lines are in the ground's own frame, px from the point under the feet, y up. Where the plates of the crater lie is the caller's: it hands over its rays.
import * as THREE from 'three'
import { ARENA, PAGE, SEAMS } from '../../arena/layout'
import { hash01 } from '../../core/random'
import { feetFor } from '../../cursor/stand/rig'
import { LAST } from '../tune'

// kind: 0 a crack, 1 a seam of the crushed middle, 2 a seam between the lifted plates (gone when they have settled). run: one number for a whole crack. lip: the side this piece's lip is on (1 left of its way, -1 right, 0 none).
export interface Seg { x0: number; y0: number; x1: number; y1: number; d0: number; d1: number; w: number; w1: number; seed: number; kind: number; run: number; lip: number }

// The floor the cracks run over, in their own frame. rim: px to the foot of the nearest rim of a trench of the arena, 0 and below on the rim and in the trench.
export interface Floor { rim: (x: number, y: number) => number }

export interface Web { seed: number; rays: number; reach: readonly [number, number]; rayAt: (i: number) => number; coreAt: (i: number) => number; midAt: (i: number) => number; whole: (i: number) => boolean; split: number; floor?: Floor | null }

export const FISSURE = {
  mains: 5, // of the rays, spread round the middle: the strong cracks
  main: [2.1, 2.4] as const, // px wide at the root of a main crack, before its width goes up and down: the close view of the last scene shows 2 px to the px
  uneven: 0.4, // share the width goes up and down along a crack
  rag: [0.12, 0.14] as const, // px, and share of the width there, by which the two edges go in and out, each for itself
  jog: 15, // px from one small jog to the next, a third more or less
  long: [0.62, 1] as const, // share of the far reach a main crack runs
  minor: [1.35, 1.7] as const, // px wide at the root of the rays between them
  short: [30, 62] as const, // px those run
  side: { first: [30, 52] as const, every: [46, 80] as const, long: [24, 60] as const, share: 0.58, turn: [0.6, 1.1] as const },
  seam: [1.2, 1.5] as const, // px wide, the seams of the middle
  split: 1.8, // px wide, the seam across the middle
  plate: [1.1, 1.4] as const, // px wide, the seams between lifted plates
  light: [-0.5, 0.866] as const, // the way to the light: a lip lies on the wall that faces it, the far one
  lip: { wide: [0.2, 0.46] as const, share: [0.44, 0.56] as const, gain: 0.3, dusk: [0.21, 0.25, 0.34] as const }, // its width as a share of the core's there; the share of a crack's length that has one; how much brighter than the floor under it in daylight; its own blue-grey in the dark room
  rim: 1.5, // px a crack ends before the foot of a rim
  tip: 0.5, // share of the open reach over which a crack thins to its tip
  lift: 0.4 // px over the ground
} as const

// Where the arrow stands when it charges, on the page: the middle the lines are laid out for.
export const homeOf = (): { x: number; y: number } => feetFor({ x: LAST.stand[0], y: LAST.stand[1] })

// The floor of the film: the trenches between the arena's slabs, seen from where the arrow stands, or from another middle on the page.
export function floorOf(at?: { x: number; y: number }): Floor {
  const feet = at ?? homeOf()
  const foot = ARENA.seamHalf + ARENA.chamfer
  const lines: number[][] = []
  for (const s of SEAMS) for (let k = 0; k + 1 < s.points.length; k++) lines.push([s.points[k]!.x, s.points[k]!.y, s.points[k + 1]!.x, s.points[k + 1]!.y])
  return {
    rim: (x, y) => {
      const px = feet.x + x
      const py = feet.y - y
      let near = Infinity
      for (const l of lines) {
        const ex = l[2]! - l[0]!
        const ey = l[3]! - l[1]!
        const u = Math.max(0, Math.min(1, ((px - l[0]!) * ex + (py - l[1]!) * ey) / (ex * ex + ey * ey || 1)))
        near = Math.min(near, Math.hypot(px - l[0]! - ex * u, py - l[1]! - ey * u))
      }
      return near - foot
    }
  }
}

export function fissureLines(web: Web): Seg[] {
  const out: Seg[] = []
  const floor = web.floor === undefined ? floorOf() : web.floor
  const rim = (x: number, y: number): number => (floor ? floor.rim(x, y) - FISSURE.rim : Infinity)
  const h = (a: number, b: number): number => hash01(web.seed + 17, a, b)
  const pick = (r: readonly [number, number], u: number): number => r[0] + (r[1] - r[0]) * u
  const lipOf = (a: number): number => (-Math.sin(a) * FISSURE.light[0] + Math.cos(a) * FISSURE.light[1] >= 0 ? -1 : 1)
  let n = 0
  let runs = 0
  const run = (x: number, y: number, a: number, d: number, len: number, w: number, main: boolean, shown: boolean): void => {
    const id = ++runs
    if (rim(x, y) <= 0) shown = false
    const share = pick(FISSURE.lip.share, h(id, 22))
    const home0 = a
    let home = a
    let left = len
    let gone = 0
    let lipped = 0
    let on = h(id, 23) < share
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
      const c = Math.cos(a)
      const s = Math.sin(a)
      const wide = (u: number): number => w * Math.pow(Math.max(0, left - u) / len, 0.9)
      if (shown) {
        let reach = step
        if (rim(x + c * step, y + s * step) <= 0) {
          let hi = step
          reach = 0
          for (let q = 0; q < 12; q++) {
            const mid = (reach + hi) / 2
            if (rim(x + c * mid, y + s * mid) > 0) reach = mid
            else hi = mid
          }
          shown = false
        }
        const parts = reach < 1.5 ? 0 : Math.ceil(reach / 17)
        for (let q = 0; q < parts; q++) {
          const u0 = (reach * q) / parts
          const u1 = (reach * (q + 1)) / parts
          const part = (lipped + (on ? u1 - u0 : 0)) / (gone + u1)
          if (on && part > share + 0.1) on = false
          else if (!on && part < share - 0.1) on = true
          if (on) lipped += u1 - u0
          out.push({ x0: x + c * u0, y0: y + s * u0, x1: x + c * u1, y1: y + s * u1, d0: d + u0, d1: d + u1, w: wide(u0), w1: wide(u1), seed: h(k, 3), kind: 0, run: id, lip: on ? lipOf(a) : 0 })
        }
      }
      const there = wide(step)
      x += c * step
      y += s * step
      d += step
      gone += step
      left -= step
      if (gone >= next && left > 18) {
        const turn = a + turnTo * pick(FISSURE.side.turn, h(k, 6))
        run(x, y, turn, d, pick(FISSURE.side.long, h(k, 7)), there * FISSURE.side.share, false, shown)
        turnTo = -turnTo
        next = gone + pick(FISSURE.side.every, h(k, 5))
      }
    }
  }
  const spot = (a: number, r: number): [number, number] => [Math.cos(a) * r, Math.sin(a) * r]
  const edge = (a: [number, number], b: [number, number], d: number, w: number, seed: number, kind: number): void => {
    const id = ++runs
    let t0 = 0
    let t1 = 1
    const at = (t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    const clear = (t: number): boolean => rim(...at(t)) > 0
    if (!clear(0) && !clear(1)) return
    for (const end of [0, 1]) {
      if (clear(end)) continue
      let lo = 1 - end
      let hi = end
      for (let q = 0; q < 12; q++) {
        const mid = (lo + hi) / 2
        if (clear(mid)) lo = mid
        else hi = mid
      }
      if (end === 0) t0 = lo
      else t1 = lo
    }
    const p = at(t0)
    const q = at(t1)
    const way = Math.atan2(b[1] - a[1], b[0] - a[0])
    out.push({ x0: p[0], y0: p[1], x1: q[0], y1: q[1], d0: d - 6, d1: d + 6, w, w1: w, seed, kind, run: id, lip: kind === 1 && seed < 0.5 ? lipOf(way) : 0 })
  }
  const mains = new Set(Array.from({ length: FISSURE.mains }, (_, k) => Math.floor((k * web.rays) / FISSURE.mains)))
  for (let i = 0; i < web.rays; i++) {
    const a = web.rayAt(i)
    const from = web.coreAt(i)
    const main = mains.has(i)
    const len = main ? web.reach[1] * pick(FISSURE.long, h(i, 12)) - from : pick(FISSURE.short, h(i, 12))
    run(Math.cos(a) * from, Math.sin(a) * from, a, from, len, pick(main ? FISSURE.main : FISSURE.minor, h(i, 13)), main, true)
    const b = i + 1 < web.rays ? web.rayAt(i + 1) : web.rayAt(0) + Math.PI * 2
    edge(spot(a, from), spot(b, web.coreAt(i + 1)), from, pick(FISSURE.seam, h(i, 14)), h(i, 41), 1)
    if (!web.whole(i)) edge(spot(a, web.midAt(i)), spot(b, web.midAt(i + 1)), web.midAt(i), pick(FISSURE.plate, h(i, 15)), h(i, 42), 2)
  }
  edge(spot(web.rayAt(0), web.coreAt(0)), spot(web.rayAt(web.split), web.coreAt(web.split)), 6, FISSURE.split, 0.37, 1)
  return out
}

// uReach: px of path from the middle that have opened. uGlow: the light inside. uRoom: the room's own light, 1 in daylight. uOld: 0 to 1, the plates have settled. uCold: the light is the beam's, not the ball's. uThin is read by nobody now and stays for the caller.
// Two draws of the same lines: the core, laid over the floor, and the lip of daylight, which only makes the floor under it a little brighter. So that lip is the floor's own colour wherever it lies, and is gone where the floor is burnt black. In the dark room the lip is the room's blue-grey, laid on with the core.
const VERTEX = /* glsl */ `
  attribute vec4 aSeg; attribute vec4 aMore; attribute vec2 aKeep; varying vec2 vUv; varying vec4 vSeg; varying vec4 vMore; varying vec2 vKeep; varying float vLean;
  void main() {
    vUv = uv; vSeg = aSeg; vMore = aMore; vKeep = aKeep;
    mat4 mm = modelMatrix * instanceMatrix;
    vec4 w = mm * vec4(position, 1.0);
    vec3 side = normalize((mm * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
    vec3 up = normalize((modelMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz);
    vec3 v = cameraPosition - w.xyz;
    vLean = dot(v, side) / max(dot(v, up), 0.14 * length(v));
    gl_Position = projectionMatrix * viewMatrix * w;
  }`

const FRAGMENT = /* glsl */ `
  uniform float uReach; uniform float uGlow; uniform float uTime; uniform float uWide; uniform float uRoom; uniform float uOld; uniform float uCold; uniform float uTip; uniform float uUneven; uniform float uJog; uniform vec2 uRag; uniform vec3 uLip; uniform vec3 uDusk;
  varying vec2 vUv; varying vec4 vSeg; varying vec4 vMore; varying vec2 vKeep; varying float vLean;
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
  void over(inout vec3 c, inout float a, vec3 top, float ta) { float na = ta + a * (1.0 - ta); c = (top * ta + c * a * (1.0 - ta)) / max(na, 0.0001); a = na; }
  void main() {
    float d = mix(vSeg.x, vSeg.y, vUv.x);
    float open = clamp((uReach - d) / (uTip * uReach + 1.0), 0.0, 1.0);
    float keep = 1.0 - step(1.5, vMore.y) * uOld;
    float along = vUv.x * vMore.w;
    if (open * keep < 0.004 || along < vKeep.x || along > vKeep.y) discard;
    float ends = smoothstep(0.0, 3.0, along) * smoothstep(0.0, 3.0, vMore.w - along);
    float px = max(fwidth(vUv.y) * uWide, 0.02);
    float s = vMore.x * 57.0;
    float w0 = mix(vSeg.z, vSeg.w, vUv.x) * pow(open, 0.8) * keep;
    float w = w0 * (1.0 + uUneven * clamp((vn(vec2(d / 9.0, s)) - 0.5) * 3.0, -1.0, 1.0));

    float cell = d / uJog;
    float joint = floor(cell + 0.5);
    float at = joint + (h21(vec2(joint, s + 3.0)) - 0.5) * 0.66;
    float jog = mix(h21(vec2(joint - 1.0, s + 7.0)), h21(vec2(joint, s + 7.0)), smoothstep(-0.05, 0.05, cell - at)) - 0.5;
    float y0 = (vUv.y - 0.5) * uWide - (0.9 * jog + 0.5 * (vn(vec2(d * 0.17, vMore.x * 91.0)) - 0.5)) * w0 * ends;
    float rag = uRag.x + uRag.y * w;
    float hl = max(0.5 * w + rag * (vn(vec2(d * 0.85, s + 11.0)) - 0.5), 0.0);
    float hr = max(0.5 * w + rag * (vn(vec2(d * 0.85, s + 23.0)) - 0.5), 0.0);
    float fade = smoothstep(0.0, 0.08, open) * keep;
    float day = smoothstep(0.5, 1.0, uRoom);
    float facet = d / 3.0 + vMore.x * 40.0;
    float chip = mix(h21(vec2(floor(facet), 3.0)), h21(vec2(floor(facet) + 1.0, 3.0)), fract(facet));
    float lw = w * mix(uLip.x, uLip.y, chip) * smoothstep(0.0, 4.0, along) * smoothstep(0.0, 4.0, vMore.w - along) * smoothstep(0.3, 1.0, w0);
    float out_ = vMore.z > 0.0 ? y0 - hl : -y0 - hr;
    float lip = abs(vMore.z) * clamp(out_ / px + 0.5, 0.0, 1.0) * clamp((lw - out_) / px + 0.5, 0.0, 1.0) * step(0.03, lw);
  #ifdef LIP
    lip *= fade * day;
    if (lip < 0.004) discard;
    gl_FragColor = vec4(vec3(uLip.z * lip), 1.0);
  #else
    float half_ = 0.5 * (hl + hr);
    float y = y0 - 0.5 * (hl - hr);
    float soft = 0.9 * px;
    float core = smoothstep(-soft, soft, half_ - abs(y)) * smoothstep(0.0, 1.0, w / px);

    float lean = clamp(abs(vLean), 0.0, 5.0);
    float ys = vLean < 0.0 ? -y : y;
    float deep = 1.2 * w + 1.0;
    float hit = (ys + half_) / max(lean, 0.001);
    float wall = step(hit, deep);
    float u = clamp(hit / deep, 0.0, 1.0);

    float head = smoothstep(uReach - 60.0, uReach - 10.0, d);
    float flick = 0.72 + 0.28 * vn(vec2(d * 0.05 - uTime * 3.0, vSeg.x * 0.37));
    float heat = uGlow * flick * (1.0 + 1.2 * head) * smoothstep(0.2, 1.45, w0);
    float on = clamp(heat * 1.3, 0.0, 1.0);
    vec3 gold = mix(vec3(1.0, 0.56, 0.12), vec3(0.55, 0.78, 1.2), uCold);
    vec3 hot = mix(gold, mix(vec3(1.0, 0.9, 0.62), vec3(0.88, 0.96, 1.0), uCold), clamp(heat - 0.7, 0.0, 1.0)) * (0.6 + 0.9 * heat);
    vec3 dark = vec3(0.012, 0.011, 0.01);
    vec3 brim = mix(dark, mix(vec3(0.02, 0.023, 0.03), vec3(0.03, 0.028, 0.026), day), smoothstep(0.55, 0.0, 1.0 - abs(y) / max(half_, 0.5 * px)));
    float bed = mix(smoothstep(half_, 0.3 * half_, abs(y)), 1.0, clamp(heat - 0.4, 0.0, 1.0));
    vec3 side = mix(mix(brim, dark, smoothstep(0.0, 0.35, u)), hot * 0.8, u * u * on);
    vec3 inside = mix(mix(brim, hot, on * bed), side, wall);
    float halo = exp(-y * y / (2.0 * (1.1 * w + 2.0) * (1.1 * w + 2.0))) * clamp(heat, 0.0, 1.0);

    vec3 c = gold * (0.85 + 0.3 * heat);
    float a = 0.26 * halo;
    over(c, a, uDusk * (1.0 + 1.6 * on), 0.92 * lip * (1.0 - day));
    over(c, a, inside, core);
    a *= fade;
    if (a < 0.004) discard;
    gl_FragColor = vec4(c, a);
  #endif
  }`

// One piece of ground for every line, `wide` px across, laid along it. The caller sets the uniforms and where the middle is. The lip rides on `crack` and is thrown away with `crackMat`.
export function fissureMesh(segs: Seg[], wide: number): { crack: THREE.InstancedMesh; crackMat: THREE.ShaderMaterial; crackGeo: THREE.InstancedBufferGeometry } {
  const along = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0)
  const crackGeo = new THREE.InstancedBufferGeometry().copy(along as unknown as THREE.InstancedBufferGeometry)
  along.dispose()
  const uniforms = {
    uReach: { value: 0 }, uGlow: { value: 0 }, uTime: { value: 0 }, uWide: { value: wide }, uRoom: { value: 1 }, uThin: { value: 0 }, uOld: { value: 0 }, uCold: { value: 0 }, uTip: { value: FISSURE.tip },
    uUneven: { value: FISSURE.uneven }, uJog: { value: FISSURE.jog }, uRag: { value: new THREE.Vector2(...FISSURE.rag) }, uLip: { value: new THREE.Vector3(FISSURE.lip.wide[0], FISSURE.lip.wide[1], FISSURE.lip.gain) }, uDusk: { value: new THREE.Vector3(...FISSURE.lip.dusk) }
  }
  const flat = { transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT }
  const crackMat = new THREE.ShaderMaterial(flat)
  const lipMat = new THREE.ShaderMaterial({ ...flat, defines: { LIP: 1 }, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })
  crackMat.addEventListener('dispose', () => lipMat.dispose())
  const crack = new THREE.InstancedMesh(crackGeo, crackMat, segs.length)
  const lip = new THREE.InstancedMesh(crackGeo, lipMat, segs.length)
  lip.frustumCulled = false
  lip.renderOrder = 7
  lip.userData.order = 7
  crack.add(lip)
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
    lip.setMatrixAt(k, m4)
    seg.set([g.d0, g.d1, g.w, g.w1], k * 4)
    more.set([hash01(7, g.run, 3), g.kind, g.lip, long], k * 4)
  })
  crackGeo.setAttribute('aSeg', new THREE.InstancedBufferAttribute(seg, 4))
  crackGeo.setAttribute('aMore', new THREE.InstancedBufferAttribute(more, 4))
  const keep = new THREE.InstancedBufferAttribute(keptFrom(segs, null), 2)
  crackGeo.setAttribute('aKeep', keep)
  const home = homeOf()
  let at = home
  const place = (): void => {
    const x = PAGE.w / 2 + crack.position.x
    const y = PAGE.h / 2 - crack.position.y
    if (Math.hypot(x - at.x, y - at.y) < 0.5) return
    at = { x, y }
    const far = Math.hypot(x - home.x, y - home.y) >= 0.5
    ;(keep.array as Float32Array).set(far ? keptFrom(segs, floorOf(at)) : keptFrom(segs, null))
    keep.needsUpdate = true
  }
  const lay = crack.updateMatrixWorld.bind(crack)
  crack.updateMatrixWorld = (force?: boolean): void => {
    place()
    lay(force)
  }
  return { crack, crackMat, crackGeo }
}

// For every line, the px along its piece of ground that are drawn when the middle stands on another floor than the one the lines were laid out for: from its start up to the foot of the first rim it meets, and nothing of a line that starts on a rim, in a trench or beyond one as seen from the middle. On no floor: all of it.
export function keptFrom(segs: Seg[], floor: Floor | null): Float32Array {
  const out = new Float32Array(segs.length * 2)
  const clear = (x: number, y: number): boolean => floor!.rim(x, y) - FISSURE.rim >= 0
  segs.forEach((g, k) => {
    const back = 0.35 * g.w
    const len = Math.hypot(g.x1 - g.x0, g.y1 - g.y0)
    const long = len + back + 0.35 * g.w1
    if (!floor) { out[k * 2] = -1; out[k * 2 + 1] = long + 1; return }
    out[k * 2] = 1
    out[k * 2 + 1] = 0
    const far = Math.hypot(g.x0, g.y0)
    for (let i = 0, n = Math.ceil(far / 3); i <= n; i++) if (!clear((g.x0 * i) / Math.max(1, n), (g.y0 * i) / Math.max(1, n))) return
    const n = Math.max(1, Math.ceil(len / 2))
    let good = 0
    let bad = -1
    for (let i = 1; i <= n && bad < 0; i++) {
      if (clear(g.x0 + ((g.x1 - g.x0) * i) / n, g.y0 + ((g.y1 - g.y0) * i) / n)) good = i / n
      else bad = i / n
    }
    for (let i = 0; bad >= 0 && i < 6; i++) {
      const mid = (good + bad) / 2
      if (clear(g.x0 + (g.x1 - g.x0) * mid, g.y0 + (g.y1 - g.y0) * mid)) good = mid
      else bad = mid
    }
    out[k * 2] = -1
    out[k * 2 + 1] = bad < 0 ? long + 1 : back + len * good
  })
  return out
}
