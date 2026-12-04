// The room of the fight scene: the floor of nine slabs with its seams, and every pillar, pane and corner gun while it stands, with the gun's dead body.
// It is made from the old arena's own makers (ground, pillars, panes, guns), which are called and not changed. It holds no health bar, no wreck, no sky and
// nothing of the old film: what is broken is the wreck layer's from its beat on, the dusk is the sky's.
// A plain function of the state it is given: it keeps no clock and no memory from frame to frame.
// Frame of `object`: the old arena's. x = page x - 960, y = 540 - page y, z = 0 on the page surface, in page pixels.
import * as THREE from 'three'
import { whole, type SlicedMaker, type Steps } from '../../../boss/slices'
import { lookKit } from '../../../boss/look1/kit'
import type { ViewCorner } from '../../../boss/view'
import { config } from '../../../config'
import { studio } from '../../../post/studio'
import type { Emitter, RealContext } from '../../../real/types'
import type { CameraPose, DrawList, Shape } from '../../../stage/types'
import { rise, seamLight } from '../../../arena/change'
import { groundSteps, type Wounds } from '../../../arena/ground'
import { makeBodies } from '../../../arena/lava/bodies'
import { SLAB_MIDDLES, slabAt } from '../../../arena/lava/slabs'
import { ARENA, EYE, PAGE, PANES, PILLARS, SLABS } from '../../../arena/layout'
import { gunsSteps, makeKit, makePanes, makePillars, poseGun, type Kit } from '../../../arena/props'
import { GRID, exact, ramp } from '../clock'
import { FOLDERS, type At, type Cell } from '../contract'

// One corner gun as the room is told it. `dead`: struck dead, the body stays where it stands, dark and still. `gone`: blown down, the room draws nothing of it.
export interface RoomGun { aim: number; tell?: number; firedAt?: number | null; dead?: boolean; gone?: boolean }

// One floor slab as the room is told it. `lift`: page pixels above its rest (below 0: sunk). `tiltX`, `tiltY`: radians about the two axes through its middle.
// `turn`: radians about the upright axis. `slideX`, `slideY`: page pixels it is pushed to the right and down the page. Left out: 0.
export interface RoomSlab { lift?: number; tiltX?: number; tiltY?: number; turn?: number; slideX?: number; slideY?: number }

const turnX = new THREE.Matrix4(), turnY = new THREE.Matrix4(), turnZ = new THREE.Matrix4(), move = new THREE.Matrix4()
// A slab's pose as a matrix in the room's frame, the old floor's own way (src/arena/lava/slabs.ts, slabMatrix): about the slab's middle.
export function roomSlabMatrix(index: number, p: RoomSlab | undefined, out = new THREE.Matrix4()): THREE.Matrix4 {
  if (!p) return out.identity()
  const m = SLAB_MIDDLES[index]!
  const cx = m.x - PAGE.w / 2, cy = PAGE.h / 2 - m.y
  out.makeTranslation(cx + (p.slideX ?? 0), cy - (p.slideY ?? 0), p.lift ?? 0)
  out.multiply(turnZ.makeRotationZ(p.turn ?? 0)).multiply(turnX.makeRotationX(p.tiltX ?? 0)).multiply(turnY.makeRotationY(p.tiltY ?? 0)).multiply(move.makeTranslation(-cx, -cy, 0))
  return out
}

const carriedPoint = new THREE.Vector3(), carryMatrix = new THREE.Matrix4()
// Where the floor has carried a point of the page (page pixels, `z` above the floor at rest), in the room's frame, and the slab it rides.
// For whoever stands on the floor: ask with the same slabs the room is posed with.
export function roomFloorAt(slabs: RoomState['slabs'], x: number, y: number, z = 0): { x: number; y: number; z: number; slab: number } {
  const slab = slabAt(x, y)
  carriedPoint.set(x - PAGE.w / 2, PAGE.h / 2 - y, z).applyMatrix4(roomSlabMatrix(slab, slabs?.[slab], carryMatrix))
  return { x: carriedPoint.x, y: carriedPoint.y, z: carriedPoint.z, slab }
}

export interface RoomState {
  // Seconds since the Submit button tore out of the page (running 5.1). The cracks, the split, the seams' light and the rise of what stands follow from it.
  time: number
  // The same clock for what stands (pillars, panes, guns): they rise from 1.0 to 1.9 of it. Left out: `time`.
  rise?: number
  // Ids of the pillars and panes that no longer stand ('pillar.0' to 'pillar.7', 'pane.0', 'pane.1'). The room stops drawing them; the wreck layer draws what is left.
  down?: readonly string[]
  // The four corner guns in the order of ARENA.corners: far left, far right, near left, near right. Left out: every gun stands and rests.
  guns?: readonly [RoomGun, RoomGun, RoomGun, RoomGun]
  // By id, 0 to 1: how far a pillar or a pane has faded out of the way of the lens (the camera's list for the shot).
  fade?: Readonly<Record<string, number>> | null
  // 0 to 1: how far what stands is stood upright for a low lens. 0 is the page's own lean, as seen straight from above.
  upright?: number
  // 0 to 1: how far the standing metal is in shade for a low lens.
  shade?: number
  // The nine slabs in the order of SLABS (middle, top, top-right, right, bottom-right, bottom, bottom-left, left, top-left). Left out: the floor lies at rest.
  slabs?: readonly (RoomSlab | undefined)[] | null
}

export type RoomLight = (e: Emitter) => void

export interface Room {
  object: THREE.Object3D
  // For the wreck layer, which is posed after the room each frame: the room's own stuff (the standing metal, the glass), the ceramic's picture of wounds,
  // and where each of the nine slabs stands as last posed (the order of SLABS; the same matrices the room's own things ride). Read, never written.
  kit: Kit
  wounds: Wounds
  slabs: readonly THREE.Matrix4[]
  pose(state: RoomState, light?: RoomLight): void
  dispose(): void
}

const clamp = (v: number): number => Math.min(1, Math.max(0, v))
const SEAM_LAMPS: { x: number; y: number }[] = [{ x: 598, y: 438 }, { x: 1368, y: 655 }, { x: 960, y: 812 }]
const REST: RoomGun = { aim: 0 }

export function* roomSteps(seed: number = config.seed): Steps<Room> {
  const root = new THREE.Group()
  root.name = 'fight-room'
  const kit = makeKit()
  const metal = { colour: kit.standing.color.clone(), mirrored: kit.standing.envMapIntensity }
  const ghosts: THREE.MeshPhysicalMaterial[] = []
  const glasses: [THREE.MeshPhysicalMaterial, THREE.MeshPhysicalMaterial][] = []
  const thin = <T extends THREE.MeshPhysicalMaterial>(m: T): T => {
    const g = studio(m.clone())
    g.transparent = true
    return g
  }
  yield
  const ground = yield* groundSteps(seed)
  yield
  const pillars = makePillars(kit)
  const panes = makePanes(kit)
  lookKit()
  yield
  const guns = yield* gunsSteps(kit)
  root.add(ground.object, pillars.object, panes.object, guns.object)
  // The floor as nine bodies (the old film's own), for a floor that is not at rest. Posed with a frame outside the old scene every slab lies at rest; the room then sets each slab's place itself.
  const bodies = makeBodies(ground.slabs)
  ground.slabs.top.parent!.add(bodies.object)
  const AT_REST = -1
  const pillarSlab = PILLARS.map((p) => slabAt(p.x, p.y))
  const paneSlab = PANES.map((p) => slabAt(p.x, (p.y0 + p.y1) / 2))
  const gunSlab = ARENA.corners.map((c) => slabAt(c.x, c.y))
  // What rides a slab, and its own place as made (null: it is placed anew at every pose from its position and scale).
  const riders: { o: THREE.Object3D; slab: number; rest: THREE.Matrix4 | null; auto: boolean }[] = []
  const rides = (o: THREE.Object3D, slab: number): void => { if (o.matrixAutoUpdate) o.updateMatrix(); riders.push({ o, slab, rest: o.matrixAutoUpdate ? null : o.matrix.clone(), auto: o.matrixAutoUpdate }) }
  pillars.list.forEach((p, i) => { rides(p.root.parent!, pillarSlab[i]!); rides(p.foot, pillarSlab[i]!) })
  panes.list.forEach((p, i) => { for (const o of [p.root.parent!, p.foot, p.shade]) rides(o, paneSlab[i]!) })
  guns.list.forEach((g, i) => rides(g.root, gunSlab[i]!))
  const shear = new THREE.Matrix4(), unshear = new THREE.Matrix4(), carried = new THREE.Matrix4()
  const by = SLABS.map(() => new THREE.Matrix4())

  const pose = (s: RoomState, light?: RoomLight): void => {
    const t = s.time
    const stood = s.rise ?? t
    root.visible = t >= 0
    if (!root.visible) return
    const down = new Set(s.down ?? [])
    const faded = s.fade ?? null
    ground.pose(t)
    // What stands leans up the screen as the page's picture has it; a low lens stands it upright.
    const k = clamp(s.upright ?? 0)
    for (const g of [pillars.object, panes.object]) {
      if (k > 0) {
        g.matrixAutoUpdate = false
        g.matrix.set(1, 0, -k * ARENA.leanX, 0, 0, 1, -k * ARENA.lean, 0, 0, 0, 1, 0, 0, 0, -k / EYE, 1)
        g.matrixWorldNeedsUpdate = true
      } else g.matrixAutoUpdate = true
    }
    const lit = 1 - 0.6 * clamp(s.shade ?? 0)
    kit.standing.color.copy(metal.colour).multiplyScalar(lit)
    kit.standing.envMapIntensity = metal.mirrored * lit

    panes.list.forEach((p, i) => {
      const id = PANES[i]!.id
      const up = down.has(id) ? 0 : rise(stood, p.order)
      const gone = clamp(faded?.[id] ?? 0)
      p.root.visible = up > 0
      p.whole.visible = up > 0 && gone < 1
      p.shade.visible = up > 0.5 && gone < 0.5
      p.foot.visible = up > 0 && gone < 0.5
      p.foot.scale.set(1, 1, Math.min(1, Math.max(0.02, up * 6)))
      p.root.scale.set(1, 1, Math.max(0.02, up))
      const [sheet, cap] = p.whole.children as [THREE.Mesh, THREE.Mesh]
      if (gone > 0 && gone < 1) {
        const g = (glasses[i] ??= [thin(kit.glass), thin(kit.glassEdge)])
        g[0].opacity = kit.glass.opacity * (1 - gone)
        g[1].opacity = kit.glassEdge.opacity * (1 - gone)
        sheet.material = g[0]
        cap.material = g[1]
      } else if (sheet.material !== kit.glass) {
        sheet.material = kit.glass
        cap.material = kit.glassEdge
      }
    })

    // Every pillar is drawn on its own: the eight as one body are the old arena's saving for the live site and are not used here.
    pillars.one.bodies.visible = false
    pillars.one.feet.visible = false
    pillars.list.forEach((p, i) => {
      const id = PILLARS[i]!.id
      const up = down.has(id) ? 0 : rise(stood, p.order)
      const gone = clamp(faded?.[id] ?? 0)
      p.root.visible = up > 0 && gone < 1
      p.foot.visible = up > 0 && gone < 0.5
      p.foot.scale.set(1, 1, Math.min(1, Math.max(0.02, up * 6)))
      p.root.scale.set(1, 1, Math.max(0.02, up))
      if (gone > 0 && gone < 1) {
        const g = (ghosts[i] ??= thin(kit.standing))
        g.color.copy(kit.standing.color)
        g.envMapIntensity = kit.standing.envMapIntensity
        g.opacity = 1 - gone
        p.body.material = g
        p.body.castShadow = gone < 0.5
      } else if (p.body.material !== kit.standing) {
        p.body.material = kit.standing
        p.body.castShadow = true
      }
    })

    guns.list.forEach((g, i) => {
      const told = s.guns?.[i] ?? REST
      const at = ARENA.corners[i]!
      if (told.gone) {
        g.root.visible = false
        return
      }
      const corner: ViewCorner = { id: i as 0 | 1 | 2 | 3, x: at.x, y: at.y, aim: told.aim, tell: told.dead ? 0 : told.tell ?? 0, firedAt: told.dead ? null : told.firedAt ?? null }
      poseGun(g, corner, stood, told.dead ? undefined : light)
    })

    // The floor: at rest it is the page's own; told otherwise it is nine bodies, and what stands on a slab rides it.
    const moved = !!s.slabs && s.slabs.some((p) => !!p && ((p.lift ?? 0) !== 0 || (p.tiltX ?? 0) !== 0 || (p.tiltY ?? 0) !== 0 || (p.turn ?? 0) !== 0 || (p.slideX ?? 0) !== 0 || (p.slideY ?? 0) !== 0))
    for (const r of riders) {
      if (r.rest) r.o.matrix.copy(r.rest)
      r.o.matrixAutoUpdate = r.auto
      r.o.matrixWorldNeedsUpdate = true
    }
    if (moved) {
      bodies.pose(AT_REST, k)
      const lean = 1 - k
      shear.set(1, 0, ARENA.leanX * lean, 0, 0, 1, ARENA.lean * lean, 0, 0, 0, 1, 0, 0, 0, 0, 1)
      unshear.set(1, 0, -ARENA.leanX * lean, 0, 0, 1, -ARENA.lean * lean, 0, 0, 0, 1, 0, 0, 0, 0, 1)
      bodies.slabs.forEach((g, i) => {
        roomSlabMatrix(i, s.slabs![i], carried)
        by[i]!.copy(shear).multiply(carried).multiply(unshear)
        g.matrix.copy(by[i]!)
        g.matrixWorldNeedsUpdate = true
      })
      // The ground's own riders were set at rest by the bodies: carry them on.
      for (const r of ground.slabs.riders) {
        r.object.matrix.premultiply(by[r.slab]!)
        r.object.matrixWorldNeedsUpdate = true
      }
      for (const r of riders) {
        if (!r.rest) r.o.updateMatrix()
        r.o.matrix.premultiply(by[r.slab]!)
        r.o.matrixAutoUpdate = false
        r.o.matrixWorldNeedsUpdate = true
      }
    } else {
      bodies.pose(null, 0)
      for (const m of by) m.identity()
    }

    // The surge of light as the page splits.
    if (light && t >= ARENA.splitAt && t < ARENA.splitAt + 1.1) {
      const surge = seamLight(t) - 1
      if (surge > 0.05) for (const l of SEAM_LAMPS) light({ x: l.x, y: l.y, z: 6, colour: [1, 0.45, 0.1], power: 0.9 * surge, reach: 520 })
    }
  }

  return {
    object: root,
    kit,
    wounds: ground.wounds,
    slabs: by,
    pose,
    dispose(): void {
      ground.dispose()
      pillars.dispose()
      panes.dispose()
      guns.dispose()
      bodies.dispose()
      kit.own.forEach((m) => m.dispose())
      ghosts.forEach((m) => m.dispose())
      glasses.forEach((g) => g.forEach((m) => m.dispose()))
    }
  }
}

export const makeRoom = (seed?: number): Room => whole(roomSteps(seed))

// THE ROOM OF EVERY FRAME OF THE FIGHT, as a plain function of the acted frame. What has fallen stays fallen, so the room's tale is one table for all
// eight sequences and lies here; each sequence's room cell asks it. Every place is a bar.beat of the cut through the clock; no frame is typed.
// FIRST PASS (blocking): the floor lies flat from the split on; what stands stands until its row of the ledger and is then the wreck layer's.

// Seconds of the old page break as the cut plays it (EN-01): the button is out on 5.1; the cracks race over beat 2; the page splits over beat 3 to 5.4+;
// from there the floor's own time runs on with the film.
export const roomTime = (n: number): number => (n < 0 ? -1 : 0.66 * ramp(n, '5.2', '5.3') + 0.49 * ramp(n, '5.3', '5.4+') + Math.max(0, n - exact('5.4+')) / GRID.fps)
// What stands shoots up from 6.4 (EN-02): pillars and panes first, the corner guns last, all up by 7.1.
export const roomRise = (n: number): number => 1.0 + 0.9 * ramp(n, '6.4', '7.1')

// THE LEDGER'S ROWS OF THE ROOM (wreck helper's ledger v1 with the director's rulings of 1:42 AM and 1:59 AM, December 4: the swept beam of bar 13
// cuts the left far inner pillar, the left far outer one falls to the first beam of 37.1): from its place on, the room no longer draws the thing.
export const ROOM_FALLS: readonly { id: string; at: string }[] = [
  { id: 'pillar.1', at: '13.3' },
  { id: 'pane.1', at: '15.2' },
  { id: 'pane.0', at: '16.2+' },
  { id: 'pillar.2', at: '17.1' },
  { id: 'pillar.6', at: '36.4' },
  { id: 'pillar.0', at: '37.1' },
  { id: 'pillar.3', at: '37.2' },
  { id: 'pillar.4', at: '46.1' },
  { id: 'pillar.5', at: '52.4' },
  { id: 'pillar.7', at: '54.1' }
]
// The corner guns in the order of ARENA.corners (far left, far right, near left, near right): struck dead (the body stays) or blown out of its hole (gone).
export const ROOM_GUNS: readonly { dead?: string; gone?: string }[] = [{ gone: '35.4' }, { dead: '54.3' }, { dead: '28.3' }, { dead: '54.4' }]

// What can fade before the lens, in the order its fades ride the room's shape.
export const ROOM_IDS: readonly string[] = [...PILLARS.map((p) => p.id), ...PANES.map((p) => p.id)]

const from = (n: number, place: string | undefined): boolean => place !== undefined && n >= exact(place)
// A gun at rest looks to the middle of the room. 0 is along +x, growing clockwise on the page.
const REST_AIM = ARENA.corners.map((c) => Math.atan2(PAGE.h / 2 - c.y, PAGE.w / 2 - c.x))

// `fade`: by the place in ROOM_IDS, 0 to 1, how far a pillar or a pane is faded out of the way of the lens.
export function roomStateAt(n: number, low = 0, fade: readonly number[] = []): RoomState {
  const faded: Record<string, number> = {}
  ROOM_IDS.forEach((id, i) => { if ((fade[i] ?? 0) > 0) faded[id] = fade[i]! })
  const guns = ROOM_GUNS.map((g, i) => ({ aim: REST_AIM[i]!, dead: from(n, g.dead), gone: from(n, g.gone) })) as unknown as RoomState['guns']
  return { time: roomTime(n), rise: roomRise(n), down: ROOM_FALLS.filter((f) => from(n, f.at)).map((f) => f.id), guns, fade: faded, upright: low, shade: low }
}

// How low the lens of a frame looks, 0 (straight down on the page) to 1 (along the floor): what stands is stood upright and in shade by it.
// The lens is the camera helper's cell of the sequence; where it gives none the scene's standing lens looks straight down.
const LENSES = import.meta.glob<Cell>('../s*/lens.ts', { eager: true })
export function roomLow(at: At): number {
  const pose: CameraPose | null = LENSES[`../${FOLDERS[at.seq]}/lens.ts`]?.lens?.(at) ?? null
  if (!pose) return 0
  const dx = pose.eye[0] - pose.target[0], dy = pose.eye[1] - pose.target[1], dz = pose.eye[2] - pose.target[2]
  const tilt = Math.acos(clamp(dz / Math.max(1e-6, Math.hypot(dx, dy, dz)))) * 180 / Math.PI
  const u = clamp((tilt - 8) / 32)
  return u * u * (3 - 2 * u)
}

// What the camera helper's cell of the sequence asks the room to fade on a frame: ids, the same list for every frame of a shot (`fades` of lens.ts).
// FIRST PASS: a thing on the list is faded out whole for the shot. No list, nothing fades.
export function roomFades(at: At): number[] {
  const ids = (LENSES[`../${FOLDERS[at.seq]}/lens.ts`] as { fades?: (at: At) => readonly string[] } | undefined)?.fades?.(at) ?? []
  return ROOM_IDS.map((id) => (ids.includes(id) ? 1 : 0))
}

export const ROOM_PART = 'fight-room'
// What a room cell puts on the list: the room's one anchor over the whole page, and from the split on the well that takes the page's own slab away.
export function roomShapes(at: At, out: DrawList): void {
  const over = { x: 0, y: 0, w: PAGE.w, h: PAGE.h, z1: 0, tone: 'dark' as const }
  if (roomTime(at.n) >= ARENA.clearAt) out.push({ ...over, id: 'fight-room-well', part: ROOM_PART, kind: 'well', z0: -ARENA.wellDepth })
  out.push({ ...over, id: 'fight-room', part: ROOM_PART, kind: 'anchor', z0: 0, v: [at.n, roomLow(at), ...roomFades(at)] })
}

// The room as last made, for the wreck layer (its kit, its picture of wounds, where each slab stands as last posed). Null until it is made.
let made: Room | null = null
export const roomMade = (): Room | null => made

const roomPart: SlicedMaker = {
  key: (s: Shape): string | null => (s.kind === 'anchor' ? 'room' : ''),
  make(): THREE.Object3D {
    const room = makeRoom()
    room.object.userData.room = made = room
    return room.object
  },
  *steps(): Steps<THREE.Object3D> {
    const room = yield* roomSteps()
    room.object.userData.room = made = room
    return room.object
  },
  pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
    ;(o.userData.room as Room).pose(roomStateAt(s.v?.[0] ?? 0, s.v?.[1] ?? 0, s.v?.slice(2)), ctx.light)
  },
  drop(o: THREE.Object3D): void {
    const room = o.userData.room as Room | undefined
    if (made === room) made = null
    room?.dispose()
  }
}
export const parts: Record<string, SlicedMaker> = { [ROOM_PART]: roomPart }
