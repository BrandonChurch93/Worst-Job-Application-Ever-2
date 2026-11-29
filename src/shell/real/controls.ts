import * as THREE from 'three'
import type { PartMaker, RealContext } from '../../real/types'
import type { Shape, Tone } from '../../stage/types'
import { look } from '../../post/look'
import { config } from '../../config'
import { grainHeights, materials, type Materials } from '../materials'
import { ACTION, RIGHT, buttonWidth } from '../parts'
import { arc, circle, outlineOf, pocketCut, profile, roundedRect, sweep, type Outline, type ProfilePoint, type Ring } from '../solids'

const q = (v: number): number => Math.round(v * 4) / 4
const geometries = new Map<string, THREE.BufferGeometry>()
const shared = (key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry => {
  let g = geometries.get(key)
  if (!g) {
    g = make()
    geometries.set(key, g)
  }
  return g
}

const TONE_MATERIAL: Record<Tone, keyof Materials> = {
  page: 'ceramic', pocket: 'pocket', raised: 'keycap', metal: 'smoked', accent: 'orange', danger: 'red', paper: 'paper', dark: 'gap', glass: 'glass', light: 'enamel', ink: 'ink', inkLight: 'inkOnOrange'
}
const toneMaterial = (tone: Tone): THREE.Material => materials()[TONE_MATERIAL[tone]] as THREE.Material

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, cast = true): THREE.Mesh {
  const m = new THREE.Mesh(geometry, material)
  m.castShadow = cast
  m.receiveShadow = true
  return m
}

const dims = (s: Shape): string => `${s.kind}:${q(s.w)}x${q(s.h)}:${q(s.r ?? 0)}:${q(s.z1 - s.z0)}`

// The face of a turned part: its pictures lie across the whole disc once.
function discUv(g: THREE.BufferGeometry, d: number): THREE.BufferGeometry {
  const uv = g.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / d + 0.5, uv.getY(i) / d + 0.5)
  return g
}

const RIM = 3
const SEAM = 1.1

// The aluminium sleeve of a pocket: a thin flat rim at the surface and a wall that leans in, down to what lies in the pocket.
function sleeve(s: Shape, surface: number, lean: number): THREE.BufferGeometry {
  const top = surface - Math.min(0.7, pocketCut(s).lip)
  const foot = RIM - 0.4 + lean * (top - 0.5)
  const points: ProfilePoint[] = [
    [0.1, top - 1.4, true], [0.1, top - 0.8, true], ...arc(0.1, top - 0.8, 1, 0.8, 4).slice(1), ...bead(RIM - 1.5, top, 1.5, 1, 5).slice(1), [foot, 0, true], [foot, -0.4, true]
  ]
  return sweep(outlineOf(s, 0, 12), profile(points), false)
}

// The inner quarter of a rounded rim: from its flat top down to where the wall begins.
function bead(inset: number, z: number, across: number, fall: number, steps: number): ProfilePoint[] {
  const out: ProfilePoint[] = []
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2)
    out.push([inset + across * Math.sin(a), z - fall * (1 - Math.cos(a))])
  }
  return out
}

const SOAK = 8.5
const SOAK_HOLD = 5.5
const SOAK_DEPTH = 0.4
const BOUNCE = 0.24
const BOUNCE_REACH = 10
const GLINT = 0.3
const GLINT_REACH = 7
const SOAK_RINGS = [0, 1.5, 3, 5, 7.5, 10.5, 14, 18, 23, 29, 36]

// One ring of a sunk face: a rounded rectangle with extra points along its straight sides, the same count for every ring.
function denseRing(w: number, h: number, r: number, perCorner: number, along: number, across: number): [number, number][] {
  const o = roundedRect(w, h, r, perCorner)
  const n = perCorner + 1
  const out: [number, number][] = []
  for (let c = 0; c < 4; c++) {
    for (let i = 0; i < n; i++) out.push([o.x[c * n + i]!, o.y[c * n + i]!])
    const from = c * n + n - 1
    const to = ((c + 1) % 4) * n
    const steps = c % 2 === 0 ? along : across
    for (let k = 1; k < steps; k++) out.push([o.x[from]! + ((o.x[to]! - o.x[from]!) * k) / steps, o.y[from]! + ((o.y[to]! - o.y[from]!) * k) / steps])
  }
  return out
}

// The face of frosted glass sunk in a pocket. The wall on the light's side throws its shadow into the body of the glass, not only onto its face:
// the nearer the wall, the more of the glass under a point lies in that shadow. The wall on the far side is lit and gives a little light back.
// Both are laid into the face as vertex colour, from the key's direction and the pocket's depth.
function sunkGlass(s: Shape, inset: number, depth: number): THREE.BufferGeometry {
  const w = s.w - inset * 2
  const h = s.h - inset * 2
  const r = Math.max(0.6, (s.r ?? 0) - inset)
  const half = Math.min(w, h) / 2
  const insets = [...SOAK_RINGS.filter((v) => v < half - 2), half - 0.4]
  const along = Math.max(1, Math.ceil(w / 28))
  const across = Math.max(1, Math.ceil(h / 28))
  const rings = insets.map((v) => denseRing(w - v * 2, h - v * 2, Math.min(Math.max(0.6, r - v), half - v), 8, along, across))
  const n = rings[0]!.length
  const [lx, ly, lz] = look.key.direction
  const flat = Math.hypot(lx, ly) || 1
  const dx = lx / flat
  const dy = ly / flat
  const slope = lz / flat
  const outside = (x: number, y: number): boolean => {
    const qx = Math.abs(x) - (w / 2 - r)
    const qy = Math.abs(y) - (h / 2 - r)
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r > 0
  }
  const reach = (x: number, y: number, sign: number): number => {
    let near = 0
    let far = w + h
    for (let k = 0; k < 14; k++) {
      const mid = (near + far) / 2
      if (outside(x + sign * dx * mid, y + sign * dy * mid)) far = mid
      else near = mid
    }
    return near
  }
  const shade = (x: number, y: number): number => 1 - SOAK_DEPTH * Math.exp(-Math.max(0, reach(x, y, 1) * slope - depth - SOAK_HOLD) / SOAK) + BOUNCE * Math.exp(-(reach(x, y, -1) * slope) / BOUNCE_REACH) + GLINT * Math.exp(-Math.max(0, reach(x, y, -1) - 1) / GLINT_REACH)
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  const put = (x: number, y: number): void => {
    const v = shade(x, y)
    pos.push(x, y, 0)
    col.push(v, v, v)
  }
  for (const ring of rings) for (const [x, y] of ring) put(x, y)
  put(0, 0)
  for (let k = 0; k < rings.length - 1; k++) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      idx.push(k * n + i, k * n + j, (k + 1) * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i)
    }
  }
  const last = (rings.length - 1) * n
  for (let i = 0; i < n; i++) idx.push(rings.length * n, last + i, last + ((i + 1) % n))
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(pos.filter((_, i) => i % 3 !== 2), 2))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  return g
}

function field(s: Shape): THREE.Object3D {
  const m = materials()
  const root = new THREE.Group()
  const surface = -s.z0
  const liner = mesh(shared(`sleeve:${dims(s)}`, () => sleeve(s, surface, 0.12)), m.aluminiumSatin)
  liner.receiveShadow = false
  root.add(liner)
  const glass = mesh(shared(`fieldGlass:${dims(s)}`, () => sunkGlass(s, RIM - 0.6, surface)), m.glassSunk, false)
  root.add(glass)
  return root
}

const CROWN_RAIL = 0.1
const RAIL_BEVEL = 1.3
const RAIL_RISE = 0.8
const COLLAR = 2.2
const CLEARANCE = 1.3
const COLLAR_PROUD = 0.6
const CROWN_BUTTON = 0.4
const FOOT_RING = 6
const FOOT_RISE = 0.34
const FOOT_ROUND = 2.4
const WALL_LEAN = 1.6
const EDGE = 4.6
const FLANGE = 4.4
const BEAD = 1.5
const CONE = 1.3
const GROOVE = 1.5

const currentOf = (ctx: RealContext): Shape | null => ctx.list.find((o) => o.role === 'progressButtonCurrent') ?? null

// The fill starts at the first button: the steps behind the one in hand read as done.
const FILL_FROM_FIRST = true
// How far the fill stands over the rail, how far its ends go under the collar and under the next cap, and the round of its corners.
const FILL_PROUD = 0.25
const FILL_UNDER_COLLAR = 1.2
const FILL_UNDER_CAP = 6
const FILL_ROUND = 3
// The notch at each field's boundary: its width along the rail and how far it stands over the fill.
const NOTCH_WIDE = 2.5
const NOTCH_OVER = 0.06

// What the rail counts: the fields the page reports, or 0 of 1 when it reports none, so the steps behind stay filled on every page.
const isStepRail = (s: Shape): boolean => s.id === 'progress-rail'

const railCount = (s: Shape): { done: number; total: number } => {
  const total = s.v?.[1] ?? 0
  return total > 0 ? { done: s.v?.[0] ?? 0, total } : { done: 0, total: 1 }
}

// The stretch the fields of the step in hand are counted on, from the rail's left end: the collar of the step in hand to the edge of the next cap.
function railSpan(s: Shape, ctx: RealContext): { c: number; edge: number; from: number; to: number } | null {
  const cur = currentOf(ctx)
  if (!cur || !isStepRail(s)) return null
  const c = cur.x + cur.w / 2 - s.x
  const edge = cur.w / 2 + CLEARANCE + COLLAR - FILL_UNDER_COLLAR
  let next: Shape | null = null
  for (const o of ctx.list) if (o.role === 'progressButton' && o.x > cur.x && (!next || o.x < next.x)) next = o
  return { c, edge, from: c + edge, to: next ? next.x - s.x : c + edge }
}

// The lengths of rail that are filled, from the rail's left end: the steps behind, then from the collar of the step in hand toward the next button by the fields done.
export function railFill(s: Shape, ctx: RealContext): [number, number][] {
  const span = railSpan(s, ctx)
  if (!span) return []
  const { done, total } = railCount(s)
  const part = Math.min(1, Math.max(0, done / total))
  const out: [number, number][] = []
  if (FILL_FROM_FIRST && span.c - span.edge > 0.5) out.push([0, q(span.c - span.edge)])
  const lead = q(span.from + (span.to - span.from) * part + (part >= 1 ? FILL_UNDER_CAP : 0))
  if (span.to > span.from && lead - span.from > 0.5) out.push([q(span.from), lead])
  return out
}

// Where the notches sit, from the rail's left end: one at each boundary between two fields of the step in hand.
export function railNotches(s: Shape, ctx: RealContext): number[] {
  const span = railSpan(s, ctx)
  const { total } = railCount(s)
  if (!span || !(span.to > span.from)) return []
  const out: number[] = []
  for (let i = 1; i < total; i++) out.push(q(span.from + ((span.to - span.from) * i) / total))
  return out
}

// The rail, and round the current step's cap a thin collar that stays where it is: the cap stands in it with a dark clearance between.
function rail(s: Shape, ctx: RealContext): THREE.Object3D {
  const under = pocketCut(s).under
  const top = -0.2 + RAIL_RISE
  const m = materials()
  const bar = mesh(shared(`rail:${dims(s)}`, () => sweep(outlineOf(s, 0.15, 16), profile([[0, -under, true], [0, -0.2, true], [RAIL_BEVEL, top, true], [s.h / 2, top + CROWN_RAIL]]))), m.railFlat, false)
  const cur = currentOf(ctx)
  if (!cur) return bar
  const root = new THREE.Group()
  root.add(bar)
  for (const [from, to] of railFill(s, ctx)) {
    const plan = { kind: 'box', w: to - from, h: s.h, r: Math.min(FILL_ROUND, (to - from) / 2) }
    const lit = mesh(shared(`railFill:${q(plan.w)}x${q(plan.h)}`, () => sweep(outlineOf(plan, 0.15, 6), profile([[0, -0.2, true], [0, 0.1, true], [RAIL_BEVEL, top + FILL_PROUD, true], [s.h / 2, top + FILL_PROUD + CROWN_RAIL]]))), m.orange, false)
    lit.name = 'rail-fill'
    lit.position.set((from + to) / 2 - s.w / 2, 0, 0)
    root.add(lit)
  }
  for (const x of railNotches(s, ctx)) {
    const cut = mesh(shared(`railNotch:${q(s.h)}`, () => sweep(outlineOf({ kind: 'box', w: NOTCH_WIDE, h: s.h - 0.6, r: 0.3 }, 0.15, 4), [{ inset: 0, z: top + FILL_PROUD + CROWN_RAIL + NOTCH_OVER, out: 0, up: 1 }])), m.gap, false)
    cut.name = 'rail-notch'
    cut.position.set(x - s.w / 2, 0, 0)
    root.add(cut)
  }
  const r = cur.w / 2 + CLEARANCE + COLLAR
  const lip = top + COLLAR_PROUD
  const ring = mesh(shared(`collar:${q(cur.w)}`, () => sweep(circle(r, 72), profile([[0, -0.2, true], [0, lip - 0.4], ...arc(0, lip - 0.4, 0.4, 0.4, 3).slice(1), [COLLAR, lip, true], [COLLAR + 0.1, top, true]]), false)), m.capRim, false)
  const dark = mesh(shared(`collarGap:${q(cur.w)}`, () => sweep(circle(r - COLLAR + 0.2, 72), [{ inset: 0, z: top + 0.08, out: 0, up: 1 }])), m.gap, false)
  for (const o of [ring, dark]) {
    o.position.set(cur.x + cur.w / 2 - (s.x + s.w / 2), s.y + s.h / 2 - (cur.y + cur.h / 2), 0)
    root.add(o)
  }
  return root
}

const BEZEL = 3.4
const BEZEL_PROUD = 1.1

// The socket of a button: a polished bezel that stands a hair proud of the page, rolls over into the socket and goes down to a dark floor.
function socket(s: Shape): THREE.Object3D {
  const m = materials()
  const root = new THREE.Group()
  const surface = -s.z0
  const top = surface + BEZEL_PROUD
  const points: ProfilePoint[] = [[-1.2, surface - 0.4, true], [-1.2, surface + 0.2], ...arc(-1.2, surface + 0.2, 1.4, BEZEL_PROUD - 0.2, 5).slice(1), [1, top], ...bead(1, top, 1.6, 1.3, 6).slice(1), [BEZEL - 0.6, 0.6], [BEZEL - 0.6, -0.4, true]]
  root.add(mesh(shared(`socketBezel:${dims(s)}`, () => sweep(outlineOf(s, 0, 16), profile(points), false)), m.chrome))
  root.add(mesh(shared(`socketFloor:${dims(s)}`, () => sweep(outlineOf(s, BEZEL - 0.8, 16), [{ inset: 0, z: 0.05, out: 0, up: 1 }])), m.gap, false))
  return root
}

export const WAITING_TOP = 2.4
const WAITING_EDGE = 2.2
const WAITING_CROWN = 0.3
const LIP_WIDE = 3.5
const LIP_DEEP = 2.7

export const isWaiting = (s: Shape | undefined): boolean => !!s && s.role === 'button' && s.tone === 'metal' && s.part === 'shell'

// The socket of a button that waits: no bezel stands proud. The page rolls over into the socket as a wide soft lip, lit on the side that faces the key and dark on the other, down to a narrow dark gap round the cap.
function waitingSocket(s: Shape): THREE.Object3D {
  const m = materials()
  const root = new THREE.Group()
  const surface = -s.z0
  const points: ProfilePoint[] = [[-0.6, surface - 0.4, true], [-0.6, surface, true]]
  for (let i = 1; i <= 8; i++) {
    const t = i / 8
    points.push([-0.6 + (LIP_WIDE + 0.6) * t, surface - LIP_DEEP * (1 - Math.cos((t * Math.PI) / 2)) ** 0.8])
  }
  points.push([LIP_WIDE, 0.2, true], [LIP_WIDE, -0.4, true])
  const lip = mesh(shared(`waitingLip:${dims(s)}`, () => sweep(outlineOf(s, 0, 16), profile(points), false)), m.socketLip, false)
  root.add(lip)
  root.add(mesh(shared(`waitingFloor:${dims(s)}`, () => sweep(outlineOf(s, LIP_WIDE - 0.3, 16), [{ inset: 0, z: 0.05, out: 0, up: 1 }])), m.cardSeal, false))
  return root
}

// The cap of a button that waits: frosted, its top a little under the page, a small soft edge, no gloss.
function waitingCap(s: Shape): THREE.Mesh {
  const half = Math.min(s.w, s.h) / 2
  const top = WAITING_TOP - WAITING_CROWN
  const points: ProfilePoint[] = [[0, 0, true], [0, top - WAITING_EDGE * 0.8], ...arc(0, top - WAITING_EDGE * 0.8, WAITING_EDGE, WAITING_EDGE * 0.8, 8).slice(1), ...[0.75, 0.5, 0.25, 0.05].map((t): ProfilePoint => [half - (half - WAITING_EDGE) * t, top + WAITING_CROWN * (1 - t * t)])]
  return mesh(shared(`waitingCap:${dims(s)}`, () => sweep(outlineOf(s, 0, 18), profile(points))), materials().frosted, false)
}

const BUTTON_SHOULDER = 8
const BUTTON_CROWN = 0.9
// How far back a cap stands in a lamp's shadow map, in the least steps of depth the map can tell apart (TRIAL, Order PV7d). Measured on step 3: 1000 leaves the cap's grain, 3000 clears it.
const CAP_SHADE_BACK = 4000
// TRIAL (Order PV7e): the fine even grain of a moulded cap. `CAP_GRAIN` is the switch: false gives the smooth cap of Order PV7d.
const CAP_GRAIN = true
// How much the grain moves the cap's own colour either way, and how many texels of the grain picture lie on one page pixel.
const CAP_GRAIN_DEPTH = 0.29
const CAP_GRAIN_PER_PIXEL = 0.9
const CAP_GRAIN_SIZE = 256
// TRIAL (Orders PV7g to PV7i): one button colour across the pages. The key is nearer to the upper left of the page than to the lower
// right and the studio's soft box stands at the upper left, so a cap at the upper left would be lighter than one at the lower right
// and carry the soft box as a veil. Every orange cap of this maker is drawn where it stands and lit as if it stood where step 1's
// Continue stands: the key's strength, the key's gleam and the studio's reflection are those of that place. Its shade is read at
// its own place. The place is kept from the key, which goes with the view, so it holds on a page that has scrolled. The light, the
// studio and the material are untouched.
// The middle of step 1's Continue as it lies from the key: the page's px, y up.
const continuePlace = (): THREE.Vector2 => new THREE.Vector2(RIGHT - buttonWidth('copy:step1.continue') / 2 - 960 - look.key.at[0], 540 - (ACTION.y + config.scale.sizes.button / 2) - look.key.at[1])

let capGrain: THREE.DataTexture | null = null
// The site's own grain heights without their pits and lumps, as one tiling picture with its smaller copies, so that it fades and does not sparkle when the cap is drawn small.
function capGrainPicture(): THREE.DataTexture {
  if (capGrain) return capGrain
  const h = grainHeights(CAP_GRAIN_SIZE, config.seed, 0, 0)
  const data = new Uint8Array(h.length * 4)
  for (let i = 0; i < h.length; i++) {
    const v = Math.round(127.5 + 127.5 * Math.min(1, Math.max(-1, h[i]! / 3)))
    data[i * 4] = v
    data[i * 4 + 1] = v
    data[i * 4 + 2] = v
    data[i * 4 + 3] = 255
  }
  const t = new THREE.DataTexture(data, CAP_GRAIN_SIZE, CAP_GRAIN_SIZE, THREE.RGBAFormat, THREE.UnsignedByteType)
  t.wrapS = THREE.RepeatWrapping
  t.wrapT = THREE.RepeatWrapping
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = 4
  t.colorSpace = THREE.NoColorSpace
  t.needsUpdate = true
  capGrain = t
  return t
}

// TRIAL (Order PV7j): the orange of the approved page's button deepens from its upper edge to its lower, and its green and blue
// fall faster than its red. A cap's own colour is laid the same way: these are the shares of the material's colour that are kept
// in red, green and blue at 0.55 of the cap's half height above its middle, at its middle and at 0.55 below, with one smooth
// curve through the three. Measured against references/approved/page-look.png on step 4's Submit, film frame 7450.
const CAP_DEEPER_AT = 0.55
const CAP_DEEPER: readonly [readonly number[], readonly number[], readonly number[]] = [
  [0.989, 0.836, 0.741],
  [0.966, 0.743, 0.614],
  [0.954, 0.648, 0.45],
]
// The curve as its three parts: the share at the middle, what one half height adds, and what its square adds.
const capDeeper = (): string => {
  const [up, mid, low] = CAP_DEEPER
  const v = (f: (i: number) => number): string => `vec3( ${[0, 1, 2].map((i) => f(i).toFixed(5)).join(', ')} )`
  const line = v((i) => (up[i]! - low[i]!) / (2 * CAP_DEEPER_AT))
  const bend = v((i) => (up[i]! + low[i]! - 2 * mid[i]!) / (2 * CAP_DEEPER_AT * CAP_DEEPER_AT))
  return `${v((i) => mid[i]!)} + ${line} * wjaUp + ${bend} * wjaUp * wjaUp`
}
// How high each point of a cap stands on the cap: 1 at its upper edge, -1 at its lower.
function withCapUp(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const at = g.getAttribute('position')
  let low = Infinity
  let high = -Infinity
  for (let i = 0; i < at.count; i++) {
    low = Math.min(low, at.getY(i))
    high = Math.max(high, at.getY(i))
  }
  const up = new Float32Array(at.count)
  for (let i = 0; i < at.count; i++) up[i] = high > low ? ((at.getY(i) - low) / (high - low)) * 2 - 1 : 0
  g.setAttribute('wjaCapUp', new THREE.BufferAttribute(up, 1))
  return g
}

// The line of three.js by which a surface learns where it stands before the view.
const CAP_PLACE_LINE = 'vViewPosition = - mvPosition.xyz;'
const grainedCaps = new Map<THREE.Material, THREE.Material>()
// A cap's own copy of its material, the same in every number, with the grain laid over its colour. The grain is read at the
// cap's own place, so it lies still on the cap whatever the cap, the page or the view does. It is whole on the top, thins over
// the shoulder and is gone on the wall. Its mean is nought, so the colour of the cap is the material's.
function grainedCap(of: THREE.Material): THREE.Material {
  const hit = grainedCaps.get(of)
  if (hit) return hit
  const m = of.clone()
  const picture = { value: capGrainPicture() }
  const litAt = { value: continuePlace() }
  m.onBeforeCompile = (shader, renderer) => {
    of.onBeforeCompile(shader, renderer)
    if (!shader.vertexShader.includes('#include <begin_vertex>') || !shader.fragmentShader.includes('#include <color_fragment>') || !shader.vertexShader.includes(CAP_PLACE_LINE)) throw new Error('The surface code of this three.js release is not the one this build was written for')
    shader.uniforms.wjaCapGrain = picture
    shader.uniforms.wjaCapLitAt = litAt
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float wjaCapUp;\nvarying vec4 vWjaCapAt;\nuniform vec2 wjaCapLitAt;\nuniform vec4 wjaKeyAt;')
      .replace(CAP_PLACE_LINE, 'vViewPosition = - mvPosition.xyz - ( viewMatrix * vec4( wjaKeyAt.xy + wjaCapLitAt - modelMatrix[ 3 ].xy, 0.0, 0.0 ) ).xyz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvWjaCapAt = vec4( position.xy, objectNormal.z, wjaCapUp );')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vWjaCapAt;\nuniform sampler2D wjaCapGrain;')
      .replace('#include <color_fragment>', `#include <color_fragment>
	{
		vec2 wjaAt = vWjaCapAt.xy * ${(CAP_GRAIN_PER_PIXEL / CAP_GRAIN_SIZE).toFixed(6)};
		float wjaSpeck = texture2D( wjaCapGrain, wjaAt ).r + texture2D( wjaCapGrain, mat2( 0.7986, 0.6018, -0.6018, 0.7986 ) * wjaAt * 1.118 + vec2( 0.371, 0.113 ) ).r - 1.0;
		diffuseColor.rgb *= 1.0 + ${(CAP_GRAIN ? CAP_GRAIN_DEPTH : 0).toFixed(4)} * smoothstep( 0.35, 0.9, vWjaCapAt.z ) * wjaSpeck;
		float wjaUp = clamp( vWjaCapAt.w, -1.0, 1.0 );
		diffuseColor.rgb *= ${capDeeper()};
	}`)
  }
  m.customProgramCacheKey = () => `${of.customProgramCacheKey()}-cap-grain`
  grainedCaps.set(of, m)
  return m
}

// TRIAL (Order PV7f): the grained cap's program is made before a cap first shows it. A cap that waits is the sign that an orange one
// follows it. With it rides an eye: the waiting cap's own material on a thing with nothing to draw, which asks for no program of its
// own and tells which renderer, scene and camera draw the cap. Through them the renderer's own compileAsync makes the grained cap's
// program beside the main thread. Once it is ready a stand-in with nothing to draw rides along as well, so the program's first use is
// over before the orange cap shows. A cap that is orange from its page's first frame, as on step 3, has nothing ahead of it.
let capAhead: 'no' | 'asked' | 'ready' | 'shown' = 'no'
function nothingLike(of: THREE.Mesh, material: THREE.Material): THREE.Mesh {
  const g = new THREE.BufferGeometry()
  for (const [name, a] of Object.entries(of.geometry.attributes)) g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(3 * a.itemSize), a.itemSize))
  g.setDrawRange(0, 0)
  const t = new THREE.Mesh(g, material)
  t.frustumCulled = false
  t.receiveShadow = true
  return t
}
function grainAhead(waiting: THREE.Mesh): void {
  if (!CAP_GRAIN || capAhead === 'shown') return
  const eye = nothingLike(waiting, waiting.material as THREE.Material)
  const standIn = nothingLike(waiting, grainedCap(materials().orange))
  eye.onBeforeRender = (renderer, scene, camera): void => {
    if ((scene as THREE.Scene).overrideMaterial) return
    if (capAhead === 'no') {
      capAhead = 'asked'
      const done = (): void => { capAhead = 'ready' }
      queueMicrotask(() => { renderer.compileAsync(standIn, camera, scene as THREE.Scene).then(done, done) })
    } else if (capAhead === 'ready') {
      capAhead = 'shown'
      eye.add(standIn)
    }
  }
  waiting.add(eye)
}

const CHIP_SHADE = 9
const CHIP_SHADE_DEPTH = 0.36
const CHIP_CROWN = 0.5
let shadeMaterial: THREE.MeshBasicMaterial | undefined

function chipShade(s: Shape): THREE.Mesh {
  shadeMaterial ??= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, depthWrite: false, toneMapped: false })
  const reach = CHIP_SHADE
  const around = { kind: s.kind, w: s.w + reach * 2, h: s.h + reach * 2, r: (s.r ?? 0) + reach }
  const g = shared(`chipShade:${dims(s)}`, () => {
    const rings: Ring[] = []
    for (let i = 0; i <= 9; i++) rings.push({ inset: (reach * i) / 9 + (i === 9 ? 1.5 : 0), z: 0, out: 0, up: 1 })
    const geo = sweep(outlineOf(around, 0, 18), rings)
    const at = geo.getAttribute('position')
    const colour = new Float32Array(at.count * 3)
    const r = Math.min(s.w, s.h) / 2
    for (let i = 0; i < at.count; i++) {
      const qx = Math.max(Math.abs(at.getX(i)) - (s.w / 2 - r), 0)
      const qy = Math.max(Math.abs(at.getY(i)) - (s.h / 2 - r), 0)
      const far = Math.min(1, Math.max(0, (Math.hypot(qx, qy) - r + 1.5) / (reach + 1.5)))
      const v = 1 - CHIP_SHADE_DEPTH * (1 - far) * (1 - far)
      colour[i * 3] = v
      colour[i * 3 + 1] = v
      colour[i * 3 + 2] = v
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colour, 3))
    return geo
  })
  const shade = new THREE.Mesh(g, shadeMaterial)
  shade.position.set(reach * 0.42, -reach * 0.4, 0.06)
  shade.renderOrder = 1
  return shade
}

const CHIP_REVEAL = 2.6
const CHIP_LIP = 1.2
const CHIP_FLOOR = 0.64
const CHIP_WALL = 0.3
const CHIP_GLINT = 0.85
const CHIP_SHADOW = 0.12

// The pocket a chip sits in, drawn on the glass as light and shade: a lip, a wall that is lit on the side that faces the key and dark on the other, and a floor in shadow.
function chipPocket(s: Shape): THREE.Mesh {
  shadeMaterial ??= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, depthWrite: false, toneMapped: false })
  const reach = CHIP_REVEAL + CHIP_LIP
  const around = { kind: s.kind, w: s.w + reach * 2, h: s.h + reach * 2, r: (s.r ?? 0) + reach }
  const g = shared(`chipPocket:${dims(s)}`, () => {
    const outline = outlineOf(around, 0, 18)
    const steps: [number, number, number][] = [[0, 1, 0], [CHIP_LIP * 0.5, 1, 0.1], [CHIP_LIP, 0.84, CHIP_WALL], [CHIP_LIP + 0.9, CHIP_FLOOR + 0.08, CHIP_WALL * 0.8], [reach, CHIP_FLOOR, CHIP_WALL * 0.4], [reach + 1.2, CHIP_FLOOR, 0]]
    const geo = sweep(outline, steps.map(([inset]) => ({ inset, z: 0, out: 1, up: 0 })), false)
    const nor = geo.getAttribute('normal')
    const colour = new Float32Array(nor.count * 3)
    for (let i = 0; i < nor.count; i++) {
      const [, level, lit] = steps[Math.floor(i / outline.count)]!
      const d = (nor.getX(i) * 0.724 - nor.getY(i) * 0.69) * lit
      const v = level + (d > 0 ? d : d * 1.5)
      colour[i * 3] = v
      colour[i * 3 + 1] = v
      colour[i * 3 + 2] = v
      nor.setXYZ(i, 0, 0, 1)
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colour, 3))
    return geo
  })
  const pocket = new THREE.Mesh(g, shadeMaterial)
  pocket.position.set(0, 0, 0.05)
  pocket.renderOrder = 1
  return pocket
}

function capsule(s: Shape, round: number): THREE.Object3D {
  const h = s.z1 - s.z0
  if (isWaiting(s)) {
    const waiting = waitingCap(s)
    grainAhead(waiting)
    return waiting
  }
  if (s.role !== 'chip') {
    // A button is moulded plastic: a straight wall, a wide soft shoulder and a top that is crowned by a hair, so the studio's light lies along its upper edge.
    const half = Math.min(s.w, s.h) / 2
    const wide = Math.min(BUTTON_SHOULDER, half - 1)
    const rise = Math.min(BUTTON_SHOULDER * 0.8, h * 0.45)
    const top = h - BUTTON_CROWN
    const points: ProfilePoint[] = [[0, 0, true], [0, top - rise], ...arc(0, top - rise, wide, rise, 10).slice(1), ...[0.75, 0.5, 0.25, 0.05].map((t): ProfilePoint => [half - (half - wide) * t, top + BUTTON_CROWN * (1 - t * t)])]
    const stuff = s.tone === 'metal' ? materials().waiting : toneMaterial(s.tone)
    const cap = mesh(shared(`cap:${dims(s)}:${round}`, () => withCapUp(sweep(outlineOf(s, 0, 18), profile(points)))), stuff === materials().orange ? grainedCap(stuff) : stuff)
    // TRIAL (Order PV7d): a cap is drawn into a lamp's shadow map a hair farther from the lamp than it stands, so its own top is
    // never behind itself there and the cap does not shade itself. Its shade on the page and the shade it takes from what stands
    // over it are read from the same map as before. The step back is this mesh's alone: it is taken off again after its pass.
    cap.onBeforeShadow = (_renderer, _object, _camera, _shadowCamera, _geometry, depth) => {
      depth.polygonOffset = true
      depth.polygonOffsetFactor = 0
      depth.polygonOffsetUnits = CAP_SHADE_BACK
    }
    cap.onAfterShadow = (_renderer, _object, _camera, _shadowCamera, _geometry, depth) => {
      depth.polygonOffset = false
    }
    return cap
  }
  // A chip's edge is a wide soft round that starts 40 degrees up from its wall, so no part of it looks at the floor.
  const from = (40 * Math.PI) / 180
  const big = Math.min(4.5, Math.min(s.w, s.h) / 2 - 1)
  const top = h - CHIP_CROWN
  const soft: ProfilePoint[] = [[0, 0, true], [0, top - big + big * Math.sin(from), true]]
  for (let i = 1; i <= 8; i++) {
    const t = from + ((Math.PI / 2 - from) * i) / 8
    soft.push([big * (Math.cos(from) - Math.cos(t)), top - big + big * Math.sin(t)])
  }
  const edge = big * Math.cos(from)
  const half = Math.min(s.w, s.h) / 2
  for (const t of [0.75, 0.5, 0.25, 0.05]) soft.push([half - (half - edge) * t, top + CHIP_CROWN * (1 - t * t)])
  const root = new THREE.Group()
  root.add(chipPocket(s))
  root.add(chipShade(s))
  root.add(mesh(shared(`chipCap:${dims(s)}`, () => {
    const geo = sweep(outlineOf(s, 0, 18), profile(soft))
    const nor = geo.getAttribute('normal')
    const colour = new Float32Array(nor.count * 3)
    for (let i = 0; i < nor.count; i++) {
      const d = nor.getY(i) * 0.69 - nor.getX(i) * 0.724
      const v = 1 + (d > 0 ? CHIP_GLINT * d * d : CHIP_SHADOW * d)
      colour[i * 3] = v
      colour[i * 3 + 1] = v
      colour[i * 3 + 2] = v
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colour, 3))
    return geo
  }), materials().chip))
  return root
}

// A step's button. The current one is moulded plastic: a wide foot and a domed cap. The others are turned on a lathe:
// a wide chamfered flange, a groove and a flat face for the numeral.
function progressButton(s: Shape, current: boolean): THREE.Object3D {
  const m = materials()
  const h = s.z1 - s.z0
  const foot = Math.max(0, -s.z0)
  const up = h - foot
  const d = s.w
  if (current) {
    const ring = foot + up * FOOT_RISE
    const brow = h - CROWN_BUTTON - EDGE * 0.7
    const points: ProfilePoint[] = [
      [0, foot - 0.5, true], [0, ring - FOOT_ROUND], ...arc(0, ring - FOOT_ROUND, FOOT_ROUND, FOOT_ROUND, 6).slice(1), [FOOT_RING - 0.8, ring + 0.3], [FOOT_RING, ring + 1.1],
      [FOOT_RING + WALL_LEAN, brow], ...arc(FOOT_RING + WALL_LEAN, brow, EDGE, EDGE * 0.7, 8).slice(1),
      ...[0.8, 0.6, 0.4, 0.2, 0.06].map((t): ProfilePoint => [d / 2 - (d / 2 - FOOT_RING - WALL_LEAN - EDGE) * t, h - CROWN_BUTTON * t * t])
    ]
    return mesh(shared(`progress:${dims(s)}:1`, () => sweep(circle(d / 2, 72), profile(points))), m.orange)
  }
  const root = new THREE.Group()
  const top = foot + up * 0.86
  const flange: ProfilePoint[] = [
    [0, foot - 0.5, true], [0, top - CONE - BEAD], ...arc(0, top - CONE - BEAD, BEAD, BEAD, 5).slice(1), [FLANGE, top, true],
    [FLANGE + 1, top - GROOVE, true], [FLANGE + 2.2, h - 0.2, true], [FLANGE + 2.5, h, true]
  ]
  root.add(mesh(shared(`progressFlange:${dims(s)}`, () => sweep(circle(d / 2, 72), profile(flange), false)), m.capRim))
  root.add(mesh(shared(`progressFace:${dims(s)}`, () => discUv(sweep(circle(d / 2 - FLANGE - 2.5, 72), [{ inset: 0, z: h, out: 0, up: 1 }]), d - (FLANGE + 2.5) * 2)), m.capFace))
  return root
}

function rule(s: Shape): THREE.Object3D {
  const h = s.z1 - s.z0
  const r = Math.min(s.h / 2, h)
  const g = shared(`rule:${dims(s)}`, () => sweep(roundEnds(s), profile([[0, 0, true], ...arc(0, h - r, r, r, 5)])))
  return mesh(g, materials().aluminium)
}

const roundEnds = (s: Shape): Outline => outlineOf({ kind: 'capsule', w: s.w, h: s.h }, 0, 6)

const FRAME = 2.6
const BEVEL = 10.5

// Where each point of a slab lies on its card, for the glass's material: the place, the card's half size, its corner and whether a panel is sunk in it.
function placed(g: THREE.BufferGeometry, s: Shape, panel: boolean): THREE.BufferGeometry {
  const pos = g.getAttribute('position')
  const at = new Float32Array(pos.count * 4)
  const edge = new Float32Array(pos.count * 2)
  for (let i = 0; i < pos.count; i++) {
    at.set([pos.getX(i), pos.getY(i), s.w / 2, s.h / 2], i * 4)
    edge.set([Math.max(0.6, s.r ?? 0), panel ? 1 : 0], i * 2)
  }
  g.setAttribute('slab', new THREE.BufferAttribute(at, 4))
  g.setAttribute('slabEdge', new THREE.BufferAttribute(edge, 2))
  return g
}

// A glass card standing on the page: a thin dark seal round its foot and a slab whose edge is ground to a wide bevel.
// An upload zone has a panel sunk a hair into its face, inside the engraved line. The light goes through the slab: only the band throws a shadow.
function card(s: Shape): THREE.Object3D {
  const m = materials()
  const root = new THREE.Group()
  const h = s.z1 - s.z0
  const zone = s.id.endsWith('-zone')
  const k = Math.min(1, Math.min(s.w, s.h) / 90)
  const rise = Math.min(h * 0.3, 3.6)
  const top = h
  const foot = top - rise
  const band = Math.min(3.4, Math.max(1, foot - 2.5))
  root.add(mesh(shared(`cardFrame:${dims(s)}`, () => sweep(outlineOf(s, 0, 14), profile([[0, 0, true], [0, band - 0.5, true], [0.5, band, true], [FRAME - 0.4, band, true], [FRAME, band - 0.4, true], [FRAME, 0.2, true]]), false)), m.cardSeal))
  const points: ProfilePoint[] = [[0, 0.05, true], [0, foot - 1.8, true], ...arc(0, foot - 1.8, 1.8, 1.8, 5).slice(1), ...[0.14, 0.28, 0.42, 0.56, 0.7, 0.84, 1].map((t): ProfilePoint => [1.8 + BEVEL * k * t, foot + rise * Math.sin((t * Math.PI) / 2)])]
  root.add(mesh(shared(`cardGlass:${dims(s)}:${zone ? 1 : 0}`, () => placed(sweep(outlineOf(s, FRAME, 14), profile(points)), s, zone)), m.glassCard, false))
  return root
}

let glowMaterial: THREE.MeshBasicMaterial | null = null
let coreMaterial: THREE.MeshBasicMaterial | null = null
let tintMaterial: THREE.MeshBasicMaterial | null = null
const HALO_TINT: [number, number, number] = [0.08, 0.6, 0.85]
const HALO_WELL: [number, number, number] = [0.5, 0.27, 0.09]

// The ring of light round a field in focus: a thin bright line on the rim and its spill on the page and on the glass.
function focusRing(f: Shape): THREE.Object3D {
  const root = new THREE.Group()
  coreMaterial ??= new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.34, 0.045), toneMapped: false })
  glowMaterial ??= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  const outline = outlineOf(f, 0, 12)
  const core = mesh(shared(`focusCore:${dims(f)}`, () => sweep(outline, profile([[-0.7, 0.1, true], [-0.4, 0.5], [0.5, 0.6], [1.4, 0.5], [1.7, 0.1, true]]), false)), coreMaterial, false)
  core.receiveShadow = false
  root.add(core)
  const spill = shared(`focusGlow:${dims(f)}`, () => {
    const steps: [number, number, number][] = [[-17, 0.25, 0], [-10, 0.25, 0.07], [-5.5, 0.25, 0.2], [-2.6, 0.25, 0.5], [-0.7, 0.3, 1], [1.7, 0.3, 1], [RIM + 0.2, f.z0 + 0.4, 0.9], [6, f.z0 + 0.4, 0.45], [10, f.z0 + 0.4, 0.18], [15, f.z0 + 0.4, 0]]
    const g = sweep(outline, steps.map(([inset, z]) => ({ inset, z, out: 0, up: 1 })), false)
    const n = outline.count
    const colour = new Float32Array(steps.length * n * 3)
    steps.forEach(([inset, , a], k) => {
      const c = inset > RIM ? HALO_WELL : [0.74, 0.15, 0.015]
      for (let i = 0; i < n; i++) colour.set([c[0]! * a, c[1]! * a, c[2]! * a], (k * n + i) * 3)
    })
    g.setAttribute('color', new THREE.BufferAttribute(colour, 3))
    return g
  })
  tintMaterial ??= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, depthWrite: false, toneMapped: false })
  const stain = shared(`focusTint:${dims(f)}`, () => {
    const steps: [number, number, number][] = [[-13, 0.2, 0], [-8, 0.2, 0.3], [-3.5, 0.2, 0.62], [-0.7, 0.25, 0.9], [1.7, 0.25, 0.9], [RIM + 0.2, f.z0 + 0.35, 0.3], [9, f.z0 + 0.35, 0]]
    const g = sweep(outline, steps.map(([inset, z]) => ({ inset, z, out: 0, up: 1 })), false)
    const n = outline.count
    const colour = new Float32Array(steps.length * n * 3)
    steps.forEach(([, , a], k) => {
      for (let i = 0; i < n; i++) colour.set([1 - HALO_TINT[0] * a * a, 1 - HALO_TINT[1] * a * a, 1 - HALO_TINT[2] * a * a], (k * n + i) * 3)
    })
    g.setAttribute('color', new THREE.BufferAttribute(colour, 3))
    return g
  })
  const tint = mesh(stain, tintMaterial, false)
  tint.receiveShadow = false
  root.add(tint)
  const glow = mesh(spill, glowMaterial, false)
  glow.receiveShadow = false
  root.add(glow)
  return root
}

const holder = (s: Shape, ctx: RealContext): Shape | null => {
  const cx = s.x + s.w / 2
  const cy = s.y + s.h / 2
  for (const o of ctx.list) if (o.role === 'field' && o.pocket && cx >= o.x && cx <= o.x + o.w && cy >= o.y && cy <= o.y + o.h) return o
  return null
}

function plate(s: Shape): THREE.Object3D {
  const h = Math.max(0.05, s.z1 - s.z0)
  const r = Math.min(1.2, h / 2)
  const g = shared(`plate:${dims(s)}`, () => (s.kind === 'ball' ? new THREE.SphereGeometry(s.w / 2, 40, 24).translate(0, 0, s.w / 2) : sweep(outlineOf(s, 0, 8), profile([[0, 0, true], [0, h - r], ...arc(0, h - r, r, r, 3).slice(1)]))))
  return mesh(g, toneMaterial(s.tone))
}

export const controls: PartMaker = {
  key(s: Shape, ctx: RealContext): string | null {
    if (s.kind === 'text' || s.kind === 'well') return null
    if (s.id === 'field-focus') {
      const f = holder(s, ctx)
      return f ? `focus:${dims(f)}` : `plate:${dims(s)}:${s.tone}`
    }
    if (s.id === 'field-caret') return `caret:${dims(s)}`
    const waits = s.role === 'buttonSocket' ? isWaiting(ctx.byId.get(`${s.id}-cap`)) : isWaiting(s)
    const base = `${s.role ?? 'plate'}:${dims(s)}:${s.tone}:${s.pocket ? 1 : 0}:${s.id.endsWith('-zone') ? 1 : 0}${waits ? ':waits' : ''}`
    if (s.role !== 'progressRail') return base
    const cur = currentOf(ctx)
    if (!cur) return base
    const fill = railFill(s, ctx).map(([from, to]) => `:${from}-${to}`).join('')
    const notches = railNotches(s, ctx).map((x) => `:n${x}`).join('')
    return `${base}:${q(cur.x - s.x)}:${q(cur.y - s.y)}:${q(cur.w)}${fill}${notches}`
  },
  make(s: Shape, ctx: RealContext): THREE.Object3D {
    if (s.id === 'field-focus') {
      const f = holder(s, ctx)
      return f ? focusRing(f) : plate(s)
    }
    if (s.id === 'field-caret') return mesh(shared(`caret:${dims(s)}`, () => new THREE.BoxGeometry(s.w, s.h, 0.3).translate(0, 0, 0.15)), materials().ink, false)
    switch (s.role) {
      case 'rule': return rule(s)
      case 'progressRail': return s.pocket ? rail(s, ctx) : plate(s)
      case 'progressButton': return progressButton(s, false)
      case 'progressButtonCurrent': return progressButton(s, true)
      case 'field': return s.pocket ? field(s) : plate(s)
      case 'buttonSocket': return !s.pocket ? plate(s) : isWaiting(ctx.byId.get(`${s.id}-cap`)) ? waitingSocket(s) : socket(s)
      case 'button': case 'heroButton': return capsule(s, 6.5)
      case 'chip': return capsule(s, 3.5)
      case 'card': return card(s)
      default: return plate(s)
    }
  },
  pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
    if (s.id !== 'field-focus' && s.id !== 'field-caret') return
    const f = holder(s, ctx)
    if (!f) return
    if (s.id === 'field-caret') o.position.z = f.z0 + 0.04
    else {
      o.position.set(f.x + f.w / 2 - 960, 540 - (f.y + f.h / 2), 0)
      const hit = Math.min(1, Math.max(0, s.v?.[0] ?? 0))
      glowMaterial?.color.setScalar(0.8 + 1.6 * hit)
      coreMaterial?.color.setRGB(1.5 * (1 + 0.7 * hit), 0.34 * (1 + 0.7 * hit), 0.045 * (1 + 0.7 * hit))
    }
  }
}
