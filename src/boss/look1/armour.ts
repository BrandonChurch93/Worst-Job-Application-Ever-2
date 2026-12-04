import * as THREE from 'three'
import { underlit } from '../../arena/lava/under'
import { hash01 } from '../../core/random'
import { studio } from '../../post/studio'
import { ground, railNow, underRail } from './draw'
import { UNDERLIT, rimlit } from './kit'
import type { Model } from './model'
import { HULL, LEG } from './numbers'
import { DEATH, STAB, deathOn } from '../film/act'
import { SOLID } from '../tune'

export const ARMOUR = {
  rail: [12, 16],
  ridge: { xs: [150, 40, -75, -190], long: [170, 240, 310, 390], r: 30, in: 22, fan: [0.4, 0.05, -0.3, -0.62], out: 0.78, up: 0.56 },
  limbs: [{ at: [-120, 118, HULL.top - 20], aim: [-0.34, 0.88, 0.34], long: 640, r: 34 }, { at: [-120, -118, HULL.top - 20], aim: [-0.34, -0.88, 0.34], long: 640, r: 34 }, { at: [-285, 0, HULL.top - 10], aim: [-0.96, 0, 0.28], long: 760, r: 36 }],
  knee: { long: 190, r: 26, aim: [0.3, 0, 1] },
  stake: { r: 30, long: 100 },
  kneeSeam: { r: 30, tube: 4, out: 24 },
  greave: { thick: 9, gap: 3, shape: [[0.08, -0.5], [0.16, 0.74], [0.52, 0.92], [0.9, 0.5], [0.96, -0.36], [0.5, -0.78]], cap: [0.2, 0.78], capTall: 7, slit: [0.66, 0.9], slitTall: 3.5, top: [0.7, 9, 3] },
  plates: [{ at: [-250, 190, HULL.top + 34], size: [210, 150], tilt: 0.5, turn: 0.12 }, { at: [205, 196, HULL.top + 10], size: [230, 170], tilt: 0.72, turn: -0.1 }],
  plate: { sides: 9, edge: 0.9, thick: 12 },
  helm: {
    x: 225, deep: 170, hinge: [150, 205], bevel: 6, flare: 0.62, snarl: 0.16, roar: 1.45,
    outline: [[150, 205], [170, 300], [142, 392], [80, 452], [0, 472], [0, 374], [70, 354], [100, 300], [100, 205]],
    slit: { y: [8, 122], z: 414, high: 44, deep: 22, shape: [[8, 12], [64, 26], [122, 5], [122, -4], [64, -17], [8, -24]] },
    pupil: [[0, 34], [15, 0], [0, -34], [-15, 0]],
    edge: { y: 98, z: [210, 300], wide: 7 },
    throat: { thick: 5, z: [372, 470], line: 6, hot: 396 },
    vent: { wide: 3, z: [215, 462], white: [3.4, 2.9, 2.1] },
    crown: [{ at: [300, 150, 372], aim: [-0.25, 0.75, 0.6], long: 300, r: 30 }, { at: [290, 96, 436], aim: [-0.35, 0.35, 0.87], long: 400, r: 32 }, { at: [330, 34, 462], aim: [-0.3, 0.08, 0.95], long: 310, r: 26 }]
  },
  ribs: { xs: [200, 100, 0, -100, -200], out: 46, down: 105, deep: 190, end: 30, r: 14, parts: 10, lean: 24 },
  core: { deep: 100, r: 22, flames: 11, ring0: 24, tongue: [70, 150], wide: [13, 26], fire: [[1.7, 0.5, 0.05], [2.2, 1.3, 0.2]], flick: [5, 13], crust: 66, kept: 0.5, rings: 3, ring: 86, tube: 8, turn: [0.9, -0.6, 0.4], white: [3.4, 2.5, 1.3], dim: [1.5, 0.55, 0.1], beat: 4.3 },
  seam: { long: 520, wide: 6, hot: [2.2, 0.62, 0.1] },
  shed: { up: 560, pull: 2600, fore: 520, out: 430, floor: 44, roll: 1.9, pitch: 0.5, yaw: 0.8 },
  cable: { side: [240, 130, 20, -90, -200, -290], rear: [-110, -40, 40, 110], high: HULL.belly + 26, sag: [90, 170], r: 7, hang: [110, 210], sway: 0.16, slow: 1.7, rubber: 0x08080a, parts: 10 },
  sides: 5,
  facets: 4,
  flat: 0.55,
  uneven: [0.72, 1.28],
  grade: [0.5, 0.78],
  snapped: [3, 8, 11],
  snap: [0.42, 0.5],
  ember: [0.5, 0.05, 0.015],
  blade: { wide: 1.25, thick: 0.34, bevel: 0.46, proud: 1.08, line: [2.4, 0.11], jag: 0.03, far: 400, lit: 0.8, ridge: { high: 0.95, taper: 0.7, strip: 2.2, rim: [1.6, 0.9] }, heat: { cool: 0.16, bend: 3, white: [1.3, 2.2, 7], last: 0.25 }, tip: { r: [0.42, 4, 9], glow: [0.9, 0.42, 0.1] }, glow: [1, 0.42, 0.06], rim: { colour: 0x4a4d55, rough: 0.2 }, back: { colour: 0x1c1612, rough: 0.78, metal: 0.3 }, soot: 0x040404, spine: [[-1, 0], [-0.92, 0.3], [-0.5, 0.345], [-0.8, 0.41], [-0.62, 0.62], [-0.28, 0.655], [-0.42, 0.73]], edge: [[1, 0], [0.86, 0.14], [0.42, 0.62], [0.3, 0.74], [0.21, 0.752], [0.27, 0.775], [0.15, 0.872], [0.08, 0.882], [0.11, 0.9]] },
  steel: 0x0c0d10,
  ash: { tone: 0x3c4046, metal: 0.35, rough: 0.55 },
  pitch: 0x020203,
  vents: { xs: [-185, -110, -35, 40, 115, 190], tall: [80, 170], wide: [11, 18], rows: 5, fade: 0.75, rags: 3, rag: [0.45, 0.85], curl: 0.5, heart: [0.45, 0.42], white: [3, 2.7, 2], one: [1, 1, 1], lean: [26, 0.012, 0.7], press: [0.02, 0.45], mid: [0.55, 0.75], jit: [30, 0.3, 0.5] },
  hot: [2.4, 0.6, 0.08],
  eye: [2.6, 0.2, 0.05],
  beat: 3.1
} as const

type V3 = readonly [number, number, number]
const along = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0))
export const blade = (points: readonly (readonly [number, number])[], side: number, deep: number): THREE.BufferGeometry => {
  const shape = new THREE.Shape()
  points.forEach((q, i) => { if (i === 0) shape.moveTo(side * q[0], q[1]); else shape.lineTo(side * q[0], q[1]) })
  return new THREE.ExtrudeGeometry(shape, { depth: deep, bevelEnabled: false }).applyMatrix4(along)
}
const up = new THREE.Vector3(0, 1, 0)

export const EYE_FILM = { soft: 14, rim: 0.06, core: [3, 1.4, 0.4], r: 30, cool: 2.5, seen: 40 } as const
export interface Dressed { hit?: { y: number; z: number; heat: number; soft: number } | null; tall: number; time: number; dying: number; eye: number; glow: number; lines?: readonly number[]; core: number; shed: number; ash?: number; part: number; gather: number; fold: number; spread: number; fan(lag: number): number; rattle(i: number): number; flare: number; slit?: number; boost: number; sway: readonly number[] }

export const spikeTall = (n: number, long: number): number => long * (ARMOUR.uneven[0] + (ARMOUR.uneven[1] - ARMOUR.uneven[0]) * hash01(n, 1, 95)) * ((ARMOUR.snapped as readonly number[]).includes(n) ? ARMOUR.snap[0] + ARMOUR.blade.jag : 1)
export function bodySpikes(): { at: number[]; aim: number[]; tall: number }[] {
  const A = ARMOUR, out: { at: number[]; aim: number[]; long: number }[] = []
  for (const side of [1, -1]) for (const c of A.helm.crown) out.push({ at: [c.at[0], side * c.at[1], c.at[2]], aim: [c.aim[0], side * c.aim[1], c.aim[2]], long: c.long })
  for (const L of A.limbs) out.push({ at: [...L.at], aim: [...L.aim], long: L.long })
  for (const side of [1, -1]) A.ridge.xs.forEach((x, i) => out.push({ at: [x, side * (HULL.hy - A.ridge.in), HULL.top - 6], aim: [A.ridge.fan[i]!, side * A.ridge.out, A.ridge.up], long: A.ridge.long[i]! }))
  return out.map((b, n) => { const l = Math.hypot(b.aim[0]!, b.aim[1]!, b.aim[2]!); return { at: b.at, aim: b.aim.map((v) => v / l), tall: spikeTall(n, b.long) } })
}
export function makeArmour(m: Model): { pose(d: Dressed): void; helm: THREE.Group; blades: THREE.Mesh[]; stake: THREE.Group } {
  const steel = underRail(rimlit(underlit(studio(new THREE.MeshStandardMaterial({ color: ARMOUR.steel, roughness: 0.42, metalness: 0.75 })), UNDERLIT.reach, UNDERLIT.strength)))
  const hot = underRail(new THREE.MeshBasicMaterial({ color: new THREE.Color(ARMOUR.hot[0], ARMOUR.hot[1], ARMOUR.hot[2]), toneMapped: false }))
  const hotGreave = underRail(new THREE.MeshBasicMaterial({ color: new THREE.Color(ARMOUR.hot[0], ARMOUR.hot[1], ARMOUR.hot[2]), toneMapped: false }))
  const hotKnee = underRail(new THREE.MeshBasicMaterial({ color: new THREE.Color(ARMOUR.hot[0], ARMOUR.hot[1], ARMOUR.hot[2]), toneMapped: false }))
  const hotHelm = underRail(new THREE.MeshBasicMaterial({ color: new THREE.Color(ARMOUR.hot[0], ARMOUR.hot[1], ARMOUR.hot[2]), toneMapped: false }))
  const eyeLit = { value: new THREE.Vector4(0, EYE_FILM.soft, EYE_FILM.rim, 0) }
  const eyeHit = { value: new THREE.Vector4(0, 0, 0, EYE_FILM.r) }
  const eyeHot = { value: new THREE.Vector3(EYE_FILM.core[0], EYE_FILM.core[1], EYE_FILM.core[2]) }
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(ARMOUR.eye[0], ARMOUR.eye[1], ARMOUR.eye[2]), toneMapped: false })
  lampMat.onBeforeCompile = (shader) => {
    const P = ARMOUR.helm.slit.shape
    const edges = P.map((q, i) => { const n = P[(i + 1) % P.length]!, dx = n[0] - q[0], dy = n[1] - q[1]; return `d = min(d, (${dy.toFixed(1)} * (p.x - ${q[0].toFixed(1)}) - ${dx.toFixed(1)} * (p.y - ${q[1].toFixed(1)})) / ${Math.hypot(dx, dy).toFixed(3)});` }).join('\n')
    shader.uniforms.uEyeLit = eyeLit
    shader.uniforms.uEyeHit = eyeHit
    shader.uniforms.uEyeHot = eyeHot
    shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying vec2 vEye;\nvoid main() {\nvEye = position.yz;')
    shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'uniform vec4 uEyeLit;\nuniform vec4 uEyeHit;\nuniform vec3 uEyeHot;\nvarying vec2 vEye;\nvoid main() {').replace('#include <color_fragment>', `#include <color_fragment>\nif (uEyeLit.x > 0.0) {\nvec2 p = vec2(abs(vEye.x), vEye.y);\nfloat d = 1000.0;\n${edges}\nfloat rim = smoothstep(0.0, uEyeLit.y, d);\nvec2 q = vEye - uEyeHit.xy;\nfloat core = uEyeHit.z * exp(-dot(q, q) / (uEyeHit.w * uEyeHit.w));\ndiffuseColor.rgb = diffuseColor.rgb * mix(1.0, uEyeLit.z + (1.0 - uEyeLit.z) * rim * rim, uEyeLit.x) + uEyeHot * core * (0.35 + 0.65 * rim);\n}`)
  }
  lampMat.customProgramCacheKey = () => 'eye-lamp'
  const lamp = underRail(lampMat)
  const grown: THREE.Object3D[] = []
  const dark = new THREE.MeshBasicMaterial({ color: ARMOUR.pitch })
  const cast = <T extends THREE.Mesh>(mesh: T): T => { mesh.castShadow = true; return mesh }
  const ember = underRail(new THREE.MeshBasicMaterial({ color: new THREE.Color(ARMOUR.ember[0], ARMOUR.ember[1], ARMOUR.ember[2]), toneMapped: false }))
  let nth = 0
  const B = ARMOUR.blade
  const dress = (mat: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial => underRail(rimlit(underlit(studio(mat), UNDERLIT.reach, UNDERLIT.strength)))
  const ashen = dress(new THREE.MeshStandardMaterial({ color: ARMOUR.steel, roughness: 0.42, metalness: 0.75 })), ashFrom = new THREE.Color(ARMOUR.steel), ashTo = new THREE.Color(ARMOUR.ash.tone)
  const rim = ground(dress(new THREE.MeshStandardMaterial({ color: B.rim.colour, roughness: B.rim.rough, metalness: 1 })))
  const spineFace = underRail(rimlit(underlit(studio(new THREE.MeshStandardMaterial({ color: ARMOUR.steel, roughness: 0.42, metalness: 0.75 })), UNDERLIT.reach, UNDERLIT.strength), B.ridge.rim))
  const tipGlow = underRail(new THREE.MeshBasicMaterial({ color: new THREE.Color(B.tip.glow[0], B.tip.glow[1], B.tip.glow[2]), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }))
  const tipGeo = new THREE.IcosahedronGeometry(1, 1)
  const backFace = dress(new THREE.MeshStandardMaterial({ color: B.back.colour, roughness: B.back.rough, metalness: B.back.metal }))
  const soot = underRail(new THREE.MeshStandardMaterial({ color: B.soot, roughness: 1, metalness: 0 }))
  const edgeHot = underRail(new THREE.MeshBasicMaterial({ color: new THREE.Color(B.glow[0], B.glow[1], B.glow[2]), toneMapped: false, vertexColors: true }))
  const faced = (geo: THREE.BufferGeometry): THREE.BufferGeometry => {
    const lid = geo.groups[0]!
    const half = lid.count / 2
    geo.groups[0] = { start: lid.start, count: half, materialIndex: 0 }
    geo.addGroup(lid.start + half, half, 2)
    return geo
  }
  const fans: Array<{ g: THREE.Group; q0: THREE.Quaternion; axis: THREE.Vector3; lag: number }> = []
  const blades: THREE.Mesh[] = []
  const flatOf = (pts: number[][], thick: number, bevel: number): THREE.BufferGeometry => {
    const shape = new THREE.Shape()
    pts.forEach((q, i) => { if (i === 0) shape.moveTo(q[0]!, q[1]!); else shape.lineTo(q[0]!, q[1]!) })
    const geo = new THREE.ExtrudeGeometry(shape, { depth: thick - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 })
    geo.translate(0, 0, -(thick - 2 * bevel) / 2)
    return geo
  }
  const ridged = (spine: number[][], edge: number[][], tall: number, high: number): THREE.BufferGeometry => {
    const tip = [0, tall]
    const up = (y: number): number => high * Math.pow(Math.max(0, 1 - y / tall), B.ridge.taper)
    const pos: number[] = []
    const tri = (a: number[], b: number[], c: number[]): void => { pos.push(a[0]!, a[1]!, a[2]!, b[0]!, b[1]!, b[2]!, c[0]!, c[1]!, c[2]!) }
    const groups: Array<[number, number]> = []
    const run = (line: number[][], side: number, face: number): void => {
      const pts = [...line, tip]
      for (let i = 0; i + 1 < pts.length; i++) {
        const a = pts[i]!, b = pts[i + 1]!
        const A = [a[0]!, a[1]!, 0], Bq = [b[0]!, b[1]!, 0], Ra = [0, a[1]!, face * up(a[1]!)], Rb = [0, b[1]!, face * up(b[1]!)]
        if (side * face < 0) { tri(A, Ra, Rb); tri(A, Rb, Bq) } else { tri(A, Bq, Rb); tri(A, Rb, Ra) }
      }
    }
    const mark = (index: number, make: () => void): void => { const from = pos.length / 3; make(); groups.push([from, index]) }
    mark(0, () => run(spine, -1, 1))
    mark(1, () => run(edge, 1, 1))
    mark(0, () => run(spine, -1, -1))
    mark(2, () => { run(edge, 1, -1); const s0 = [spine[0]![0]!, 0, 0], e0 = [edge[0]![0]!, 0, 0], f = [0, 0, up(0)], k = [0, 0, -up(0)]; tri(s0, e0, f); tri(s0, k, e0) })
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    groups.forEach(([from, index], i) => geo.addGroup(from, (i + 1 < groups.length ? groups[i + 1]![0] : pos.length / 3) - from, index))
    geo.computeVertexNormals()
    return geo
  }
  const heated = (geo: THREE.BufferGeometry, tall: number): THREE.BufferGeometry => {
    const at = geo.getAttribute('position')
    const tint = new Float32Array(at.count * 3)
    for (let i = 0; i < at.count; i++) {
      const v = Math.min(1, Math.max(0, at.getY(i) / tall))
      const k = B.heat.cool + (1 - B.heat.cool) * Math.pow(v, B.heat.bend)
      const w = Math.min(1, Math.max(0, (v - (1 - B.heat.last)) / B.heat.last))
      for (let c = 0; c < 3; c++) tint[i * 3 + c] = k * (1 + (B.heat.white[c]! - 1) * w)
    }
    geo.setAttribute('color', new THREE.BufferAttribute(tint, 3))
    return geo
  }
  const spike = (parent: THREE.Object3D, at: V3, aim: V3, long: number, r: number, grows = true, fanned = true): THREE.Group => {
    const n = nth++
    const tall = long * (ARMOUR.uneven[0] + (ARMOUR.uneven[1] - ARMOUR.uneven[0]) * hash01(n, 1, 95))
    const blade = new THREE.Group()
    const w = r * B.wide, thick = r * B.thick
    const snapped = (ARMOUR.snapped as readonly number[]).includes(n)
    const cut = snapped ? ARMOUR.snap[0] : 1
    const spine = B.spine.filter((q) => q[1] < cut).map((q) => [q[0] * w, q[1] * tall])
    const edge = B.edge.filter((q) => q[1] < cut).map((q) => [q[0] * w, q[1] * tall])
    const at1 = (line: readonly (readonly number[])[], v: number): number => { for (let i = 1; i < line.length; i++) if (line[i]![1]! >= v) { const a = line[i - 1]!, b = line[i]!; return a[0]! + ((b[0]! - a[0]!) * (v - a[1]!)) / (b[1]! - a[1]!) } return 0 }
    const top = snapped ? [[at1(B.spine, cut) * w, cut * tall], [0.2 * (at1(B.spine, cut) + at1(B.edge, cut)) * w, (cut - B.jag) * tall], [at1(B.edge, cut) * w, (cut + B.jag) * tall]] : [[0, tall]]
    const body = new THREE.Mesh(snapped ? faced(flatOf([...spine, ...top, ...edge.slice().reverse()], thick, thick * B.bevel)) : ridged(spine, edge, tall, thick * B.ridge.high), snapped ? [steel, rim, backFace] : [spineFace, rim, backFace])
    body.castShadow = true
    blade.add(body)
    const lineW = Math.max(B.line[0], w * B.line[1])
    const whole = [...edge, top[top.length - 1]!]
    const inner = (run: number[][], wide: number): number[][] => [...run, ...run.slice().reverse().map((q) => [q[0]! - wide * Math.min(1, (tall - q[1]!) / (tall * 0.08) + 0.15), q[1]!])]
    const run = snapped ? whole.filter((q) => q[1]! <= B.lit * tall) : whole
    const lit = new THREE.Mesh(snapped ? flatOf(inner(run, lineW), thick * B.proud, 0) : heated(flatOf(inner(run, lineW), thick * B.ridge.high * B.ridge.strip * (lineW / w), 0), tall), snapped ? ember : edgeHot)
    blade.add(lit)
    if (!snapped) { const glow = new THREE.Mesh(tipGeo, tipGlow); glow.position.set(0, tall, 0); glow.scale.setScalar(Math.min(B.tip.r[2], Math.max(B.tip.r[1], w * B.tip.r[0]))); blade.add(glow) }
    const tip = whole.filter((q) => q[1]! >= B.lit * tall)
    if (snapped && tip.length > 1) blade.add(new THREE.Mesh(flatOf(inner(tip, 3 * lineW), thick * B.proud, 0), soot))
    blade.traverse((c) => { if (c instanceof THREE.Mesh) blades.push(c) })
    blade.rotation.y = Math.PI * hash01(n, 2, 95)
    const g = new THREE.Group()
    g.add(blade)
    g.position.set(at[0], at[1], at[2])
    const to = new THREE.Vector3(aim[0], aim[1], aim[2]).normalize()
    g.quaternion.setFromUnitVectors(up, to)
    const axis = new THREE.Vector3(0, 0, 1).cross(to)
    if (fanned && axis.lengthSq() > 1e-6) fans.push({ g, q0: g.quaternion.clone(), axis: axis.normalize(), lag: Math.min(1, long / B.far) })
    parent.add(g)
    if (grows) grown.push(g)
    return g
  }
  const A = ARMOUR
  const H = A.helm
  const helm = new THREE.Group()
  const liners: THREE.Mesh[] = []
  const halves = [1, -1].map((side) => {
    const half = new THREE.Group()
    const shape = new THREE.Shape()
    H.outline.forEach((q, i) => { const u = side * (q[0] - H.hinge[0]), v = q[1] - H.hinge[1]; if (i === 0) shape.moveTo(u, v); else shape.lineTo(u, v) })
    const shell = new THREE.ExtrudeGeometry(shape, { depth: H.deep, bevelEnabled: true, bevelSize: H.bevel, bevelThickness: H.bevel, bevelSegments: 1 })
    shell.applyMatrix4(along)
    const put = (mesh: THREE.Mesh, x: number, y: number, z: number): THREE.Mesh => { mesh.position.set(x - H.x, side * (y - H.hinge[0]), z - H.hinge[1]); return mesh }
    const slit = put(new THREE.Mesh(blade(H.slit.shape, side, H.slit.deep), lamp), H.x + H.deep + H.bevel - H.slit.deep / 2, 0, H.slit.z)
    const edge = put(new THREE.Mesh(new THREE.BoxGeometry(H.edge.wide, H.edge.wide, H.edge.z[1] - H.edge.z[0]), hotHelm), H.x + H.deep + H.bevel, H.edge.y, (H.edge.z[0] + H.edge.z[1]) / 2)
    const liner = put(new THREE.Mesh(new THREE.BoxGeometry(H.deep - 8, H.throat.thick, H.throat.z[1] - H.throat.z[0]), dark), H.x + H.deep / 2, -H.throat.thick / 2, (H.throat.z[0] + H.throat.z[1]) / 2)
    const lip = put(new THREE.Mesh(new THREE.BoxGeometry(H.deep + 2 * H.bevel + 2, H.throat.line, H.throat.line), hotHelm), H.x + H.deep / 2, -H.throat.thick - 1, H.throat.hot)
    liners.push(liner)
    half.add(cast(new THREE.Mesh(shell, ashen)), slit, edge, liner, lip)
    for (const c of H.crown) {
      const hold = new THREE.Group()
      hold.position.set(-H.x, -side * H.hinge[0], -H.hinge[1])
      spike(hold, [c.at[0], side * c.at[1], c.at[2]], [c.aim[0], side * c.aim[1], c.aim[2]], c.long, c.r, false)
      half.add(hold)
    }
    half.position.set(H.x, side * H.hinge[0], H.hinge[1])
    helm.add(half)
    return { half, side }
  })
  const ventMat = underRail(new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false }))
  const ventBox = new THREE.BoxGeometry(H.deep, H.vent.wide, H.vent.z[1] - H.vent.z[0])
  const ventAll = Array.from(ventBox.getIndex()!.array)
  ventBox.setIndex(ventBox.groups.filter((g) => g.materialIndex !== 2 && g.materialIndex !== 3).flatMap((g) => ventAll.slice(g.start, g.start + g.count)))
  ventBox.clearGroups()
  const vent = new THREE.Mesh(ventBox, ventMat)
  vent.position.set(H.x + H.deep / 2, 0, (H.vent.z[0] + H.vent.z[1]) / 2)
  helm.add(vent)
  m.body.add(helm)
  grown.push(helm)
  for (const L of A.limbs) spike(m.body, [L.at[0], L.at[1], L.at[2]], [L.aim[0], L.aim[1], L.aim[2]], L.long, L.r)
  for (const side of [1, -1]) {
    A.ridge.xs.forEach((x, i) => spike(m.body, [x, side * (HULL.hy - A.ridge.in), HULL.top - 6], [A.ridge.fan[i]!, side * A.ridge.out, A.ridge.up], A.ridge.long[i]!, A.ridge.r))
    A.plates.forEach((P, n) => {
      const shape = new THREE.Shape()
      for (let i = 0; i < A.plate.sides; i++) {
        const a = (i / A.plate.sides) * 2 * Math.PI
        const k = 1 + A.plate.edge * (hash01(i, side + 2 + 7 * n, 97) - 0.5)
        const x = Math.cos(a) * P.size[0] * 0.5 * k, y = Math.sin(a) * P.size[1] * 0.5 * k
        if (i === 0) shape.moveTo(x, y)
        else shape.lineTo(x, y)
      }
      const hold = new THREE.Group()
      hold.add(cast(new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: A.plate.thick, bevelEnabled: false }), steel)))
      hold.position.set(P.at[0], side * P.at[1], P.at[2])
      hold.rotation.set(side * P.tilt, P.turn, 0)
      m.body.add(hold)
      grown.push(hold)
    })
    const R = A.ribs
    for (const x of R.xs) {
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, side * (HULL.hy - 10), HULL.belly + 6), new THREE.Vector3(x - R.lean * 0.5, side * (HULL.hy + R.out), HULL.belly - R.down), new THREE.Vector3(x - R.lean, side * R.end, HULL.belly - R.deep))
      const rib = cast(new THREE.Mesh(new THREE.TubeGeometry(curve, R.parts, R.r, A.sides), steel))
      m.body.add(rib)
      grown.push(rib)
    }
    const seam = new THREE.Mesh(new THREE.BoxGeometry(A.seam.long, A.seam.wide, A.seam.wide), hot)
    seam.position.set(0, side * (HULL.hy + 2), HULL.belly + 5)
    m.body.add(seam)
    grown.push(seam)
  }
  const C0 = A.core
  const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(C0.white[0], C0.white[1], C0.white[2]), toneMapped: false })
  const core = new THREE.Group()
  const crust = new THREE.IcosahedronGeometry(C0.crust, 1)
  const at = crust.attributes.position as THREE.BufferAttribute
  const kept: number[] = []
  for (let t = 0; t < at.count / 3; t++) if (hash01(t, 3, 99) < C0.kept) for (let k = 0; k < 9; k++) kept.push(at.array[t * 9 + k]!)
  const shell = new THREE.BufferGeometry()
  shell.setAttribute('position', new THREE.Float32BufferAttribute(kept, 3))
  shell.computeVertexNormals()
  const spun = Array.from({ length: C0.rings }, (_, i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(C0.ring + 9 * i, C0.tube, A.sides, 24), steel)
    ring.rotation.set(1.1 * i + 0.4, 0.8 * i, 0)
    const hold = new THREE.Group()
    hold.add(ring)
    return hold
  })
  const slag = new THREE.Mesh(shell, steel)
  const flames = Array.from({ length: C0.flames }, (_, i) => {
    const a = (i / C0.flames) * 2 * Math.PI
    const tall = C0.tongue[0] + (C0.tongue[1] - C0.tongue[0]) * hash01(i, 1, 94)
    const geo = new THREE.ConeGeometry(C0.wide[0] + (C0.wide[1] - C0.wide[0]) * hash01(i, 2, 94), tall, A.sides)
    geo.translate(0, tall / 2, 0)
    geo.rotateX(Math.PI / 2)
    const c = C0.fire[i % 2]!
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0], c[1], c[2]), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(Math.cos(a) * C0.ring0, Math.sin(a) * C0.ring0, -C0.ring0)
    mesh.rotation.set(-Math.sin(a) * 0.35, Math.cos(a) * 0.35, 0)
    return { mesh, mat, c, speed: C0.flick[0] + (C0.flick[1] - C0.flick[0]) * hash01(i, 3, 94), phase: 6.283 * hash01(i, 4, 94) }
  })
  const ventFire = new THREE.Group()
  const V = A.vents
  const tongue = (r: number, tall: number, c: readonly number[], off: readonly number[], curl: number): THREE.BufferGeometry => {
    const geo = new THREE.ConeGeometry(r, tall, A.sides, V.rows)
    geo.translate(0, tall / 2, 0)
    geo.rotateX(Math.PI / 2)
    const at = geo.getAttribute('position')
    const col: number[] = []
    for (let j = 0; j < at.count; j++) {
      const u = Math.min(1, Math.max(0, at.getZ(j) / tall))
      at.setXYZ(j, at.getX(j) + off[0]! + curl * u * u * tall, at.getY(j) + off[1]!, at.getZ(j))
      const k = Math.pow(1 - u, V.fade)
      col.push(c[0]! * k, c[1]! * k * Math.sqrt(k), c[2]! * k * k)
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    return geo
  }
  const licks = [1, -1].flatMap((side) => V.xs.map((x, i) => {
    const n = i + (side > 0 ? 0 : V.xs.length)
    const tall = V.tall[0] + (V.tall[1] - V.tall[0]) * hash01(n, 5, 94)
    const wide = V.wide[0] + (V.wide[1] - V.wide[0]) * hash01(n, 6, 94)
    const c = C0.fire[n % 2]!
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
    const mesh = new THREE.Group()
    mesh.add(new THREE.Mesh(tongue(wide, tall, c, [0, 0], 0), mat))
    for (let j = 0; j < V.rags; j++) {
      const a = 6.283 * hash01(n, 20 + j, 94)
      const share = V.rag[0] + (V.rag[1] - V.rag[0]) * hash01(n, 30 + j, 94)
      mesh.add(new THREE.Mesh(tongue(wide * 0.55, tall * share, c, [Math.cos(a) * wide * 0.6, Math.sin(a) * wide * 0.6], V.curl * (hash01(n, 40 + j, 94) - 0.5)), mat))
    }
    mesh.add(new THREE.Mesh(tongue(wide * V.heart[0], tall * V.heart[1], V.white, [0, 0], 0), mat))
    mesh.position.set(x, side * (HULL.hy - 14), HULL.top + 2)
    ventFire.add(mesh)
    return { mesh, mat, c: V.one, n, x, y: side * (HULL.hy - 14), speed: C0.flick[0] + (C0.flick[1] - C0.flick[0]) * hash01(n, 7, 94), phase: 6.283 * hash01(n, 8, 94) }
  }))
  m.body.add(ventFire)
  const spanX = Math.max(...V.xs.map((x) => Math.abs(x)))
  grown.push(ventFire)
  core.add(new THREE.Mesh(new THREE.IcosahedronGeometry(C0.r, 1), coreMat), ...flames.map((f) => f.mesh), slag, ...spun)
  core.position.set(0, 0, HULL.belly - C0.deep)
  m.body.add(core)
  grown.push(core)
  const rubber = underlit(studio(new THREE.MeshStandardMaterial({ color: A.cable.rubber, roughness: 0.85, metalness: 0.1 })), UNDERLIT.reach, UNDERLIT.strength)
  const swing: THREE.Group[] = []
  const cable = (from: V3, to: V3, sag: number): void => {
    const mid = new THREE.Vector3((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2 - 2 * sag)
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(from[0], from[1], from[2]), mid, new THREE.Vector3(to[0], to[1], to[2]))
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, A.cable.parts, A.cable.r, A.sides), rubber)
    mesh.castShadow = true
    m.body.add(mesh)
    grown.push(mesh as unknown as THREE.Group)
  }
  const strand = (at: V3, long: number): void => {
    const body = new THREE.CylinderGeometry(A.cable.r * 0.8, A.cable.r * 0.45, long, A.sides)
    body.rotateX(Math.PI / 2)
    body.translate(0, 0, -long / 2)
    const g = new THREE.Group()
    const mesh = new THREE.Mesh(body, rubber)
    mesh.castShadow = true
    g.add(mesh)
    g.position.set(at[0], at[1], at[2])
    m.body.add(g)
    swing.push(g)
  }
  const C = A.cable
  const drop = (i: number, salt: number): number => C.sag[0] + (C.sag[1] - C.sag[0]) * hash01(i, salt, 98)
  for (const side of [1, -1]) {
    for (let i = 0; i + 1 < C.side.length; i++) {
      cable([C.side[i]!, side * (HULL.hy + 6), C.high], [C.side[i + 1]!, side * (HULL.hy + 6), C.high], drop(i, side + 2))
      strand([(C.side[i]! + C.side[i + 1]!) / 2, side * (HULL.hy + 2), C.high], C.hang[0] + (C.hang[1] - C.hang[0]) * hash01(i, side + 5, 98))
    }
  }
  for (let i = 0; i + 1 < C.rear.length; i++) {
    cable([-HULL.hx - 8, C.rear[i]!, C.high], [-HULL.hx - 8, C.rear[i + 1]!, C.high], drop(i, 9))
    strand([-HULL.hx - 4, (C.rear[i]! + C.rear[i + 1]!) / 2, C.high], C.hang[0] + (C.hang[1] - C.hang[0]) * hash01(i, 10, 98))
  }
  const G = A.greave
  const sideways = new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, -1, 0))
  const greave = (parent: THREE.Object3D, long: number, R: number, deep: number, knee: number, capped: boolean): void => {
    for (const side of [1, -1]) {
      const shape = new THREE.Shape()
      G.shape.forEach((q, i) => { const x = q[0] * long, z = q[1] * (deep + 16); if (i === 0) shape.moveTo(x, z); else shape.lineTo(x, z) })
      const geo = new THREE.ExtrudeGeometry(shape, { depth: G.thick, bevelEnabled: true, bevelSize: 3, bevelThickness: 3, bevelSegments: 1 }).applyMatrix4(sideways)
      const plate = cast(new THREE.Mesh(geo, steel))
      plate.position.y = side > 0 ? R + G.gap + G.thick : -R - G.gap
      const from = knee > 0 ? G.slit[0] : 1 - G.slit[1], to = knee > 0 ? G.slit[1] : 1 - G.slit[0]
      const slit = new THREE.Mesh(new THREE.BoxGeometry((to - from) * long, 2, G.slitTall), hotGreave)
      slit.position.set(((from + to) / 2) * long, side * (R + G.gap + G.thick + 3.5), 4)
      parent.add(plate, slit)
      grown.push(plate, slit)
    }
    if (!capped) return
    const cap = cast(new THREE.Mesh(new THREE.BoxGeometry((G.cap[1] - G.cap[0]) * long, 2 * R - 8, G.capTall), steel))
    cap.position.set(((G.cap[0] + G.cap[1]) / 2) * long, 0, deep + 4 + G.capTall / 2)
    const line = new THREE.Mesh(new THREE.BoxGeometry((G.cap[1] - G.cap[0]) * long * G.top[0], G.top[1], G.top[2]), hotGreave)
    line.position.set(cap.position.x, 0, deep + 4 + G.capTall + G.top[2] / 2)
    parent.add(cap, line)
    grown.push(cap, line)
  }
  for (const leg of m.legs) {
    greave(leg.upper, LEG.a, 50, 22, 1, true)
    greave(leg.lower, LEG.b, 44, 20, -1, true)
    spike(leg.upper, [LEG.a - 16, 0, 14], A.knee.aim, A.knee.long, A.knee.r)
    for (const side of [1, -1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(A.kneeSeam.r, A.kneeSeam.tube, A.facets, 14), hotKnee)
      ring.rotation.x = Math.PI / 2
      ring.position.set(LEG.a, side * A.kneeSeam.out, 0)
      leg.upper.add(ring)
      grown.push(ring)
    }
  }
  const stake = spike(m.legs[STAB.leg]!.lower, [LEG.b, 0, 0], [1, 0, 0], A.stake.long / (ARMOUR.uneven[0] + (ARMOUR.uneven[1] - ARMOUR.uneven[0]) * hash01(nth, 1, 95)), A.stake.r, false, false)
  stake.visible = false
  stake.name = 'stake'

  const pose = (d: Dressed): void => {
    const on = d.tall > 0
    swing.forEach((g, i) => { g.visible = on; g.scale.setScalar(Math.max(0.001, d.tall)); g.rotation.set(A.cable.sway * Math.sin(d.time * A.cable.slow + i * 1.9), A.cable.sway * Math.sin(d.time * A.cable.slow * 0.8 + i * 2.7), 0) })
    for (const g of grown) { g.visible = on; if (on) g.scale.setScalar(Math.max(0.001, d.tall)) }
    if (!on) return
    railNow(SOLID.frame, A.rail[0], A.rail[1])
    const beat = 0.7 + 0.3 * Math.sin(d.time * A.beat)
    const of = (i: number): number => beat * d.glow * (d.lines?.[i] ?? 1)
    hotGreave.color.setRGB(A.hot[0] * of(0), A.hot[1] * of(0), A.hot[2] * of(0))
    hotKnee.color.setRGB(A.hot[0] * of(1), A.hot[1] * of(1), A.hot[2] * of(1))
    hot.color.setRGB(A.hot[0] * of(2), A.hot[1] * of(2), A.hot[2] * of(2))
    edgeHot.color.setRGB(B.glow[0] * of(3), B.glow[1] * of(3), B.glow[2] * of(3))
    tipGlow.color.setRGB(B.tip.glow[0] * of(3), B.tip.glow[1] * of(3), B.tip.glow[2] * of(3))
    hotHelm.color.setRGB(A.hot[0] * of(4), A.hot[1] * of(4), A.hot[2] * of(4))
    ember.color.setRGB(ARMOUR.ember[0] * d.dying, ARMOUR.ember[1] * d.dying, ARMOUR.ember[2] * d.dying)
    lamp.color.setRGB(ARMOUR.eye[0] * d.dying * d.eye, ARMOUR.eye[1] * d.dying * d.eye, ARMOUR.eye[2] * d.dying * d.eye)
    eyeLit.value.x = d.hit ? d.hit.soft : 0
    if (d.hit) eyeHit.value.set(d.hit.y, d.hit.z - ARMOUR.helm.slit.z, d.hit.heat * d.dying * d.eye, EYE_FILM.r)
    const S = deathOn() ? { ...A.shed, ...DEATH.shed } : A.shed, ash = d.ash ?? 0
    ashen.color.copy(ashFrom).lerp(ashTo, ash)
    ashen.emissive.copy(ashen.color).multiplyScalar(DEATH.floor * ash)
    for (const l of liners) l.material = ash > 0 ? ashen : dark
    ashen.metalness = 0.75 + (ARMOUR.ash.metal - 0.75) * ash
    ashen.roughness = 0.42 + (ARMOUR.ash.rough - 0.42) * ash
    const lands = (S.up + Math.sqrt(S.up * S.up + 2 * S.pull * (H.hinge[1] - S.floor))) / S.pull
    const t = Math.min(Math.max(0, d.shed), lands)
    const k = t / lands
    const burst = 1 - Math.exp(-t / DEATH.burst)
    halves.forEach((h, i) => {
      h.half.position.set(H.x + (deathOn() ? DEATH.far * burst : S.fore * t), h.side * H.hinge[0] + (deathOn() ? DEATH.outs[i]! * burst : h.side * S.out * t), H.hinge[1] + S.up * t - 0.5 * S.pull * t * t + d.rattle(i))
      h.half.rotation.set(-h.side * (d.part + S.roll * k), S.pitch * k, h.side * S.yaw * k)
    })
    const slit = d.slit ?? d.flare
    vent.visible = slit > 0 && d.shed <= 0
    ventMat.color.setRGB(H.vent.white[0] * slit, H.vent.white[1] * slit, H.vent.white[2] * slit)
    fans.forEach((b, i) => b.g.quaternion.setFromAxisAngle(b.axis, d.spread * d.fan(b.lag) - d.gather * d.fold + d.rattle(i + 2) / H.deep).multiply(b.q0))
    const pulse = (0.82 + 0.18 * Math.sin(d.time * C0.beat)) * (1 + d.boost * d.flare)
    coreMat.color.setRGB((C0.dim[0] + (C0.white[0] - C0.dim[0]) * d.core) * pulse, (C0.dim[1] + (C0.white[1] - C0.dim[1]) * d.core) * pulse, (C0.dim[2] + (C0.white[2] - C0.dim[2]) * d.core) * pulse)
    spun.forEach((g, i) => { g.rotation.z = d.time * C0.turn[i]! })
    slag.rotation.set(d.time * 0.21, d.time * 0.13, 0)
    for (const f of [...flames, ...licks]) {
      const lick = Math.abs(Math.sin(d.time * f.speed + f.phase))
      f.mesh.scale.set(0.8 + 0.3 * lick, 0.8 + 0.3 * lick, (0.5 + 0.8 * lick) * (0.55 + 0.45 * d.core))
      const lit = (0.45 + 0.55 * d.core) * (0.7 + 0.3 * lick)
      f.mat.color.setRGB(f.c[0]! * lit, f.c[1]! * lit, f.c[2]! * lit)
    }
    const press = Math.max(-V.press[1], Math.min(V.press[1], V.press[0] * d.sway[1]!))
    for (const f of licks) {
      const lx = Math.max(-V.lean[2], Math.min(V.lean[2], V.lean[0] * d.sway[0]! * f.y * V.lean[1]))
      const ly = Math.max(-V.lean[2], Math.min(V.lean[2], -V.lean[0] * d.sway[0]! * f.x * V.lean[1]))
      const beat = Math.floor(d.time * V.jit[0])
      f.mesh.rotation.set(-ly + V.jit[2] * (hash01(beat, f.n, 92) - 0.5), lx + V.jit[2] * (hash01(beat, f.n, 91) - 0.5), 0)
      f.mesh.scale.z *= (1 - press) * (V.mid[0] + V.mid[1] * (1 - Math.abs(f.x) / spanX)) * (1 - V.jit[1] + 2 * V.jit[1] * hash01(beat, f.n, 93))
    }
  }
  return { pose, helm, blades, stake }
}
