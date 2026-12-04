// THE CRACKS OF THE POWER-UP (the wreck helper's file. On 23.3+ the floor cracks outward from
// his crater at (275,517), and the cracks run on the hits to 24.2). The first fixed frame does not show the floor at the crater (its lens begins at x 451), so they
// are no lasting mark: they are LIGHT in the floor, racing outward a sixth of the way on each of six half beats, and the light dies by 25.1, where the arena's rocks strike.
// THE CRACK UNDER HIS BACK FOOT (the cue sheet: 48.1 he plants his back foot at his stand, 48.1+ the slab cracks under it). His stand
// is page (550,650), in the first fixed frame's lens, on the ground the old film keeps whole round him; so this too is light in the floor and no lasting mark: one leap on 48.1+,
// short, gone by 48.4 where he shoves.
// A plain function of the scene's seconds; the lines are laid once, from a seed, and only shown further and brighter.
import * as THREE from 'three'
import { hash01 } from '../../../core/random'
import { PAGE } from '../../../arena/layout'

type SecondsOf = (place: string) => number

// `at`: where they start, page pixels, and `rim` how far from it. `hits`: the half beats on which the cracks leap outward. `dies`: where the light is gone. `race`: seconds a
// leap takes. `lines`: the main cracks. `far`: the shortest and the longest a main crack runs, pixels. `step`: the length of one straight piece. `wide`: a crack's width at its
// start and at its tip. `keepOff` (left out: none, and the lines are as they always were): rounds of the page, each [x, y, radius], that no crack runs into: a crack
// ends before the piece that would enter one, and one that would start in one is not laid. The round `at` itself lies in is not counted: light may leave a pit's own rim.
export interface CrackSet { id: string; at: readonly [number, number]; rim: number; hits: readonly string[]; dies: string; race: number; lines: number; far: readonly [number, number]; step: number; wide: readonly [number, number]; seed: number; keepOff?: readonly (readonly [number, number, number])[] }
export const CRACK_SETS: readonly CrackSet[] = [
  { id: 'power-up', at: [275, 517], rim: 60, hits: ['23.3+', '23.4', '23.4+', '24.1', '24.1+', '24.2'], dies: '25.1', race: 0.1, lines: 9, far: [380, 640], step: 26, wide: [9, 2], seed: 2351 },
  { id: 'stamp', at: [550, 650], rim: 12, hits: ['48.1+'], dies: '48.4', race: 0.1, lines: 6, far: [90, 230], step: 18, wide: [6, 1.5], seed: 4811 }
]

export interface CracksNow { reach: number; glow: number }

// How far the cracks have run (0 to 1 of the longest) and how bright they are (0 to 1) at a place in the scene's seconds.
export function cracksAt(C: CrackSet, seconds: number, secondsOf: SecondsOf): CracksNow {
  const hits = C.hits.map(secondsOf), last = hits[hits.length - 1]!, end = secondsOf(C.dies)
  if (seconds < hits[0]! || seconds >= end) return { reach: 0, glow: 0 }
  let reach = 0, since = 0
  hits.forEach((t, k) => { if (seconds >= t) { const e = Math.min(1, (seconds - t) / C.race); reach = (k + 1 - Math.pow(1 - e, 3)) / hits.length; since = seconds - t } })
  // Bright on each leap, a little less between; from the last leap the light dies away to nothing at `dies`.
  const fade = seconds <= last ? 1 : Math.pow(1 - (seconds - last) / (end - last), 1.5)
  return { reach, glow: (0.6 + 0.4 * Math.exp(-since / 0.12)) * fade }
}

export interface Cracks { object: THREE.Mesh; pose(now: CracksNow): void; lines: readonly { points: readonly [number, number][]; from: number }[]; longest: number; dispose(): void }

// The lines, in page pixels: each a bent run of straight pieces from the crater's rim outward, with side cracks off it. `from`: how far from the crater its first point lies along the crack.
function lay(C: CrackSet): { points: [number, number][]; from: number }[] {
  const out: { points: [number, number][]; from: number }[] = []
  const inside = (x: number, y: number): boolean => x > 14 && x < PAGE.w - 14 && y > 14 && y < PAGE.h - 14
  const off = C.keepOff ?? []
  const own = off.findIndex((o) => Math.hypot(C.at[0] - o[0], C.at[1] - o[1]) < o[2])
  const barred = (x: number, y: number): boolean => off.some((o, k) => k !== own && Math.hypot(x - o[0], y - o[1]) < o[2])
  const run = (x: number, y: number, way: number, far: number, from: number, id: number, deep: number): void => {
    if (barred(x, y)) return
    const points: [number, number][] = [[x, y]]
    let gone = 0
    for (let n = 0; gone < far; n++) {
      way += (hash01(id, n, C.seed) - 0.5) * 0.9
      const len = C.step * (0.6 + 0.8 * hash01(id, n, C.seed + 1))
      const nx = x + Math.cos(way) * len, ny = y + Math.sin(way) * len
      if (!inside(nx, ny) || barred(nx, ny) || barred((x + nx) / 2, (y + ny) / 2)) break
      x = nx; y = ny; gone += len
      points.push([x, y])
      // A side crack now and then, off a main crack only.
      if (deep === 0 && n > 1 && hash01(id, n, C.seed + 2) < 0.3) run(x, y, way + (hash01(id, n, C.seed + 3) < 0.5 ? -1 : 1) * (0.5 + 0.6 * hash01(id, n, C.seed + 4)), far * (0.18 + 0.2 * hash01(id, n, C.seed + 5)), from + gone, id * 31 + n + 100, 1)
    }
    if (points.length > 1) out.push({ points, from })
  }
  for (let k = 0; k < C.lines; k++) {
    const way = ((k + 0.7 * (hash01(k, 3, C.seed) - 0.5)) / C.lines) * Math.PI * 2
    run(C.at[0] + Math.cos(way) * C.rim, C.at[1] + Math.sin(way) * C.rim, way, C.far[0] + (C.far[1] - C.far[0]) * hash01(k, 11, C.seed), C.rim, k, 0)
  }
  return out
}

export function makeCracks(C: CrackSet): Cracks {
  const lines = lay(C)
  let longest = 1
  const ends = lines.map((l) => { let d = l.from; const at = [d]; for (let i = 1; i < l.points.length; i++) { d += Math.hypot(l.points[i]![0] - l.points[i - 1]![0], l.points[i]![1] - l.points[i - 1]![1]); at.push(d) } longest = Math.max(longest, d); return at })
  const pos: number[] = [], along: number[] = [], side: number[] = [], index: number[] = []
  lines.forEach((l, n) => {
    const at = ends[n]!, tip = at[at.length - 1]!
    l.points.forEach((p, i) => {
      const a = l.points[Math.max(0, i - 1)]!, b = l.points[Math.min(l.points.length - 1, i + 1)]!
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1
      // Three times the crack's own width: the middle third is the crack, the rest its light on the floor.
      const k = (at[i]! - l.from) / Math.max(1, tip - l.from), half = 1.5 * (C.wide[0] + (C.wide[1] - C.wide[0]) * k) * (i === l.points.length - 1 ? 0.3 : 1)
      const nx = (-dy / len) * half, ny = (dx / len) * half, base = pos.length / 3
      // The wounds' own space: x is page x less half the page, y is half the page less page y, z is pixels above the floor.
      pos.push(p[0] + nx - PAGE.w / 2, PAGE.h / 2 - (p[1] + ny), 0.8, p[0] - nx - PAGE.w / 2, PAGE.h / 2 - (p[1] - ny), 0.8)
      along.push(at[i]!, at[i]!)
      side.push(1, -1)
      if (i) index.push(base - 2, base - 1, base, base - 1, base + 1, base)
    })
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('aAlong', new THREE.Float32BufferAttribute(along.map((d) => d / longest), 1))
  g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1))
  g.setIndex(index)
  const stuff = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.NormalBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { uReach: { value: 0 }, uGlow: { value: 0 } },
    vertexShader: /* glsl */ `attribute float aAlong; attribute float aSide; varying float vAlong; varying float vSide; void main() { vAlong = aAlong; vSide = aSide; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uReach; uniform float uGlow; varying float vAlong; varying float vSide;
      void main() {
        if (vAlong > uReach || uGlow <= 0.0) discard;
        float s = abs(vSide);
        float core = smoothstep(0.36, 0.2, s);
        float halo = (1.0 - s) * (1.0 - s) * 0.45;
        // The running tip is the hottest; behind it the crack cools from pale gold to deep orange. Laid over the floor, not added to it: the floor is pale, and light added to
        // a pale floor is not seen (MEASURED on a still of 24.2, December 4).
        float tip = smoothstep(uReach - 0.07, uReach, vAlong);
        vec3 hot = mix(vec3(0.96, 0.4, 0.02), mix(vec3(1.0, 0.66, 0.08), vec3(1.0, 0.9, 0.55), tip), core);
        float a = clamp(uGlow * (core + halo) * (0.85 + 0.4 * tip), 0.0, 1.0);
        gl_FragColor = vec4(hot, a);
      }`
  })
  const object = new THREE.Mesh(g, stuff)
  object.name = `wreck-cracks-${C.id}`
  object.frustumCulled = false
  object.visible = false
  return {
    object, lines, longest,
    pose(now: CracksNow): void { object.visible = now.reach > 0 && now.glow > 0; stuff.uniforms.uReach!.value = now.reach; stuff.uniforms.uGlow!.value = now.glow },
    dispose(): void { g.dispose(); stuff.dispose() }
  }
}
