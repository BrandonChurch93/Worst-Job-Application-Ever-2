// The wreck's body for the fight scene: the old wreck, called through its own makers and driven from a state the wreck layer gives (wreck-layer.ts). No old file is edited.
// The floor's wounds are the old film's wounds object, posed at the old frame the state names (set just before its pose, set back after it). The pillars' stumps and fallen tops and
// the panes' glass are the same old bodies, each posed by its own age since its beat of the ledger; where the state says 'old' they are left as the old pose has them, so that at the
// border the picture is the old code's own at the first fixed frame.
// Posed AFTER the room each frame (the arena helper's room.ts): it hangs under the room's group, wears the room's kit and may ride the room's nine slab matrices.
import * as THREE from 'three'
import { makeFilmWounds } from '../../../arena/wounds'
import { STUMP_FADE, makeStands, type Stands } from '../../../arena/wounds/stands'
import { halfAt, landed, paneCuts, pillarCuts, type PaneCut, type PillarCut } from '../../../arena/wounds/cuts'
import { fps } from '../../../arena/wounds/plan'
import { PANES, PILLARS, SLABS } from '../../../arena/layout'
import type { Kit } from '../../../arena/props'
import { CUE, cueEnd, filmFrameNow, setFilmFrame } from '../../../boss/film/cues'
import type { BossView } from '../../../boss/view'
import type { Age, WreckState } from './wreck-layer'

export interface WreckPose {
  // How far a low lens stands things upright (0 to 1), and how far the lens has faded each pillar out of its way (by the pillar's id): as the room is posed.
  upright?: number
  faded?: Readonly<Record<string, number>> | null
  // The room's nine slab matrices as last posed (the order of SLABS). Left out: the old film's own slab table at the floor's frame.
  slabs?: readonly THREE.Matrix4[] | null
}
export interface WreckBody { object: THREE.Group; pose(state: WreckState, how?: WreckPose): void; dispose(): void }

// What one pane is made of in a set of stands, in the order stands.ts places it: two groups of standing shards, two meshes of lying shards, three of the burst.
const PANE_PARTS = 7
// Seconds after a pane's break by which all its glass lies (the old flights last 0.5 and 0.6 s).
const PANE_SETTLED = 2

// The old stands (makeStands) put into nine groups of our own, with the things of each pillar and each pane found again by the order they were placed in.
function standsIn(kit: Kit): { stands: Stands; groups: THREE.Group[]; bodies: { c: PillarCut; stump: THREE.Object3D; half: THREE.Object3D }[]; sheets: { g: PaneCut; parts: THREE.Object3D[] }[] } {
  const stands = makeStands(kit)
  const groups = SLABS.map(() => { const g = new THREE.Group(); g.matrixAutoUpdate = false; return g })
  stands.place(groups)
  return { stands, groups, ...found(stands.cuts, groups.map((g) => g.children)) }
}
function found(cuts: readonly PillarCut[], lists: readonly (readonly THREE.Object3D[])[]): { bodies: { c: PillarCut; stump: THREE.Object3D; half: THREE.Object3D }[]; sheets: { g: PaneCut; parts: THREE.Object3D[] }[] } {
  const glass = paneCuts()
  const bodies: { c: PillarCut; stump: THREE.Object3D; half: THREE.Object3D }[] = [], sheets: { g: PaneCut; parts: THREE.Object3D[] }[] = []
  lists.forEach((all, slab) => {
    const mine = cuts.filter((c) => c.slab === slab), panes = glass.filter((g) => g.slab === slab)
    // The stands are the last things placed on a slab's group: each pillar's stump and half first, then each pane's seven parts.
    const list = all.slice(all.length - mine.length * 2 - panes.length * PANE_PARTS)
    if (list.length !== mine.length * 2 + panes.length * PANE_PARTS) throw new Error('wreck body: the old stands are not placed as read')
    mine.forEach((c, i) => {
      const stump = list[i * 2]!, half = list[i * 2 + 1]!
      if (Math.abs(stump.position.x - c.x) > 1e-6 || Math.abs(stump.position.y - c.y) > 1e-6 || stump.children.length !== 2 || half.children.length !== 3) throw new Error('wreck body: a stump is not where the old stands place it')
      bodies.push({ c, stump, half })
    })
    panes.forEach((g, i) => sheets.push({ g, parts: list.slice(mine.length * 2 + i * PANE_PARTS, mine.length * 2 + (i + 1) * PANE_PARTS) }))
  })
  return { bodies, sheets }
}

// The swept beam of bar 13 runs LEFT end first in the new fight (the director, 1:59 AM MT, December 4); the old one ran right end first, and the old body wrote the frame each mark is
// born on into its shapes (the first number of `aLife`). Here those births are mirrored within the old sweep, in this body's own shapes only: no old file and no shared list is touched.
// What it does NOT turn round: the small stones beside the channel, which the old pose throws by its own list (they keep the old order; named as a stand-in).
// SMOKE: the old smoke of the channel is born up to this many frames after its mark; it is mirrored with it.
const SMOKE = 6
export function turnSweepRound(root: THREE.Object3D): number {
  const lo = CUE.SWEEP, hi = cueEnd('SWEEP'), seen = new Set<unknown>()
  let turned = 0
  root.traverse((o) => {
    const a = (o as THREE.Mesh).geometry?.getAttribute?.('aLife') as THREE.BufferAttribute | undefined
    if (!a || a.itemSize !== 4 || seen.has(a)) return
    seen.add(a)
    for (let i = 0; i < a.count; i++) { const b = a.getX(i); if (b >= lo && b <= hi + SMOKE) { a.setX(i, lo + hi - b); turned++ } }
    a.needsUpdate = true
  })
  return turned
}

export interface WreckMake { sweep?: 'old' | 'left-first' }
export function makeWreckBody(seed: number, kit: Kit, into: THREE.Object3D, make: WreckMake = {}): WreckBody {
  // The old wounds, whole, with their own stands inside (the pillars and panes as the old pose has them at the floor's frame).
  const wounds = makeFilmWounds(seed, kit, into)
  const rafts = SLABS.map((_, i) => wounds.object.getObjectByName(`wounds-slab-${i}`) as THREE.Group)
  if (make.sweep === 'left-first') turnSweepRound(wounds.object)
  if (rafts.some((r) => !r)) throw new Error('wreck body: the old wounds have no group for a slab')
  const inner = found(pillarCuts(), rafts.map((r) => r.children))
  // The born frame of each hot cut face, as the old body made it: the face's glow is read from the floor's frame and this.
  const lifeOf = (o: THREE.Object3D): THREE.Vector3 | null => { const m = (o.children[1] as THREE.Mesh | undefined)?.material as THREE.ShaderMaterial | undefined; const u = m?.uniforms?.uLife?.value; return u instanceof THREE.Vector3 ? u : null }
  const born = inner.bodies.map((b) => lifeOf(b.stump)?.x ?? null)
  // One more set of stands for each pane, for the pane's own clock: only that pane's glass of it is ever shown.
  const own = PANES.map((_, index) => {
    const s = standsIn(kit)
    s.groups.forEach((g, i) => rafts[i]!.add(g))
    for (const b of s.bodies) { b.stump.visible = false; b.half.visible = false }
    return { ...s, sheet: s.sheets.find((x) => x.g.index === index) ?? null, innerSheet: inner.sheets.find((x) => x.g.index === index) ?? null }
  })
  const axis = new THREE.Vector3()
  const hide = (list: readonly THREE.Object3D[]): void => { for (const o of list) o.visible = false }

  const pose = (state: WreckState, how: WreckPose = {}): void => {
    const faded = how.faded ?? null
    // The floor: the old pose at the old frame. Whoever sets the old film's frame sets it just before its own pose, and leaves it as it was.
    const before = filmFrameNow()
    setFilmFrame(state.floor)
    try { wounds.pose(null as unknown as BossView, how.upright ?? 0, undefined, faded) } finally { setFilmFrame(before) }
    if (how.slabs) rafts.forEach((r, i) => { const m = how.slabs![i]; if (m) { r.matrix.copy(m); r.matrixWorldNeedsUpdate = true } })
    // Each pillar by its own age.
    inner.bodies.forEach((b, n) => {
      const age: Age = state.pillars[b.c.index] ?? null
      const life = lifeOf(b.stump)
      if (age === 'old') { if (life && born[n] !== null) life.x = born[n]!; return }
      const on = age !== null && (faded?.[PILLARS[b.c.index]!.id] ?? 0) < STUMP_FADE
      b.stump.visible = on
      b.half.visible = on
      if (age === null) return
      if (life) life.x = state.floor - age * fps
      const at = halfAt(b.c, Math.min(age, landed(b.c)))
      b.half.position.set(at.x, at.y, at.z)
      b.half.quaternion.setFromAxisAngle(axis.set(-Math.sin(b.c.dir), Math.cos(b.c.dir), 0), at.tip)
    })
    // Each pane by its own age: the first break is the old shot (jagged glass left standing in the rail), the second the old blast.
    own.forEach((o, index) => {
      const p = state.panes[index] ?? { first: null, again: null }
      for (const g of o.groups) g.visible = false
      if (!o.sheet || !o.innerSheet) return
      if (p.first === 'old') return
      hide(o.innerSheet.parts)
      if (p.first === null) return
      const g = o.sheet.g
      // Its own clock while the glass flies; once it lies (PANE_SETTLED seconds), the floor's frame, so that the power-up's blast moves the lying glass on the floor's clock.
      const flying = g.shot + p.first * fps
      const frame = p.again !== null && Number.isFinite(g.blown) ? g.blown + p.again * fps : Math.min(p.first < PANE_SETTLED ? flying : Math.max(g.shot + PANE_SETTLED * fps, state.floor), g.blown - 1)
      o.stands.pose(frame, faded)
      for (const b of o.bodies) { b.stump.visible = false; b.half.visible = false }
      for (const s of o.sheets) if (s !== o.sheet) hide(s.parts)
      for (const g of o.groups) g.visible = true
    })
  }

  return {
    object: wounds.object,
    pose,
    dispose(): void { wounds.dispose(); for (const o of own) o.stands.dispose() }
  }
}
