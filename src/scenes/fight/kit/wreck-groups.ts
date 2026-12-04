// A CLOCK TO EACH GROUP OF THE FLOOR'S WOUNDS. The wreck helper's file; no old file is edited, an old body is called.
// The old film's wounds are one body on one frame: a wound can only come in the old film's order. Here each group of wounds (wreck-layer.ts, FloorGroup) is one more
// old body, made by the old maker, of which ONLY that group's wounds are drawn: its holes, rims, soot, cracks, glow, rubble, dust and smoke. It is posed at its own old
// frame, and its stuff reads the old film's numbers of that frame (the frame itself, the heat, the burnt bed, the beam) from a set of its own, kept as the old pose leaves
// them there: so a group's wounds are as far along as the old film has them at its own frame, whatever frame the rest of the floor is on. The room's light (how dim, how
// dark, how much day, the lava's glow) is not a wound's own: every group takes it as the floor has it on the frame drawn.
// The body it is made for (wreck-body.ts) draws what no group has, and is told on each frame whether the groups stand apart from the floor's frame: where they do not,
// it draws everything itself, as it always did, and nothing of this file is seen.
// Whose a wound is: by the old frame it is made on (its era, FLOOR_ERAS) and, in an era with holes, by the hole it lies nearest to. For the flat marks, the mouths, the
// dust and the smoke that is read from their own numbers; for the lifted plates, the stones and the glass (which carry no such number) from the old pose itself, read once
// on the frame before each making.
import * as THREE from 'three'
import { makeFilmWounds, type FilmWounds } from '../../../arena/wounds'
import { paneCuts, pillarCuts } from '../../../arena/wounds/cuts'
import { HOLES } from '../../../arena/wounds/plan'
import { now } from '../../../arena/wounds/stuff'
import { SLABS } from '../../../arena/layout'
import type { Kit } from '../../../arena/props'
import { CUE, filmFrameNow, setFilmFrame } from '../../../boss/film/cues'
import type { BossView } from '../../../boss/view'
import { FLOOR_ERAS, type FloorGroup } from './wreck-layer'

// `at`: which of the state's frames (WreckState.floors) is this group's.
export type GroupOf = Pick<FloorGroup, 'name' | 'eras' | 'holes'> & { at: number }
export interface GroupsMake {
  groups: readonly GroupOf[]
  // What the body does once to its own old wounds when they are made (the swept beam turned round), done to each group's body as well.
  turn?: ((root: THREE.Object3D) => unknown) | null
  // The body's own number for the room light on broken pieces (the dusk), read by each group's pieces as by the body's.
  pieceDim?: { value: number } | null
  // A puff that is no group's, whatever frame it is made on: the body keeps it. Asked of each puff by its place and size (aAt) and its life (aLife).
  loose?: ((at: THREE.BufferAttribute, life: THREE.BufferAttribute, i: number) => boolean) | null
}
export interface GroupsPose { upright: number; faded: Readonly<Record<string, number>> | null; slabs: readonly THREE.Matrix4[] | null }
export interface GroupBodies {
  // One old body to each group, in the groups' order. `frame`: the old frame it was last posed at (null: not posed, not drawn).
  bodies: readonly { name: string; object: THREE.Group; frame: number | null; own: Readonly<Record<string, { value: unknown }>> }[]
  // Before the body's own pose: each group at its frame (`floors`), or null where no group stands apart from the floor (then none is drawn).
  pose(floors: readonly number[] | null, how: GroupsPose): void
  // After the body's own pose: the body draws only what no group has (`apart`), or everything.
  main(apart: boolean): void
  // For the reader and the test. `whose`: of every lifted plate, stone and glass of the old body (by the slab's group and the mesh's place on it), the group that has it (-1: none).
  whose: readonly { slab: number; child: number; of: Int16Array }[]
  // The count of triangles, puffs and pieces each group has, and (last) what the body keeps.
  counts: readonly { triangles: number; puffs: number; pieces: number }[]
  // And of the body's own old wounds as they are made, whole.
  whole: { triangles: number; puffs: number; pieces: number }
  apart: boolean
  dispose(): void
}

// What one pane is made of in the old stands (as wreck-body.ts reads it).
const PANE_PARTS = 7
const EMPTY = new THREE.Matrix4().makeScale(0, 0, 0)
// A puff that is never made.
const NEVER = 1e9
const filled = (a: ArrayLike<number>, i: number): boolean => { for (const k of [0, 1, 2, 4, 5, 6, 8, 9, 10]) if (a[i * 16 + k] !== 0) return true; return false }

export const eraOf = (born: number): number => FLOOR_ERAS.findIndex((e) => born >= e.from && born < e.to)
const HOLE_ERA = HOLES.map((o) => eraOf(o.born))
// The group that has a wound made on old frame `born` at (x, y) (the old film's own places: from the page's middle, y up). -1: no group; the body keeps it.
export function groupOf(groups: readonly GroupOf[], born: number, x: number, y: number, only?: readonly number[]): number {
  const era = eraOf(born)
  if (era < 0) return -1
  let hole = -1, best = Infinity
  HOLES.forEach((o, n) => {
    if (HOLE_ERA[n] !== era || (only ? !only.includes(n) : o.born > born + 0.5)) return
    const far = Math.hypot(o.x - x, o.y - y) / o.r
    if (far < best) { best = far; hole = n }
  })
  if (hole >= 0) { const g = groups.findIndex((q) => q.holes.includes(hole)); if (g >= 0) return g }
  return groups.findIndex((q) => q.eras.includes(FLOOR_ERAS[era]!.name))
}

// The wound's own things on each slab's group of an old body: everything but the old stands, which are the last things placed there.
function woundsOn(root: THREE.Object3D, counts?: readonly number[]): { rafts: THREE.Group[]; lists: THREE.Object3D[][]; rest: THREE.Object3D[][] } {
  const rafts = SLABS.map((_, i) => root.getObjectByName(`wounds-slab-${i}`) as THREE.Group)
  if (rafts.some((r) => !r)) throw new Error('wreck groups: an old body has no group for a slab')
  const pillars = pillarCuts(), panes = paneCuts()
  const lists = rafts.map((r, slab) => {
    const n = counts ? counts[slab]! : r.children.length - pillars.filter((c) => c.slab === slab).length * 2 - panes.filter((g) => g.slab === slab).length * PANE_PARTS
    if (n < 0 || n > r.children.length) throw new Error('wreck groups: the old stands are not placed as read')
    return r.children.slice(0, n)
  })
  return { rafts, lists, rest: rafts.map((r, slab) => r.children.slice(lists[slab]!.length)) }
}
const isMany = (o: THREE.Object3D): o is THREE.InstancedMesh => (o as THREE.InstancedMesh).isInstancedMesh === true
const isDrawn = (o: THREE.Object3D): o is THREE.Mesh => (o as THREE.Mesh).isMesh === true && !isMany(o)

// Whose each triangle of a drawing is (its first corner's), or each puff of a mesh of puffs.
function whoseOf(g: THREE.BufferGeometry, groups: readonly GroupOf[], loose?: GroupsMake['loose']): { puffs: boolean; of: Int16Array } {
  const life = g.getAttribute('aLife') as THREE.BufferAttribute | undefined, c = g.getAttribute('aC') as THREE.BufferAttribute | undefined, at = g.getAttribute('aAt') as THREE.BufferAttribute | undefined
  if (at && life && (g as THREE.InstancedBufferGeometry).isInstancedBufferGeometry) {
    const of = new Int16Array(life.count)
    for (let i = 0; i < life.count; i++) of[i] = loose?.(at, life, i) ? -1 : groupOf(groups, life.getX(i), at.getX(i), at.getY(i))
    return { puffs: true, of }
  }
  const index = g.getIndex(), pos = g.getAttribute('position') as THREE.BufferAttribute | undefined
  if (!index || !pos || (!life && !c)) throw new Error('wreck groups: a drawing of the old wounds is not made as read')
  const of = new Int16Array(index.count / 3), seen = new Map<number, number>()
  for (let t = 0; t < of.length; t++) {
    const v = index.getX(t * 3)
    let who = seen.get(v)
    if (who === undefined) { who = groupOf(groups, life ? life.getX(v) : c!.getW(v), c ? c.getX(v) : pos.getX(v), c ? c.getY(v) : pos.getY(v)); seen.set(v, who) }
    of[t] = who
  }
  return { puffs: false, of }
}
// The same drawing with only one group's triangles (-1: what no group has).
function keptIndex(g: THREE.BufferGeometry, of: Int16Array, who: number): THREE.BufferAttribute {
  const index = g.getIndex()!, kept: number[] = []
  for (let t = 0; t < of.length; t++) if (of[t] === who) kept.push(index.getX(t * 3), index.getX(t * 3 + 1), index.getX(t * 3 + 2))
  const many = (g.getAttribute('position') as THREE.BufferAttribute).count > 65535
  return new THREE.BufferAttribute(many ? new Uint32Array(kept) : new Uint16Array(kept), 1)
}

// The old film's numbers an old body's stuff reads (stuff.ts, `now`: one set for every old body), given to this body as a set of its own.
// (Not the room's light: that stays the one set, as the floor's pose leaves it.)
const ROOM_LIGHT: readonly string[] = ['dim', 'night', 'day', 'lava']
const SHARED = new Map<object, string>(Object.entries(now).filter(([name]) => !ROOM_LIGHT.includes(name)).map(([name, u]) => [u as object, name]))
function ownNumbers(root: THREE.Object3D): { name: string; of: { value: unknown }; own: { value: unknown } }[] {
  const pairs = new Map<object, { name: string; of: { value: unknown }; own: { value: unknown } }>()
  const copyOf = (v: unknown): unknown => (v && typeof v === 'object' && typeof (v as { clone?: unknown }).clone === 'function' ? (v as { clone(): unknown }).clone() : v)
  root.traverse((o) => {
    const of = (o as THREE.Mesh).material
    for (const m of Array.isArray(of) ? of : of ? [of] : []) {
      const stuff = m as THREE.ShaderMaterial
      if (!stuff.isShaderMaterial) continue
      for (const k of Object.keys(stuff.uniforms)) {
        const u = stuff.uniforms[k] as { value: unknown }, name = SHARED.get(u)
        if (name === undefined) continue
        let p = pairs.get(u)
        if (!p) pairs.set(u, (p = { name, of: u, own: { value: copyOf(u.value) } }))
        stuff.uniforms[k] = p.own
      }
    }
  })
  return [...pairs.values()]
}
function keepNumbers(pairs: readonly { of: { value: unknown }; own: { value: unknown } }[]): void {
  for (const p of pairs) {
    const v = p.of.value, mine = p.own.value as { copy?: (v: unknown) => unknown } | null
    if (v && typeof v === 'object' && mine && typeof mine.copy === 'function') mine.copy(v)
    else p.own.value = v
  }
}

export function makeGroupBodies(seed: number, kit: Kit, into: THREE.Object3D, main: THREE.Object3D, make: GroupsMake): GroupBodies {
  const groups = make.groups
  if (!groups.length) throw new Error('wreck groups: no group is named')
  for (const g of groups) for (const h of g.holes) if (!HOLES[h] || HOLE_ERA[h]! < 0) throw new Error(`wreck groups: hole ${h} of group ${g.name} is not a hole of an era`)
  const poseOld = (w: FilmWounds, frame: number, upright: number, faded: Readonly<Record<string, number>> | null): void => {
    // Whoever sets the old film's frame sets it just before its own pose, and leaves it as it was.
    const before = filmFrameNow()
    setFilmFrame(frame)
    try { w.pose(null as unknown as BossView, upright, undefined, faded) } finally { setFilmFrame(before) }
  }
  const olds = groups.map(() => { const w = makeFilmWounds(seed, kit, into); make.turn?.(w.object); return w })
  const first = woundsOn(olds[0]!.object), counts = first.lists.map((l) => l.length)

  // WHOSE THE PLATES, STONES AND GLASS ARE: read from the first old body, on the frame before each making, in the old film's order.
  const manys = first.lists.flatMap((list, slab) => list.map((o, child) => ({ o, slab, child })).filter((x) => isMany(x.o)).map((x) => ({ mesh: x.o as THREE.InstancedMesh, slab: x.slab, child: x.child, of: new Int16Array((x.o as THREE.InstancedMesh).count).fill(-1), seen: new Uint8Array((x.o as THREE.InstancedMesh).count) })))
  // The totals, for the reader and the test.
  let piecesInAll = 0
  {
    const marks = [...new Set([...FLOOR_ERAS.flatMap((e) => [e.from, e.to]), ...HOLES.filter((_, n) => HOLE_ERA[n]! >= 0).map((o) => o.born)])].sort((a, b) => a - b)
    // From a mesh's own space to the room's (the old film's places: from the page's middle, y up), with the old body's slabs as the old pose leaves them.
    const top = ((): THREE.Object3D => { let o: THREE.Object3D = olds[0]!.object; while (o.parent) o = o.parent; return o })()
    const out = new THREE.Matrix4(), back = new THREE.Matrix4(), p = new THREE.Vector3()
    const read = (frame: number, give: (m: (typeof manys)[number], i: number, x: number, y: number) => number): void => {
      poseOld(olds[0]!, frame, 0, null)
      top.updateMatrixWorld(true)
      back.copy(top.matrixWorld).invert()
      for (const m of manys) {
        const a = m.mesh.instanceMatrix.array
        out.multiplyMatrices(back, m.mesh.matrixWorld)
        for (let i = 0; i < m.mesh.count; i++) {
          if (m.seen[i] || !filled(a, i)) continue
          m.seen[i] = 1
          p.set(a[i * 16 + 12]!, a[i * 16 + 13]!, a[i * 16 + 14]!).applyMatrix4(out)
          m.of[i] = give(m, i, p.x, p.y)
        }
      }
    }
    // (What the old film has before the first era, or lays when a body is made, is no group's.)
    read(Math.max(CUE.STRAFE, marks[0]! - 1), () => -1)
    for (let k = 0; k + 1 < marks.length; k++) {
      const from = marks[k]!, era = eraOf(from)
      const made = HOLES.map((o, n) => (HOLE_ERA[n] === era && o.born === from ? n : -1)).filter((n) => n >= 0)
      // A piece made in this stretch is its era's; made on the first frame of a stretch that begins with holes, it is of the one of those holes it is nearest to as it leaves
      // the floor (read on that frame), and made later in it, of the nearest of them where it then is.
      const give = (_m: unknown, _i: number, x: number, y: number): number => (era < 0 ? -1 : made.length ? groupOf(groups, from, x, y, made) : groups.findIndex((q) => q.eras.includes(FLOOR_ERAS[era]!.name)))
      if (from >= CUE.STRAFE) read(from, give)
      if (marks[k + 1]! - 1 > from) read(marks[k + 1]! - 1, give)
    }
    for (const m of manys) piecesInAll += m.mesh.count
  }

  // One old body's drawings cut down to one group (or, for the body itself, to what no group has).
  const cut = (root: THREE.Object3D, who: number, flip: boolean): { tally: { triangles: number; puffs: number; pieces: number }; flips: { g: THREE.BufferGeometry; full: THREE.BufferAttribute; kept: THREE.BufferAttribute }[]; puffs: { a: THREE.BufferAttribute; full: Float32Array; kept: Float32Array }[]; out: { mesh: THREE.InstancedMesh; at: number[] }[]; rafts: THREE.Group[]; rest: THREE.Object3D[][] } => {
    const on = woundsOn(root, counts), done = new Set<THREE.BufferGeometry>()
    const tally = { triangles: 0, puffs: 0, pieces: 0 }
    const flips: { g: THREE.BufferGeometry; full: THREE.BufferAttribute; kept: THREE.BufferAttribute }[] = [], puffs: { a: THREE.BufferAttribute; full: Float32Array; kept: Float32Array }[] = [], out: { mesh: THREE.InstancedMesh; at: number[] }[] = []
    on.lists.forEach((list, slab) => list.forEach((o, child) => {
      if (isMany(o)) {
        const m = manys.find((x) => x.slab === slab && x.child === child)
        if (!m || m.mesh.count !== o.count) throw new Error('wreck groups: an old body\'s pieces are not made as the first body\'s')
        const at: number[] = []
        for (let i = 0; i < o.count; i++) if (m.of[i] === who) tally.pieces++; else at.push(i)
        out.push({ mesh: o, at })
        return
      }
      if (!isDrawn(o)) throw new Error('wreck groups: a thing of the old wounds is neither a drawing nor a set of pieces')
      const g = o.geometry
      if (done.has(g)) return
      done.add(g)
      const whose = whoseOf(g, groups, make.loose)
      if (whose.puffs) {
        const a = g.getAttribute('aLife') as THREE.BufferAttribute, full = Float32Array.from(a.array as ArrayLike<number>), kept = Float32Array.from(full)
        for (let i = 0; i < whose.of.length; i++) if (whose.of[i] === who) tally.puffs++; else kept[i * 4] = NEVER
        puffs.push({ a, full, kept })
        if (!flip) { (a.array as Float32Array).set(kept); a.needsUpdate = true }
        return
      }
      const full = g.getIndex()!, kept = keptIndex(g, whose.of, who)
      tally.triangles += kept.count / 3
      flips.push({ g, full, kept })
      if (!flip) g.setIndex(kept)
    }))
    return { tally, flips, puffs, out, rafts: on.rafts, rest: on.rest }
  }
  const bodies = olds.map((w, n) => {
    const c = cut(w.object, n, false), pairs = ownNumbers(w.object)
    if (!pairs.some((p) => p.name === 'frame')) throw new Error('wreck groups: an old body\'s stuff does not read the old film\'s frame')
    if (make.pieceDim) w.object.traverse((o) => {
      const of = (o as THREE.Mesh).material
      for (const m of Array.isArray(of) ? of : of ? [of] : []) { const stuff = m as THREE.ShaderMaterial; if (stuff.isShaderMaterial && stuff.uniforms.uKey && stuff.uniforms.uDim) stuff.uniforms.uDim = make.pieceDim! }
    })
    w.object.visible = false
    return { name: groups[n]!.name, w, object: w.object, frame: null as number | null, pairs, own: Object.fromEntries(pairs.map((p) => [p.name, p.own])), ...c }
  })
  const mine = cut(main, -1, true)
  let apart = false

  return {
    bodies,
    whose: manys.map((m) => ({ slab: m.slab, child: m.child, of: m.of })),
    counts: [...bodies.map((b) => b.tally), mine.tally],
    whole: { triangles: mine.flips.reduce((n, f) => n + f.full.count / 3, 0), puffs: mine.puffs.reduce((n, q) => n + q.full.length / 4, 0), pieces: piecesInAll },
    get apart(): boolean { return apart },
    pose(floors, how): void {
      bodies.forEach((b, n) => {
        const frame = floors ? floors[groups[n]!.at] : undefined
        if (frame === undefined) { b.frame = null; b.object.visible = false; return }
        poseOld(b.w, frame, how.upright, how.faded)
        b.frame = frame
        keepNumbers(b.pairs)
        if (how.slabs) b.rafts.forEach((r, i) => { const m = how.slabs![i]; if (m) { r.matrix.copy(m); r.matrixWorldNeedsUpdate = true } })
        // Nothing of the old stands in a group's body: the pillars and the panes are the body's own.
        for (const list of b.rest) for (const o of list) o.visible = false
        for (const x of b.out) { for (const i of x.at) x.mesh.setMatrixAt(i, EMPTY); x.mesh.instanceMatrix.needsUpdate = true }
      })
    },
    main(on): void {
      if (on !== apart) {
        apart = on
        for (const f of mine.flips) f.g.setIndex(on ? f.kept : f.full)
        for (const p of mine.puffs) { (p.a.array as Float32Array).set(on ? p.kept : p.full); p.a.needsUpdate = true }
      }
      if (!on) return
      mine.out.forEach((x, k) => {
        for (const i of x.at) x.mesh.setMatrixAt(i, EMPTY)
        x.mesh.instanceMatrix.needsUpdate = true
        // (A thrown stone pales with the day, by a colour the old pose sets on each body's own stuff: the groups' stones as the floor's.)
        const mineIs = (x.mesh.material as THREE.MeshPhysicalMaterial).color
        if (mineIs && mineIs.isColor) for (const b of bodies) { const c = (b.out[k]?.mesh.material as THREE.MeshPhysicalMaterial | undefined)?.color; if (c && c.isColor) c.copy(mineIs) }
      })
    },
    dispose(): void { for (const b of bodies) { b.w.object.removeFromParent(); b.w.dispose() } }
  }
}
