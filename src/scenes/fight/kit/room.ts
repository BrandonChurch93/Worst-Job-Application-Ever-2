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
import { look, room as lamp } from '../../../post/look'
import { rise, seamLight } from '../../../arena/change'
import { ROOM as DUSK, roomLightApply } from '../../../arena/roomlight'
import { groundSteps, type Wounds } from '../../../arena/ground'
import { makeBodies } from '../../../arena/lava/bodies'
import { SLAB_MIDDLES, slabAt, slabPose } from '../../../arena/lava/slabs'
import { CUE, filmFrameNow, setFilmFrame } from '../../../boss/film/cues'
import { makeLava, type Lava } from '../../../arena/lava'
import { lavaDay, lavaFill, lavaNear } from '../../../arena/lava/under'
import { ARENA, EYE, PAGE, PANES, PILLARS, SLABS } from '../../../arena/layout'
import { gunsSteps, makeKit, makePanes, makePillars, poseGun, type Kit } from '../../../arena/props'
import { clock, cut55, plan53, PLAN } from '../clock/now'
import { atOf, FOLDERS, type At, type Cell } from '../contract'

// THE TWO CLOCKS OF THE FIGHT. The room reads whichever clock the keeper's one word names (clock/plan.json, read in clock/now.ts): as committed that is
// the cut of 55 bars, and then every place below is the 55 bar cut's own and nothing here differs from before. Under the cut of 53 bars each table below
// gives its second reading: `two(old, now)` is a place or a list written once for each cut. Nothing is kept from frame to frame: the word is read once,
// when the file is loaded, and never changes while a film is drawn.
const NEW = PLAN === 'plan53'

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
  // His shadow on the floor: the middle of a dark soft disc (page pixels), how far it reaches and how dark it is at its middle (0 to 1). Left out: none.
  shadow?: { x: number; y: number; r: number; dark: number }
  // By id of a pillar: how far it leans about its foot, as the two small turns of its body (radians). Left out: every pillar stands as made.
  lean?: Readonly<Record<string, readonly [number, number]>>
  // 0 to 1: how far the standing metal is in shade for a low lens.
  shade?: number
  // The nine slabs in the order of SLABS (middle, top, top-right, right, bottom-right, bottom, bottom-left, left, top-left). Left out: the floor lies at rest.
  slabs?: readonly (RoomSlab | undefined)[] | null
  // Rocks torn out of the floor that hang over it (the power-up): each where it is on this frame, page pixels and height, its three half sizes and turns.
  rocks?: readonly RoomRock[] | null
  // 0 to 1: how far the light of the seams' bed is banked where slabs stand apart (the floor broken for good). Nothing is banked while the floor lies at rest.
  bed?: number
  // The lava's light of the first fixed frame: the old film's frame the old lava is posed at (the old body is called, not changed). Left out: none.
  lava?: number | null
  // 0 to 1: how much of the old lava's smoke columns stands (0: none; 1: the old film's own size). Left out: the old film's own.
  smoke?: number
  // Dust lying low on the floor: one ring that runs out from a place, and a puff along the seams of each slab (in the order of SLABS). Left out: none.
  dust?: RoomDust | null
}
// `ring`: its middle (page pixels), how far out it has run, how high it stands and how thick it is (0 to 1). `seams`: by slab, how thick the puff along
// its seams is (0 to 1) and how far it has risen (0 to 1). `up`: how high over the floor a further ring's foot hangs (left out: it stands on the floor).
export interface RoomRing { x: number; y: number; r: number; wide: number; thick: number; up?: number; deep?: number; flat?: number; grain?: number; back?: boolean; cloud?: boolean; tone?: number; side?: number; near?: number; edge?: number; rag?: number }
export interface RoomDust {
  ring?: RoomRing
  // Further rings standing at the same time as `ring` (the blows of a list, ROOM_BLOW below); a further ring has no flat puff.
  rings?: readonly RoomRing[]
  seams?: readonly ({ thick: number; spread: number } | undefined)[]
  // Ash adrift round a place: the place on the page and how many seconds it has drifted.
  ash?: { x: number; y: number; t: number }
}

export type RoomLight = (e: Emitter) => void

export interface Room {
  object: THREE.Object3D
  // For the wreck layer, which is posed after the room each frame: the room's own stuff (the standing metal, the glass), the ceramic's picture of wounds,
  // and where each of the nine slabs stands as last posed (the order of SLABS; the same matrices the room's own things ride). Read, never written.
  kit: Kit
  wounds: Wounds
  slabs: readonly THREE.Matrix4[]
  // By id, 0 to 1: how far each pillar or pane is faded out of the way of the lens, as last posed (RoomState.fade as it came; null when nothing is
  // faded or the room is not posed). For the wreck's layer:
  // its layer may leave a FALLEN pillar's stump out of a lens's way by this record. The room itself draws nothing new by it. Read, never written.
  faded: Readonly<Record<string, number>> | null
  // The share of its colour and of its mirror the standing metal keeps as last posed: 1 seen from straight above, down to 0.4 for a lens along the
  // floor (1 when the room is not posed). For the wreck's layer, so a fallen pillar's bodies can stand in the same shade as the whole ones beside
  // them. Read, never written.
  lit: number
  pose(state: RoomState, light?: RoomLight): void
  dispose(): void
}

const clamp = (v: number): number => Math.min(1, Math.max(0, v))
// `hole`: the half width of the hole it left in the floor, 0 while it still lies in it.
export interface RoomRock { x: number; y: number; z: number; size: readonly [number, number, number]; turn: readonly [number, number, number]; hole?: number }
// One broken lump, a little over one pixel across before it is sized: an icosahedron with every corner pushed in or out by a fixed share and the whole
// sheared, each `kind` its own way, so no two kinds have one outline. `kind` 0 to ROCK_KINDS - 1.
const ROCK_KINDS = 5
function rockShape(kind: number): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(1, kind % 2)
  const p = g.getAttribute('position')
  const lean = 0.25 * kind - 0.5
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + kind * 5.17) * 43758.5453
    const k = 0.55 + 0.8 * (h - Math.floor(h))
    p.setXYZ(i, (x + lean * z) * k, y * k * (1 - 0.12 * kind), (z + 0.3 * lean * x) * k)
  }
  g.computeVertexNormals()
  return g
}
const SEAM_LAMPS: { x: number; y: number }[] = [{ x: 598, y: 438 }, { x: 1368, y: 655 }, { x: 960, y: 812 }]
const REST: RoomGun = { aim: 0 }
// The bed under a broken floor. `banked`: the share of the seam bed's light taken where slabs stand apart. `z`: how deep the dark crust lies, just under the
// seams' bed. `wide`, `high`: its size about the page's middle: the page's own, so nothing of it lies under the apron or shows past the floor's edge.
// `crust`: its colour, a dark brown: MEASURED (film 12832 beside 12833 on the join with the lens's roll laid) the
// gaps stood at about (79,65,56) and (89,66,47) where the first fixed frame has (43,33,31) and (47,37,33), so the first PICK (0.58, 0.3, 0.14) was cut until the gaps stood near the fixed frame's.
// A trial, off unless asked: the crust goes down to lie `under` below the deepest rim of a tipped slab on the frames where a rim goes deeper than the
// crust's own place, so no slab's top is ever under it. Off, and on every frame where no rim is that deep, the crust lies where it always lay. Frames
// with lava laid and the cut of 55 bars are left out.
export const ROOM_CRUST = { on: false as boolean, under: 1 }
const rimPoint = new THREE.Vector3(), rimMatrix = new THREE.Matrix4()
// How deep the crust lies under the slabs as posed (a plain function of what it is given).
export function roomCrustDepth(slabs: RoomState['slabs'], lava: number | null | undefined, on: boolean = ROOM_CRUST.on): number {
  if (!on || !NEW || lava != null || !slabs) return BED.z
  let low = 0
  SLABS.forEach((slab, i) => {
    roomSlabMatrix(i, slabs[i], rimMatrix)
    for (const q of slab.outline) low = Math.min(low, rimPoint.set(q.x - 960, 540 - q.y, 0).applyMatrix4(rimMatrix).z)
  })
  return Math.min(BED.z, low - ROOM_CRUST.under)
}
const BED = { banked: 0.985, z: -ARENA.seamDepth - 1, wide: PAGE.w, high: PAGE.h, crust: [0.13, 0.065, 0.04] } as const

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
  // The stuff of the slabs' sides takes the room's light from the old film's clock, which is unset in the scene: the room hands it its own.
  const sides: { value: number }[] = []
  bodies.object.traverse((o) => {
    const u = ((o as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms?.uDim
    if (u && !sides.includes(u)) sides.push(u)
  })
  // THE BED UNDER A BROKEN FLOOR. At rest the seam's bed is the light itself (the old ground's own). Where slabs stand apart after an event the bed would
  // show as a flat bright patch and, past it, whatever lies behind the page: so the bed gets its own copy of the wall's stuff, whose light the room banks,
  // and under it lies one dark crust with dull veins over the whole floor, shown only while slabs are moved. Nothing at rest changes.
  const wallStuff = ground.slabs.walls.material as THREE.MeshBasicMaterial
  const bedMesh = ground.slabs.walls.parent!.children.find((c) => c !== ground.slabs.walls && (c as THREE.Mesh).material === wallStuff) as THREE.Mesh | undefined
  const bedStuff = wallStuff.clone()
  bedStuff.onBeforeCompile = wallStuff.onBeforeCompile
  bedStuff.customProgramCacheKey = wallStuff.customProgramCacheKey
  if (bedMesh) bedMesh.material = bedStuff
  const crustStuff = new THREE.ShaderMaterial({
    uniforms: { uDim: { value: 1 }, uHot: { value: 1 }, uCrust: { value: new THREE.Vector3(BED.crust[0], BED.crust[1], BED.crust[2]) } },
    vertexShader: 'varying vec2 vAt;\nvoid main() { vAt = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: /* glsl */ `
      uniform float uDim, uHot;
      uniform vec3 uCrust;
      varying vec2 vAt;
      float crustHash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
      float crustNoise( vec2 p ) {
        vec2 i = floor( p ), f = fract( p );
        f = f * f * ( 3.0 - 2.0 * f );
        return mix( mix( crustHash( i ), crustHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( crustHash( i + vec2( 0.0, 1.0 ) ), crustHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
      }
      void main() {
        float plate = crustNoise( vAt * 0.021 ) + 0.5 * crustNoise( vAt * 0.057 + 7.0 );
        float vein = 1.0 - smoothstep( 0.0, 0.022, abs( plate - 0.75 ) );
        vec3 crust = uCrust * ( 0.7 + 0.6 * crustNoise( vAt * 0.19 ) ) * ( 0.22 + 0.78 * uDim );
        gl_FragColor = vec4( crust + vec3( 0.34, 0.06, 0.01 ) * vein * uHot, 1.0 );
      }`,
    toneMapped: false,
    fog: false
  })
  const crust = new THREE.Mesh(new THREE.PlaneGeometry(BED.wide, BED.high), crustStuff)
  crust.position.set(ARENA.leanX * BED.z, ARENA.lean * BED.z, BED.z)
  crust.frustumCulled = false
  crust.visible = false
  ground.slabs.top.parent!.add(crust)
  // The rocks of the power-up: bits of the page's ceramic, made once and hidden until the room is told where they are.
  const rockGeos = Array.from({ length: ROCK_KINDS }, (_, i) => rockShape(i))
  const rocks = new THREE.Group()
  rocks.matrixAutoUpdate = false
  // The floor's own grey, matt where it broke; and the hole each one leaves, as dark as the old ground's cracks, lying on the floor.
  const rockStuff = (kit.chip as THREE.MeshPhysicalMaterial).clone()
  rockStuff.onBeforeCompile = kit.chip.onBeforeCompile
  rockStuff.customProgramCacheKey = kit.chip.customProgramCacheKey
  rockStuff.color.setRGB(ROOM_ROCKS.grey[0], ROOM_ROCKS.grey[1], ROOM_ROCKS.grey[2])
  const holeStuff = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.016, 0.014, 0.013), toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })
  const holeGeo = new THREE.CircleGeometry(1, 7)
  {
    const p = holeGeo.getAttribute('position')
    for (let i = 1; i < p.count; i++) { const h = Math.sin(i * 91.7) * 43758.5453, k = 0.7 + 0.5 * (h - Math.floor(h)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, 0) }
  }
  const holeList = Array.from({ length: ROOM_ROCKS.count[0] + ROOM_ROCKS.count[1] }, () => {
    const m = new THREE.Mesh(holeGeo, holeStuff)
    m.frustumCulled = false
    m.visible = false
    rocks.add(m)
    return m
  })
  const rockList = Array.from({ length: ROOM_ROCKS.count[0] + ROOM_ROCKS.count[1] }, (_, i) => {
    const m = new THREE.Mesh(rockGeos[(i * 3) % ROCK_KINDS]!, rockStuff)
    m.castShadow = true
    m.frustumCulled = false
    m.visible = false
    rocks.add(m)
    return m
  })
  // The dust: a low wall standing in a ring and a low wall along each slab's seams, feet on the floor, drawn only while there is dust.
  const dustNoise = /* glsl */ `
    float dustHash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
    float dustNoise( vec2 p ) {
      vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
      return mix( mix( dustHash( i ), dustHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( dustHash( i + vec2( 0.0, 1.0 ) ), dustHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
    }`
  const dustColour = new THREE.Vector3(ROOM_DUST.colour[0], ROOM_DUST.colour[1], ROOM_DUST.colour[2])
  const ringStuff = new THREE.ShaderMaterial({
    uniforms: { uDim: { value: 1 }, uDust: { value: dustColour }, uThick: { value: 0 }, uBack: { value: 0 }, uCloud: { value: 0 }, uTone: { value: 1 }, uSide: { value: 0 }, uFar: { value: 1 }, uNear: { value: 1 }, uEdge: { value: 0 }, uRag: { value: 0 } },
    // `uBack` 1: only the half of the ring behind its middle, as the lens sees it, is drawn, so nothing of it stands between the lens and what stands
    // at its middle (the hull's fall). `uCloud` 1: its grain is wide billows, darker at the foot than at the top, so it reads on a pale slab (with
    // pale dust alone nothing showed that anything struck). `uTone`: how many times as pale it is (1: the room's dust as it was). `uSide`, with `uBack`: 0 to 1, how far the
    // drawn half reaches round to the ring's two sides, so dust thrown out along the floor to left and right of the middle is seen (0: the far half alone, as it was). Back, cloud and side 0 and tone 1: the ring as it was, to the last number.
    // `uNear`: how high the ring's NEAR half stands, as a share of its far half (1: as high all round, as it was): a ring drawn on all sides stands low before what
    // stands at its middle and higher behind it (the hull's fall, trial 3).
    // `uEdge`: over 0, the wall is nothing where the lens sees it nearly edge-on (a facing under `uEdge`), so the walls of a ring seen whole do not stand side
    // by side as even strokes at its two ends (a comb); 0: as it was. `uRag`: 0 to 1, the ring is broken into wisps of unlike
    // lengths, gaps and paleness round its rim; with it each wall is turned its own way round, stands its own way out and its own height (the pose below), so no
    // two walls carry the same wisps; 0: as it was.
    // No straight line anywhere in it (it read as a pale box round him on 8.2): the wall thins to nothing at its foot as at
    // its top, it thins to nothing where the lens sees it edge-on (`vFace`), and its grain is clouds, not upright streaks.
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vFace, vBehind;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4( position, 1.0 );
        vBehind = ( modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).z - mv.z;
        vFace = abs( dot( normalize( normalMatrix * vec3( position.xy, 0.0 ) ), normalize( - mv.xyz ) ) );
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uDim, uThick, uBack, uCloud, uTone, uSide, uFar, uNear, uEdge, uRag;
      uniform vec3 uDust;
      varying vec2 vUv;
      varying float vFace, vBehind;
      ${dustNoise}
      void main() {
        float h = vUv.y;
        if ( uNear < 1.0 ) h /= mix( uNear, 1.0, smoothstep( - 0.1, 0.1, vBehind / uFar ) );
        float body = 1.6 * smoothstep( 0.0, 0.3, h ) * pow( max( 1.0 - h, 0.0 ), 1.2 );
        float streak = 0.6 * dustNoise( vec2( vUv.x * 70.0, h * 3.0 ) ) + 0.4 * dustNoise( vec2( vUv.x * 23.0 + 7.0, h * 1.5 + 3.0 ) );
        float billow = 0.6 * dustNoise( vec2( vUv.x * 14.0, h * 3.0 ) ) + 0.4 * dustNoise( vec2( vUv.x * 5.0 + 7.0, h * 1.5 + 3.0 ) );
        float cloud = mix( streak, billow, uCloud );
        float grain = 0.3 + 0.7 * smoothstep( 0.15, 0.85, cloud );
        float behind = mix( 1.0, smoothstep( 0.1 - 0.2 * uSide, 0.45 - 0.35 * uSide, vBehind / uFar ), uBack );
        float shade = mix( 1.0, 0.5 + 0.4 * smoothstep( 0.0, 0.8, h ) + 0.25 * ( billow - 0.5 ), uCloud );
        float face = smoothstep( 0.0, 0.45, vFace );
        if ( uEdge > 0.0 ) face = smoothstep( uEdge, 0.45 + 0.1 * uEdge, vFace );
        if ( uRag > 0.0 ) {
          vec2 round = vec2( cos( vUv.x * 6.2831853 ), sin( vUv.x * 6.2831853 ) );
          face *= mix( 1.0, smoothstep( 0.3, 0.62, dustNoise( round * 2.6 + 5.0 ) ), uRag );
          shade *= 1.0 + 0.5 * uRag * ( dustNoise( round * 1.7 + 11.0 ) - 0.5 );
        }
        gl_FragColor = vec4( uDust * shade * uTone * ( 0.22 + 0.78 * uDim ), uThick * body * grain * face * behind );
      }`,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    fog: false
  })
  // A low wall of dust standing in a ring, so a low lens sees it too: its foot on the floor, thinning upward.
  // Several walls, one behind the other, give the ring a body.
  const ringGeo = new THREE.CylinderGeometry(1, 1, 1, 96, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5)
  const ring = Array.from({ length: ROOM_DUST.ring.walls }, () => {
    const m = new THREE.Mesh(ringGeo, ringStuff)
    m.frustumCulled = false
    m.visible = false
    rocks.add(m)
    return m
  })
  // FURTHER RINGS (RoomDust.rings): each has its own walls and its own copy of the ring's stuff, made the first time a frame asks for it, so a film
  // that asks for none has none.
  const moreRings: { stuff: THREE.ShaderMaterial; walls: THREE.Mesh[] }[] = []
  const ringSet = (): { stuff: THREE.ShaderMaterial; walls: THREE.Mesh[] } => {
    const stuff = ringStuff.clone()
    stuff.uniforms.uDust = ringStuff.uniforms.uDust!
    const walls = Array.from({ length: ROOM_DUST.ring.walls }, () => {
      const m = new THREE.Mesh(ringGeo, stuff)
      m.frustumCulled = false
      m.visible = false
      rocks.add(m)
      return m
    })
    return { stuff, walls }
  }
  // A STAMP'S PUFF (`flat`): dust lying low over the floor round the foot, thick at the foot and thinning to a ragged rim with no round line in it
  // (a smooth ring reads as a drawn ripple and a puff as pale as the floor does not show). It is the
  // pale dust at the foot and a warm dark brown toward its rim, so it reads on a pale slab; `uGrain` throws dark grains out along rays on the landing's
  // first frames only.
  const flatStuff = new THREE.ShaderMaterial({
    uniforms: {
      uDim: { value: 1 }, uDust: { value: dustColour }, uThick: { value: 0 }, uGrain: { value: 0 },
      uGrit: { value: new THREE.Vector3(ROOM_DUST.stamps.grit[0], ROOM_DUST.stamps.grit[1], ROOM_DUST.stamps.grit[2]) },
      uWarm: { value: new THREE.Vector3(ROOM_DUST.stamps.warm[0], ROOM_DUST.stamps.warm[1], ROOM_DUST.stamps.warm[2]) }
    },
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      void main() {
        vAt = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uDim, uThick, uGrain;
      uniform vec3 uDust, uGrit, uWarm;
      varying vec2 vAt;
      ${dustNoise}
      void main() {
        float rad = length( vAt );
        vec2 dir = vAt / max( rad, 0.0001 );
        float rag = 0.62 + 0.38 * dustNoise( dir * 2.7 + 5.0 );
        float ray = dustNoise( dir * 5.0 + 3.0 );
        float cloud = 0.6 * dustNoise( vAt * 5.0 + 11.0 ) + 0.4 * dustNoise( vAt * 2.0 + 3.0 );
        float far = rad / rag;
        float body = ( 1.0 - smoothstep( 0.7, 1.0, far ) ) * ( 0.6 + 0.4 * smoothstep( 0.2, 0.8, cloud ) );
        float grit = uGrain * smoothstep( 0.62, 0.8, dustNoise( vAt * 38.0 + 1.0 ) ) * smoothstep( 0.35, 0.7, ray ) * smoothstep( 0.3, 0.6, rad ) * ( 1.0 - smoothstep( 0.85, 1.0, rad ) );
        vec3 tone = mix( 0.9 * uDust, uWarm, smoothstep( 0.3, 0.9, far ) ) * ( 0.75 + 0.25 * smoothstep( 0.25, 0.75, cloud ) );
        gl_FragColor = vec4( mix( tone, 0.7 * uGrit, grit ) * ( 0.72 + 0.28 * uDim ), uThick * clamp( body + grit, 0.0, 1.0 ) );
      }`,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    fog: false
  })
  // HIS SHADOW ON THE FLOOR (RoomState.shadow): a soft dark disc lying on the slab under him. It only darkens what lies under it: no lamp throws it and
  // nothing else in the room is lit or shaded by it. Whole out to `soft` of its reach, then thinning to nothing at its rim.
  const shadowStuff = new THREE.ShaderMaterial({
    uniforms: { uDark: { value: 0 }, uSoft: { value: ROOM_SHADOW.soft } },
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      void main() {
        vAt = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uDark, uSoft;
      varying vec2 vAt;
      void main() {
        float body = 1.0 - smoothstep( uSoft, 1.0, length( vAt ) );
        gl_FragColor = vec4( 0.0, 0.0, 0.0, uDark * body * body );
      }`,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    fog: false
  })
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 64), shadowStuff)
  shadow.frustumCulled = false
  shadow.visible = false
  shadow.matrixAutoUpdate = false
  const flatGeo = new THREE.CircleGeometry(1, 96)
  const flat = new THREE.Mesh(flatGeo, flatStuff)
  flat.frustumCulled = false
  flat.visible = false
  rocks.add(flat)
  rocks.add(shadow)
  // Ash adrift (bars 17 and 18, while he lies): a few small flecks that rise slowly and are carried one way, each born small, grown and gone again.
  // Where each fleck is comes from the seconds drifted alone; nothing is kept from frame to frame.
  // Each fleck is a small card that faces the lens, soft at its rim and of no even shape (flat hexagons with hard
  // edges read as holes in the picture). Its size is a share of the picture's height, far as near; it is paler the nearer it drifts to the lens, and
  // some are lit orange by the fires. A fleck's card carries its size, its own shape and its thickness in the three scales of its place.
  const ashGeo = new THREE.PlaneGeometry(2, 2)
  const ashStuff = new THREE.ShaderMaterial({
    uniforms: {
      uDim: { value: 1 }, uThick: { value: ROOM_DUST.ash.thick }, uMid: { value: new THREE.Vector3() }, uDeep: { value: ROOM_DUST.ash.deep },
      uFar: { value: new THREE.Vector3(ROOM_DUST.ash.colour[0], ROOM_DUST.ash.colour[1], ROOM_DUST.ash.colour[2]) },
      uNear: { value: new THREE.Vector3(ROOM_DUST.ash.near[0], ROOM_DUST.ash.near[1], ROOM_DUST.ash.near[2]) },
      uLit: { value: new THREE.Vector3(ROOM_DUST.ash.lit[0], ROOM_DUST.ash.lit[1], ROOM_DUST.ash.lit[2]) }
    },
    vertexShader: /* glsl */ `
      uniform vec3 uMid;
      uniform float uDeep;
      varying vec2 vAt;
      varying float vShape, vThick, vNear, vLit;
      void main() {
        vec4 c = modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
        float size = length( instanceMatrix[0].xyz );
        vShape = length( instanceMatrix[1].xyz );
        vThick = length( instanceMatrix[2].xyz );
        vLit = instanceColor.r;
        vNear = smoothstep( - uDeep, uDeep, c.z - ( modelViewMatrix * vec4( uMid, 1.0 ) ).z );
        vAt = position.xy;
        c.xy += position.xy * size * ( 0.8 + 0.5 * vNear ) * ( - c.z ) / projectionMatrix[1][1];
        gl_Position = projectionMatrix * c;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uDim, uThick;
      uniform vec3 uFar, uNear, uLit;
      varying vec2 vAt;
      varying float vShape, vThick, vNear, vLit;
      void main() {
        vec2 q = vAt * vec2( 1.0, 1.0 + 0.5 * fract( vShape * 7.31 ) );
        float rad = length( q ), ang = atan( q.y, q.x );
        float rim = 0.56 + 0.2 * sin( ang * 2.0 + vShape * 40.0 ) + 0.13 * sin( ang * 3.0 + vShape * 90.0 ) + 0.09 * sin( ang * 5.0 + vShape * 170.0 );
        float body = 1.0 - smoothstep( 0.55 * rim, rim, rad );
        vec3 tone = mix( mix( uFar, uNear, vNear ) * ( 0.5 + 0.5 * uDim ), uLit, step( 0.5, vLit ) );
        gl_FragColor = vec4( tone, uThick * vThick * body );
      }`,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    fog: false
  })
  const ash = new THREE.InstancedMesh(ashGeo, ashStuff, ROOM_DUST.ash.count)
  ash.frustumCulled = false
  ash.visible = false
  for (let i = 0; i < ROOM_DUST.ash.count; i++) ash.setColorAt(i, new THREE.Color((i * 0.3819660113) % 1 < ROOM_DUST.ash.fires ? 1 : 0, 0, 0))
  rocks.add(ash)
  const ashAt = new THREE.Matrix4()
  const frac = (v: number): number => v - Math.floor(v)
  const seamStuffs = SLABS.map((_, i) => new THREE.ShaderMaterial({
    uniforms: { uDim: { value: 1 }, uDust: { value: dustColour }, uThick: { value: 0 }, uSeed: { value: i * 7.3 } },
    vertexShader: 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: /* glsl */ `
      uniform float uDim, uThick, uSeed;
      uniform vec3 uDust;
      varying vec2 vUv;
      ${dustNoise}
      void main() {
        float low = 1.0 - vUv.y;
        float grain = smoothstep( 0.2, 0.7, dustNoise( vec2( vUv.x * 0.03 + uSeed, vUv.y * 1.5 ) ) );
        gl_FragColor = vec4( uDust * ( 0.22 + 0.78 * uDim ), uThick * sqrt( low ) * ( 0.25 + 0.75 * grain ) );
      }`,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    fog: false
  }))
  const seamDust = SLABS.map((slab, i) => {
    const pos: number[] = [], uv: number[] = []
    let along = 0
    slab.open.forEach((open, j) => {
      const a = slab.outline[j]!, b = slab.outline[(j + 1) % slab.outline.length]!
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy)
      if (open && len > 0.01) {
        // A low wall standing on the seam: its foot on the floor (0), its top one high (the puff's height is its scale).
        const q = [[a.x, a.y, along, 0], [a.x, a.y, along, 1], [b.x, b.y, along + len, 1], [b.x, b.y, along + len, 0]]
        for (const c of [0, 1, 2, 0, 2, 3]) { pos.push(q[c]![0]! - 960, 540 - q[c]![1]!, q[c]![3]!); uv.push(q[c]![2]!, q[c]![3]!) }
      }
      along += len
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    const m = new THREE.Mesh(g, seamStuffs[i]!)
    m.material.side = THREE.DoubleSide
    m.frustumCulled = false
    m.visible = false
    rocks.add(m)
    return m
  })
  ground.slabs.top.parent!.add(rocks)
  const AT_REST = -1
  let lava: Lava | null = null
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
    room.faded = root.visible && s.fade && Object.keys(s.fade).length ? s.fade : null
    room.lit = 1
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
    room.lit = lit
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
      const tip = s.lean?.[id]
      p.root.rotation.set(tip ? tip[0] : 0, tip ? tip[1] : 0, 0)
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
    const banked = moved ? clamp(s.bed ?? 0) : 0
    bedStuff.color.copy(wallStuff.color).multiplyScalar(1 - BED.banked * banked)
    crust.visible = moved
    if (moved) {
      bodies.pose(AT_REST, k)
      for (const u of sides) u.value = lamp.light
      crustStuff.uniforms.uDim!.value = lamp.light
      const lean = 1 - k
      shear.set(1, 0, ARENA.leanX * lean, 0, 0, 1, ARENA.lean * lean, 0, 0, 0, 1, 0, 0, 0, 0, 1)
      unshear.set(1, 0, -ARENA.leanX * lean, 0, 0, 1, -ARENA.lean * lean, 0, 0, 0, 1, 0, 0, 0, 0, 1)
      bodies.slabs.forEach((g, i) => {
        roomSlabMatrix(i, s.slabs![i], carried)
        by[i]!.copy(shear).multiply(carried).multiply(unshear)
        g.matrix.copy(by[i]!)
        g.matrixWorldNeedsUpdate = true
      })
      const bedZ = roomCrustDepth(s.slabs, s.lava)
      crust.position.set(ARENA.leanX * bedZ, ARENA.lean * bedZ, bedZ)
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

    // The rocks that hang: leant as the picture leans, like everything that has a height.
    const lean = 1 - k
    rocks.matrix.set(1, 0, ARENA.leanX * lean, 0, 0, 1, ARENA.lean * lean, 0, 0, 0, 1, 0, 0, 0, 0, 1)
    rocks.matrixWorldNeedsUpdate = true
    rockList.forEach((m, i) => {
      const r = s.rocks?.[i]
      m.visible = !!r && r.size[0] > 0.01
      if (!r || !m.visible) return
      m.position.set(r.x - 960, 540 - r.y, r.z)
      m.scale.set(r.size[0], r.size[1], r.size[2])
      m.rotation.set(r.turn[0], r.turn[1], r.turn[2])
    })
    holeList.forEach((m, i) => {
      const r = s.rocks?.[i]
      m.visible = !!r && (r.hole ?? 0) > 0.01
      if (!r || !m.visible) return
      m.position.set(r.x - 960, 540 - r.y, 0.5)
      m.scale.set(r.hole!, r.hole! * 0.78, 1)
      m.rotation.set(0, 0, r.turn[2])
    })

    // The lava's light of the first fixed frame: the old film's own lava, made when it is first wanted, posed at the old film's frame the state names over
    // the slabs as they now lie. That frame is set just before its pose and set back straight after it, inside this call (the contract's rule 4). On every
    // other frame the body is hidden and the three numbers of the old lava that the scene does not itself put back at rest are put back here.
    if (s.lava != null) {
      if (!lava) {
        lava = makeLava(ROOM_LAVA.seed)
        root.add(lava.object)
      }
      const before = filmFrameNow()
      setFilmFrame(s.lava)
      lava.object.visible = true
      try { lava.pose(light, by, ROOM_LAVA.boss, null, ROOM_LAVA.button) } finally { setFilmFrame(before) }
      // The old lava's smoke columns (none on 54.3, they grow ragged from nothing to the old film's own size at the
      // border): the old body sets how high they stand on every pose; the room takes its share of that height straight after, so they rise from the foot
      // with the old film's own ragged top. Nothing is kept: the next pose sets the height anew.
      const cols = lava.object.getObjectByName('arena-fire-smoke-columns') as THREE.Mesh | undefined
      const on = (cols?.material as THREE.ShaderMaterial | undefined)?.uniforms?.uOn
      if (cols && on && s.smoke != null) {
        on.value *= s.smoke
        if (on.value <= 0.01) cols.visible = false
      }
    } else {
      if (lava) lava.object.visible = false
      lavaFill.value = 0
      lavaDay.value = 0
      lavaNear.value.w = 0
    }

    // The dust.
    const dust = s.dust
    const ringOn = !!dust?.ring && dust.ring.thick > 0.004
    if (ringOn) {
      ringStuff.uniforms.uDim!.value = lamp.light
      ringStuff.uniforms.uThick!.value = dust!.ring!.thick
      ringStuff.uniforms.uBack!.value = dust!.ring!.back ? 1 : 0
      ringStuff.uniforms.uCloud!.value = dust!.ring!.cloud ? 1 : 0
      ringStuff.uniforms.uTone!.value = dust!.ring!.tone ?? 1
      ringStuff.uniforms.uSide!.value = dust!.ring!.side ?? 0
      ringStuff.uniforms.uNear!.value = dust!.ring!.near ?? 1
      ringStuff.uniforms.uEdge!.value = dust!.ring!.edge ?? 0
      ringStuff.uniforms.uRag!.value = dust!.ring!.rag ?? 0
      ringStuff.uniforms.uFar!.value = Math.max(1, dust!.ring!.r)
    }
    ring.forEach((m, j) => {
      const rag = ringOn ? dust!.ring!.rag ?? 0 : 0
      const r = ringOn ? dust!.ring!.r - j * (dust!.ring!.deep ?? ROOM_DUST.ring.deep) * (rag > 0 ? 1 + 0.5 * rag * Math.sin(j * 2.3 + 1) : 1) : 0
      m.visible = ringOn && r > 1
      if (!m.visible) return
      m.position.set(dust!.ring!.x - 960, 540 - dust!.ring!.y, 0)
      m.scale.set(r, r, dust!.ring!.wide * (1 - (0.5 * j) / ROOM_DUST.ring.walls) * (rag > 0 ? 1 - 0.3 * rag * Math.abs(Math.sin(j * 1.9 + 0.4)) : 1))
      m.rotation.z = rag > 0 ? j * 2.4 : 0
    })
    const others = dust?.rings ?? []
    for (let i = 0; i < Math.max(others.length, moreRings.length); i++) {
      const g = others[i] && others[i]!.thick > 0.004 ? others[i] : undefined
      if (!g && !moreRings[i]) continue
      const set = (moreRings[i] ??= ringSet())
      if (g) {
        const u = set.stuff.uniforms
        u.uDim!.value = lamp.light
        u.uThick!.value = g.thick
        u.uBack!.value = g.back ? 1 : 0
        u.uCloud!.value = g.cloud ? 1 : 0
        u.uTone!.value = g.tone ?? 1
        u.uSide!.value = g.side ?? 0
        u.uNear!.value = g.near ?? 1
        u.uEdge!.value = g.edge ?? 0
        u.uRag!.value = g.rag ?? 0
        u.uFar!.value = Math.max(1, g.r)
      }
      set.walls.forEach((m, j) => {
        const rag = g ? g.rag ?? 0 : 0
        const r = g ? g.r - j * (g.deep ?? ROOM_DUST.ring.deep) * (rag > 0 ? 1 + 0.5 * rag * Math.sin(j * 2.3 + 1) : 1) : 0
        m.visible = !!g && r > 1
        if (!m.visible) return
        m.position.set(g!.x - 960, 540 - g!.y, g!.up ?? 0)
        m.scale.set(r, r, g!.wide * (1 - (0.5 * j) / ROOM_DUST.ring.walls) * (rag > 0 ? 1 - 0.3 * rag * Math.abs(Math.sin(j * 1.9 + 0.4)) : 1))
        m.rotation.z = rag > 0 ? j * 2.4 : 0
      })
    }
    shadow.visible = !!s.shadow && s.shadow.dark > 0.004 && s.shadow.r > 1
    if (shadow.visible) {
      const d = s.shadow!
      shadowStuff.uniforms.uDark!.value = d.dark
      shadow.matrix.makeScale(d.r, d.r, 1).setPosition(d.x - 960, 540 - d.y, ROOM_SHADOW.lies)
      if (moved) shadow.matrix.premultiply(by[slabAt(d.x, d.y)]!)
      shadow.matrixWorldNeedsUpdate = true
    }
    flat.visible = ringOn && !!dust!.ring!.flat
    if (flat.visible) {
      flatStuff.uniforms.uDim!.value = lamp.light
      flatStuff.uniforms.uThick!.value = dust!.ring!.thick
      flatStuff.uniforms.uGrain!.value = dust!.ring!.grain ?? 0
      flat.position.set(dust!.ring!.x - 960, 540 - dust!.ring!.y, ROOM_DUST.stamps.lies)
      flat.scale.set(dust!.ring!.flat!, dust!.ring!.flat!, 1)
    }
    ash.visible = !!dust?.ash
    if (ash.visible) {
      const A = ROOM_DUST.ash, d = dust!.ash!
      ashStuff.uniforms.uDim!.value = lamp.light
      ashStuff.uniforms.uMid!.value.set(d.x - 960, 540 - d.y, (A.high[0] + A.high[1]) / 2)
      for (let i = 0; i < A.count; i++) {
        const turn = d.t / A.life + frac(i * 0.6180339887), go = Math.floor(turn), p = turn - go, age = p * A.life
        const h = (k: number): number => frac(Math.sin((i + 1) * 12.9898 + (go + 1) * 78.233 + k * 37.719) * 43758.5453)
        const far = A.reach[0] + (A.reach[1] - A.reach[0]) * Math.sqrt(h(1)), ang = 2 * Math.PI * h(2)
        const x = d.x + Math.cos(ang) * far + A.drift[0] * age + A.sway * Math.sin(2 * Math.PI * (p + h(3)))
        const y = d.y + Math.sin(ang) * far + A.drift[1] * age
        const z = A.high[0] + (A.high[1] - A.high[0]) * h(4) + A.rise * age
        const size = A.size[0] + (A.size[1] - A.size[0]) * h(5)
        ash.setMatrixAt(i, ashAt.makeScale(size, 0.05 + 0.95 * h(6), Math.max(0.001, Math.sin(Math.PI * p))).setPosition(x - 960, 540 - y, z))
      }
      ash.instanceMatrix.needsUpdate = true
    }
    seamDust.forEach((m, i) => {
      const d = dust?.seams?.[i]
      m.visible = !!d && d.thick > 0.004
      if (!d || !m.visible) return
      const u = seamStuffs[i]!.uniforms
      u.uDim!.value = lamp.light
      u.uThick!.value = d.thick
      m.scale.set(1, 1, ROOM_DUST.seam.wide * Math.max(0.05, d.spread))
    })

    // The surge of light as the page splits.
    if (light && t >= ARENA.splitAt && t < ARENA.splitAt + 1.1) {
      const surge = seamLight(t) - 1
      if (surge > 0.05) for (const l of SEAM_LAMPS) light({ x: l.x, y: l.y, z: 6, colour: [1, 0.45, 0.1], power: 0.9 * surge, reach: 520 })
    }
  }

  const room: Room = {
    object: root,
    kit,
    wounds: ground.wounds,
    slabs: by,
    faded: null,
    lit: 1,
    pose,
    dispose(): void {
      ground.dispose()
      lava?.dispose()
      for (const g of rockGeos) g.dispose()
      rockStuff.dispose()
      holeStuff.dispose()
      holeGeo.dispose()
      bedStuff.dispose()
      crustStuff.dispose()
      ringStuff.dispose()
      shadowStuff.dispose()
      shadow.geometry.dispose()
      moreRings.forEach((set) => set.stuff.dispose())
      ringGeo.dispose()
      flatStuff.dispose()
      flatGeo.dispose()
      ashStuff.dispose()
      ashGeo.dispose()
      for (const m of seamStuffs) m.dispose()
      for (const m of seamDust) m.geometry.dispose()
      crust.geometry.dispose()
      pillars.dispose()
      panes.dispose()
      guns.dispose()
      bodies.dispose()
      kit.own.forEach((m) => m.dispose())
      ghosts.forEach((m) => m.dispose())
      glasses.forEach((g) => g.forEach((m) => m.dispose()))
    }
  }
  return room
}

export const makeRoom = (seed?: number): Room => whole(roomSteps(seed))

// THE ROOM OF EVERY FRAME OF THE FIGHT, as a plain function of the acted frame. What has fallen stays fallen, so the room's tale is one table for all
// eight sequences and lies here; each sequence's room cell asks it. Every place is a bar.beat of the cut through the clock; no frame is typed.
// FIRST PASS (blocking): the floor lies flat from the split on; what stands stands until its row of the ledger and is then the wreck layer's.

// The shapes of the rows of the tables below. They stand outside the reading so that other files can name them.
export interface RoomDrive { name: string; on: boolean; at: string; after?: number; x: number; y: number; deep: number; turn: number; throw?: number; holds: string; back: string; blow?: Omit<RoomBlow, 'at' | 'x' | 'y'> | false }
export interface RoomRide { name: string; on: boolean; from: string; to: string; after?: number; frames?: number; a: { x: number; y: number }; b: { x: number; y: number }; every: number; blow: Omit<RoomBlow, 'at' | 'x' | 'y'> }
type BlowDust = { readonly round: boolean; readonly near: number; readonly edge: number; readonly rag: number; readonly quick: number; readonly ahead: number; readonly low: number; readonly first: number; readonly grows: number; readonly lasts: number; readonly from: number; readonly reach: number; readonly wide: number; readonly deep: number; readonly thick: number; readonly tone: number; readonly side: number; readonly top?: number; readonly drops?: number }
type BlowRocks = { readonly count: number; readonly lead: number; readonly late: number; readonly open: number; readonly start: number; readonly flies: readonly [number, number]; readonly high: readonly [number, number]; readonly out: readonly [number, number]; readonly size: readonly [number, number]; readonly large: { readonly count: number; readonly size: readonly [number, number] }; readonly breaks: number; readonly top?: number }
export interface RoomBlow { at: number; x: number; y: number; clear?: { x: number; y: number }; gone?: number; dust?: Partial<BlowDust> | false; rocks?: Partial<BlowRocks> | false }

// ONE READING OF THE ROOM'S TABLES. Everything from here to the reading's end is written once and read for one cut: `NEW` says which of the two readings
// of a `two(old, now)` it takes, and `C` is that cut's clock, so every place is a place of that cut. As committed the film plays the 55-bar cut and
// there is one reading, the same as before. Under the cut of 53 bars there are two: its own, and the 55-bar cut's beside it for the frames the 53-bar
// cut carries over from the 55-bar cut (ROOM_CARRIED, after the reading's end). A reading keeps nothing from frame to frame.
function reading(NEW: boolean, C: typeof clock) {
  const { GRID, exact, ramp } = C
  const two = <T>(old: T, now: T): T => (NEW ? now : old)

  // Seconds of the old page break as the cut plays it (EN-01): the button is out on 5.1; the cracks race over beat 2; the page splits over beat 3 to 5.4+;
  // from there the floor's own time runs on with the film.
  const roomTime = (n: number): number => (n < 0 ? -1 : 0.66 * ramp(n, '5.2', '5.3') + 0.49 * ramp(n, '5.3', '5.4+') + Math.max(0, n - exact('5.4+')) / GRID.fps)
  // What stands shoots up from 6.4 (EN-02): pillars and panes first, the corner guns last, all up by 7.1.
  const roomRise = (n: number): number => 1.0 + 0.9 * ramp(n, '6.4', '7.1')

  // THE LEDGER'S ROWS OF THE ROOM (the wreck's ledger: the swept beam of bar 13
  // cuts the left far inner pillar, the left far outer one falls to the first beam of 37.1): from its place on, the room no longer draws the thing.
  const ROOM_FALLS: readonly { id: string; at: string; early?: number }[] = two<readonly { id: string; at: string; early?: number }[]>([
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
  ], [
    // The cut of 53 bars (the plan's count): each piece is spent once. `early`: frames
    // before its place on which the thing already stops standing (he is through the left glass about four frames before he lands on 21.1). Below 0: frames
    // after it (the swept beam, on from 37.4+, cuts pillar 3 thirty-six frames later, about seven before 38.2: the wreck's own clock).
    { id: 'pillar.1', at: '14.4' },
    { id: 'pane.0', at: '21.1', early: 4 },
    { id: 'pillar.2', at: '21.1' },
    { id: 'pillar.0', at: '32.1' },
    { id: 'pane.1', at: '34.4' },
    { id: 'pillar.6', at: '37.4' },
    { id: 'pillar.3', at: '37.4+', early: -36 },
    { id: 'pillar.4', at: '46.1' },
    { id: 'pillar.5', at: '50.4' },
    { id: 'pillar.7', at: '52.1' }
  ])
  // The corner guns in the order of ARENA.corners (far left, far right, near left, near right): struck dead (the body stays) or blown out of its hole (gone).
  const ROOM_GUNS: readonly { dead?: string; gone?: string }[] = two<readonly { dead?: string; gone?: string }[]>(
    [{ gone: '35.4' }, { dead: '54.3' }, { dead: '28.3' }, { dead: '54.4' }],
    [{ gone: '36.2+' }, { dead: '52.3' }, { dead: '31.3' }, { dead: '52.4' }]
  )

  // What can fade before the lens, in the order its fades ride the room's shape.
  const ROOM_IDS: readonly string[] = [...PILLARS.map((p) => p.id), ...PANES.map((p) => p.id)]

  const from = (n: number, place: string | undefined, early = 0): boolean => place !== undefined && n >= exact(place) - early
  // A gun at rest looks to the middle of the room. 0 is along +x, growing clockwise on the page.
  const REST_AIM = ARENA.corners.map((c) => Math.atan2(PAGE.h / 2 - c.y, PAGE.w / 2 - c.x))

  // THE LAVA'S LIGHT OF THE FIRST FIXED FRAME (what gives film 12833 its warm brown haze that the scene's last frame
  // lacks). MEASURED on the join adead8bf: on film 12833 the old lava lights the floor from below and from the seams
  // (its soot, its bounce, its glow on the walls, five warm lamps of 1,400 to 18,000) and on film 12832 every one of those numbers was 0. The room calls
  // that same body (src/arena/lava, not changed) as an event: from `from`, behind the white of the last burst, it stands at the old film's frame CUE.GONE,
  // and from `runs` its clock walks the wreck helper's own line (CUE.GONE on 54.3 to CUE.WALK on `border`, straight between), so the cut to the fixed
  // frame finds lava, soot and lamps as it left them. Nothing at rest, nothing before `from`. `on`: false leaves it out. `smoke`: the old lava's smoke
  // columns stand from the first of these two cues and reach the old film's own size on the second; before the first there is none. `seed`, `boss` and `button` are
  // the old film's own at its frame CUE.WALK, MEASURED from the old film's view on film 12833: the button's box keeps the old lava's
  // fire and smoke clear of the Submit button and its word, as on the fixed frame.
  const ROOM_LAVA = {
    on: true, from: two('54.1', '52.1'), runs: two('54.3', '52.3'), border: two('56.1', '54.1'), smoke: [two('55.1', '53.1'), two('56.1', '54.1')], seed: 20261124, boss: { x: 829, y: 544 },
    button: { x: 960, y: 650, w: 176.96949152542373, h: 57.45762711864407, rot: 0, top: 9.493220338983052 }
  } as const
  function roomLavaAt(n: number): number | undefined {
    if (!ROOM_LAVA.on || n <= exact(ROOM_LAVA.from)) return undefined
    const a = exact(ROOM_LAVA.runs), b = exact(ROOM_LAVA.border)
    return CUE.GONE + (CUE.WALK - CUE.GONE) * Math.min(1, Math.max(0, (n - a) / (b - a)))
  }

  // THE FLOOR'S NINE SLABS. At rest until an event; from the event on each stands as the event left it.
  // `last`: the floor of the first fixed frame, which is the old film's own table of slabs at its cue WALK, called and not copied. The nine go to it
  // between the two places of `settles`, behind the white of the hull's burst, and stand so to the scene's last frame.
  const ROOM_FLOOR = { last: CUE.WALK, settles: [two('54.1', '52.1'), two('54.2', '52.2')] } as const
  // The nine are THROWN on the hit of the first place of `settles`: most of the way in the first frames, then to rest by the second place. Nothing moves before the hit.
  const thrown = (k: number): number => 1 - (1 - k) * (1 - k) * (1 - k)
  // THE HEAVES. A slab is thrown up on the hit of `at` (whole within `throw` frames), hangs, drops from `falls` and lies at rest again on `down`: so nobody
  // who walks the floor later finds it moved. Only slabs on which neither he nor the machine stands at that time (the machine's table of its feet:
  // at the power-up they stand on slabs 7, 0, 8 and 6), and only away from the line between lens and fighters.
  // The blows that land on the floor in bars 17 to 21, by the cue sheet: 17.1 its foot comes down (its four feet are on slab 0); 18.3 a step and 18.4 a
  // second step (its forefeet are on slabs 8 and 6); 19.1 the last foot plants over him (slab 7); 21.1 the spear leg comes down on him (slab 7): dust, which
  // the sheet has thinning at 22.1. `dip`: pixels down on the hit. `back`: when the slab is level again. `gone`: when its dust is gone.
  const ROOM_HITS: readonly { slab: number; at: string; back: string; gone: string; dip: number }[] = two<readonly { slab: number; at: string; back: string; gone: string; dip: number }[]>([
    { slab: 0, at: '17.1', back: '17.1+', gone: '17.2', dip: 4 },
    { slab: 8, at: '18.3', back: '18.3+', gone: '18.4', dip: 3 },
    { slab: 6, at: '18.4', back: '18.4+', gone: '19.1', dip: 3 },
    { slab: 7, at: '19.1', back: '19.1+', gone: '19.2', dip: 4 },
    { slab: 7, at: '21.1', back: '21.1+', gone: '22.1', dip: 4 }
  ], [
    // The same five, four bars on: the landing of 21.1, the machine's three steps and the spear leg of 25.1 play as built.
    { slab: 0, at: '21.1', back: '21.1+', gone: '21.2', dip: 4 },
    { slab: 8, at: '22.3', back: '22.3+', gone: '22.4', dip: 3 },
    { slab: 6, at: '22.4', back: '22.4+', gone: '23.1', dip: 3 },
    { slab: 7, at: '23.1', back: '23.1+', gone: '23.2', dip: 4 },
    { slab: 7, at: '25.1', back: '25.1+', gone: '26.1', dip: 4 }
  ])
  const ROOM_DUST = {
    colour: [0.96, 0.87, 0.74],
    ring: { at: { x: 1150, y: 560 }, hit: '8.1', over: '8.2', him: 510, past: '8.2+', gone: '8.4', from: 140, wide: 110, thick: 0.85, walls: 4, deep: 26 },
    seam: { wide: 80, thick: 1 },
    // 21.1, the spear leg comes down on him: dust at the spear's point (the crater's middle), which the cue sheet has thinning at 22.1. It bursts out to
    // `reach` fast and then hangs; `wide` is how high it stands.
    // THE CURE (of a curtain of pale upright streaks over him on films 8847 to 8875): it
    // stands half as high (`wide` 60, was 120), its grain is billows and not streaks, and only its half BEHIND its middle as the lens sees it is drawn,
    // so no part of it stands between the lens and him, who lies at its middle.
    puff: { at: { x: 275, y: 517 }, hit: two('21.1', '25.1'), gone: two('22.1', '26.1'), from: 24, reach: 190, wide: 60, thick: 0.9 },
    // THE THREE STAMPS: each landing of the foot gets an answer from the ground.
    // First drawn as a ring (it read as a drawn ripple), now a PUFF: on from the landing's
    // own frame, grown from `from` to `reach` pixels over `grows` frames with grains thrown out on those frames only, then creeping `creep` pixels on and
    // thinning to nothing by the next half beat. `hits`: the cue each foot lands on, the cue its puff is gone by, and where the foot lands on the page
    // (MEASURED from the machine's own aim on the join 0811367c: if a foot moves, these move). `wide`: how high its
    // low walls stand; `walls`: how far out the outermost wall stands as a share of the puff; `deep`: how far apart the walls stand as a share of that;
    // `lies`: how high over the floor the flat puff lies; `grit`: the dark of the grains; `warm`: the brown of its rim. `on`: false leaves the three out.
    stamps: {
      on: false, from: 110, reach: 300, grows: 3, creep: 40, wide: 50, thick: 1, deep: 0.22, walls: 0.62, lies: 10, grit: [0.2, 0.17, 0.15], warm: [0.3, 0.19, 0.1],
      hits: [{ at: '30.3', gone: '30.3+', x: 547, y: 571 }, { at: '30.3+', gone: '30.4', x: 534, y: 617 }, { at: '30.4', gone: '30.4+', x: 537, y: 648 }]
    },
    // ASH ADRIFT WHILE HE LIES (bars 17 to 18, nothing moves in the picture for three seconds): from `from` until `until`, the two cuts
    // of that lens, `count` flecks drift round `at` (where he lies, MEASURED from the hero cell on join 0811367c): born `reach` pixels
    // from it and `high` over the floor, rising `rise` and carried `drift` pixels a second, swaying `sway`, each living `life` seconds, `size`: how wide
    // a fleck is as a share of the picture's height, its soft rim included (its body reads 3 to 7 pixels of the draft's 540); `colour`: its grey far from the lens, `near`: its paler grey near (both darker than the pale slab he lies on, or they are lost on it)
    //
    // the lens, `deep`: over how many pixels of depth round him the one turns into the other; `lit`: the orange of the `fires` share that the fires light. `on`: false leaves it out.
    ash: { on: false, from: two('17.1', '21.1'), until: two('18.3', '22.3'), at: { x: 330, y: 522 }, count: 44, reach: [30, 210], high: [4, 90], rise: 22, drift: [34, -10], sway: 10, life: 3.4, size: [0.012, 0.026], thick: 1, colour: [0.05, 0.05, 0.05], near: [0.16, 0.155, 0.15], lit: [0.95, 0.5, 0.16], fires: 0.3, deep: 220 }
  } as const
  // THE MACHINE COMES DOWN (the machine was not seen to die; the room gives a heave and dust where it
  // lands, never over the word; in trial 2 the dust rises from the figure's foot on the strike, the dip only if the figure's belly
  // needs it, the heave behind its own switch, clear of his beam). The strike is the machine's: 53.3+, first whole frame film 12562;
  // its stand, about page (1792, 483), lies wholly on slab 3 (MEASURED with the old floor's own slabAt)
  // and does not move on the page as it falls (MEASURED on the machine's side). On `lands`, three things, each behind a switch of its own:
  // `dust`: dust bursts from the foot out to `reach` pixels, standing `wide` high, `tone` times as pale as the room's other dust (in the camera's death
  // row it stands against the dusk sky), drawn only BEHIND the figure's middle as the lens sees it, so it can lie over neither the cap nor its word,
  // and is nothing by `gone`.
  // `dip`: the slab it lands on (`slab`) sinks `deep` pixels at once, holds until `held` and is back by `back`, in step with the floor's own settling
  // behind the white of the burst. OFF: with the machine's drop of 24 the belly rests on the floor (the machine's own number).
  // `heave`: one slab is thrown up and lies again on its `down` (away from the line between lens and fighters, clear of his
  // beam's way in from the left). Slab 2, picked for the death row's eye (the camera's profile, az -84, 20 degrees up, head
  // c14f5617): it lies beyond the stand from that lens; the beam's way (slabs 7, 0, 3) and the lens's side (slab 4) are left alone. Drawn once in
  // that eye, without the falling figure; a PICK.
  // `on`: false leaves all of it out. OFF: it goes on only together with the boss helper's falling figure.
  // ONE PLACE OF THE CLOCK SETS ALL OF IT (the strike may move to 53.4 in a trial 3, a body that comes down about 180
  // units fast, seen from a low eye with the sky behind): `lands`. Everything else is counted in BEATS from it: the dust is at its full `reach` after
  // `grows` beats and is nothing after `lasts`, or by `gone` (the cut that ends the death's view) if that comes sooner; the dip holds `held` beats and is back after `back`; the heaved slab starts to fall after `hangs` beats
  // and lies again after `lies`. The dust's first frame is the clock's own at(`lands`), the nearest whole frame (53.3+: film 12562; 53.4: film 12576). The dust is thrown out low along the ground (`wide`: how high it stands) and far, a PICK made without a drawn frame
  // (tested, not drawn, until the machine's numbers are in); it was 70 to 260 pixels out and 120 high for trial 2.
  // TRIAL 3's DUST (trial 2 showed no dust at the strike): `round`: the
  // ring stands on ALL sides of the foot, its near half `near` times as high as its far half, so it lies low before the foot; it starts `from` pixels out, about
  // the hull's own half width in the death's view, is `first` of its way to `reach` after `quick` frames (the strike's own frame counts as the first of them) and
  // runs on from there; `deep`: how far apart its walls stand; `tone` 1.4 times as pale as the room's other dust, read against the floor by its own shade (darker at
  // its foot) and its pale top, the room not dimmed. `round` false: the far half alone, as trial 2 had it. MEASURED on scratch frames of the
  // boss helper's trial 3 (470a6a2d, TALL on) under the camera's 27f0b0a1, draft 960 by 540, pixels that differ by more than 3 levels with the dust on and off:
  // 3.2 percent of the frame on film 12576, 6.3 on 12580, 9.6 on 12588 (box x 234 to 718 on 12576). By eye, not measured: a pale ring behind and beside the hull.
  const ROOM_HULL = {
    on: false, lands: two('53.4', '51.4'), at: { x: 1792, y: 483 },
    // A mend (it was faint on the strike's frame, on the far side only, with even strokes at the ring's two ends): `ahead`: the dust is
    // already that many frames into its burst on the strike's frame; `low`: its height there, as a share of its full height; `near` 1: the near half stands as
    // high as the far half; `edge` and `rag`: the walls seen edge-on are left out and the ring is broken into uneven wisps (the ring's stuff above).
    dust: { on: true, round: true, near: 1, edge: 0.25, rag: 1, quick: 4, ahead: 2, low: 0.7, first: 0.6, grows: 1.5, lasts: 2.5, gone: two('54.2', '52.2'), from: 150, reach: 400, wide: 100, deep: 30, thick: 3, tone: 1.4, side: 1 },
    dip: { on: false, slab: 3, deep: 18, held: 1.5, back: 2.5 },
    heave: { on: true, slab: 2, hangs: 0.5, lies: 1, throw: 8, pose: { lift: 14, tiltY: 0.03, tiltX: 0.03 } },
    // THE THROWN ROCKS (in trial 3 no slabs left its foot): `count` of the power-up's
    // rocks, the same grey bodies, are thrown from the dust ring's rim (`dust.from` pixels out) on the strike's frame, each up to `late` frames after it, to
    // the hull's two sides and behind it: the half angle `open` round the way to `clear` (where he stands, with the lens on that side) is left free, so none
    // flies between the lens and the cap's word or the eye. Each flies `flies` beats (a least and a most), rises `high` pixels, comes down `out` pixels
    // further out and breaks up there over `breaks` frames as the power-up's do; one whose way ends off the page falls on past the floor's edge. All are
    // nothing by `gone`. They leave no hole: the floor at rest is not changed. `size`: their half sizes. The floor's nine slabs are not thrown.
    // A mend (they came three frames late, all small, all on the far side): `lead`: each is already that many frames on
    // its way on the strike's frame and stands whole there, so the first are seen on the strike's frame itself, low at the foot; `start`: how far from the
    // foot they begin, clear of the first dust; `large`: that many of them, spread round, are of these larger sizes; `open` is narrower, so some fly to the
    // near side, still clear of the cap's word and the eye in the boss helper's death view (RECKONED from one drawn still, not measured).
    rocks: { on: false, count: 18, lead: 2, late: 2, clear: { x: 515, y: 650 }, open: 1.1, start: 300, flies: [0.45, 0.65], high: [80, 200], out: [100, 300], size: [12, 40], large: { count: 3, size: [44, 56] }, breaks: 8, gone: two('54.1', '52.1') }
  } as const
  const BEAT = GRID.beatSeconds * GRID.fps

  // `falls` and `down`: a place of the clock, or (the hull's two alone) a count of beats after `at`.
  // A SLAB DRIVEN DOWN AND HELD TILTED (the cut of 53 bars only; no slab is split). Something strikes the
  // floor at a place: the slab under it sinks and tips toward the place, whole, stays so through the held picture and comes back. `deep`: how far the
  // place itself goes down, page pixels. `turn`: the share of that depth the tilt gives (1: the slab only turns about its middle, so its far edge kicks up,
  // the seesaw of 17.1; 0: it only sinks). `throw`: frames from the strike to the full dip (left out: 2, a blow; the bow of 48.3 takes a whole beat).
  // `holds`, `back`: the places it starts back from and is flat again by. `blow`: rocks and round dust at the place on the strike (ROOM_BLOW's numbers,
  // changed where the row says; a row of `deep` 0 moves no slab and is the blow alone). `on`: false leaves the one row out. Every number is a PICK, NOT DRAWN.
  // The machine's own footfalls that raise dust: one row for each foot that comes down `after` frames after the cue, dust alone, no slab moved.
  function footfalls(name: string, at: string, after: number, feet: readonly (readonly [number, number])[], reach = 110): RoomDrive[] {
    return feet.map(([x, y], i) => ({ name: `${name}, foot ${i + 1}`, on: true, at, after, x, y, deep: 0, turn: 0, holds: at, back: at, blow: { dust: { reach }, rocks: false } }))
  }
  // What a heavy shot of bar 36 and a stamped foot of the pawing throw up. Both are kept low and short: the dust of a shot stands no higher than
  // 50 over the floor and lasts one beat, its rocks are few and small, start on the frame it lands and rise no higher than 70, and none flies
  // toward the middle of the machine (`clear`); the puff of a stamp stands no higher than 30 and is gone within half a beat.
  const ROOM_SHOT = { clear: { x: 790, y: 692 }, dust: { reach: 120, wide: 50, lasts: 1 }, rocks: { count: 5, lead: 0, start: 40, out: [30, 110], high: [15, 58], size: [8, 20], large: { count: 0, size: [28, 38] } } } as const
  const ROOM_PAW = { dust: { reach: 50, wide: 30, lasts: 0.5 }, rocks: false } as const
  const ROOM_DRIVES: readonly RoomDrive[] = two<readonly RoomDrive[]>([], [
    // The fling of bar 9: thrown from the lid, he meets the floor on his tip seven frames after 9.3 and the tip bites at (1117,745): dust and three
    // small rocks torn out, thrown away from the cap's side (`clear`). He goes over once, low, and is down flat at (1075,714) four frames on: low dust.
    // Then he slides on a curve to rest on (1000,612): low dust with him every third frame, at his own places. No slab moves and nothing lasts.
    { name: 'fling bites', on: true, at: '9.3', after: 7, x: 1117, y: 745, deep: 0, turn: 0, holds: '9.4', back: '9.4+', blow: { clear: { x: 1220, y: 590 }, dust: { reach: 120 }, rocks: { count: 3, large: { count: 0, size: [28, 38] } } } },
    { name: 'fling lands flat', on: true, at: '9.3', after: 11, x: 1075, y: 714, deep: 0, turn: 0, holds: '9.4', back: '9.4+', blow: { dust: { reach: 80 }, rocks: false } },
    ...([[14, 1041, 683], [17, 1019, 654], [20, 1007, 631], [23, 1001, 616]] as const).map(([after, x, y], i): RoomDrive => ({ name: `fling slide ${i + 1}`, on: true, at: '9.3', after, x, y, deep: 0, turn: 0, holds: '9.4', back: '9.4+', blow: { dust: { reach: 70, lasts: 1 }, rocks: false } })),
    // Knock 1, the first slam (on the middle slab), under the middle of the sole's print: the floor gives from the whole frame the sole is on him
    // (`after` -1 brings the row's start to that frame; below 0 only the dip starts early, its rocks and dust stay on the cue's own frame) and the
    // foot stands in the hole until it lifts on 10.4.
    { name: 'slam', on: true, at: '10.2+', after: -1, x: 1000, y: 612, deep: 22, turn: 0.5, holds: '10.4', back: '11.1' },
    // Knock 2, the three rockets, a beat apart: the first drives him flat where he stands on 11.2, the second takes him on 11.3 where the first left him, at (914,584.5), and knocks him
    // along (rocks and dust only, `deep` 0). The third meets him in the air on 11.4 over (788,510) and bursts there: the
    // room answers under the burst on that frame. Both places lie on the middle slab and no old wound is spent: a small
    // dip each, rocks, dust. The light that dies there is the wreck helper's; the room puts no ring and no light on the floor.
    { name: 'burst one', on: true, at: '11.2', x: 920, y: 585, deep: 7, turn: 0.5, holds: '11.4+', back: '12.1', blow: { rocks: { count: 6 } } },
    { name: 'burst two', on: true, at: '11.3', x: 914, y: 584.5, deep: 0, turn: 0, holds: '11.3+', back: '11.4', blow: { dust: { reach: 120 }, rocks: { count: 5, large: { count: 0, size: [28, 38] } } } },
    { name: 'he lands flat after the throw', on: true, at: '11.4+', after: 9, x: 749, y: 450, deep: 0, turn: 0, holds: '11.4+', back: '11.4+', blow: { dust: { reach: 80 }, rocks: false } },
    { name: 'burst three', on: true, at: '11.4', x: 788, y: 510, deep: 7, turn: 0.5, holds: '11.4+', back: '12.1', blow: { rocks: { count: 6 } } },
    // Knock 3, the pin (the same mend): he is held against pillar 1 on the beam's head from 13.1+ and each kick steps it up: dust jumps at the pillar's
    // foot when he slaps onto it on the bar's second kick, 13.1+, again on 13.4, rocks on 14.1, and the dust doubles on 14.2+. The place is the near side of the foot, toward the bore. No slab moves.
    { name: 'pin one', on: true, at: '13.1+', x: 617, y: 366, deep: 0, turn: 0, holds: '13.2', back: '13.2+', blow: { dust: { reach: 110 }, rocks: false } },
    { name: 'pin two', on: true, at: '13.4', x: 617, y: 366, deep: 0, turn: 0, holds: '13.4+', back: '14.1', blow: { dust: { reach: 110 }, rocks: false } },
    { name: 'pin three', on: true, at: '14.1', x: 617, y: 366, deep: 0, turn: 0, holds: '14.1+', back: '14.2', blow: { dust: { reach: 110 }, rocks: { count: 5, large: { count: 0, size: [28, 38] } } } },
    { name: 'pin four', on: true, at: '14.2+', x: 617, y: 366, deep: 0, turn: 0, holds: '14.3', back: '14.3+', blow: { dust: { reach: 220 }, rocks: { count: 5, large: { count: 0, size: [28, 38] } } } },
    // The machine stands across the middle slab's top seam, facing down the page, and its forefeet come down on the slab at (1128,488) and (714,491)
    // (the machine's own measure) on 16.3. The slab is driven at the point straight up the page from its middle, at the forefeet's height, so it hinges
    // on the level line through its middle: both prints lie on the half that dips, the far end lifts under his shoes near (1270,690) and dust runs off
    // the lifted edge. It is held until the slam of 17.1 takes the slab over.
    { name: 'tips', on: true, at: '16.3', x: SLAB_MIDDLES[0]!.x, y: 480, deep: 8, turn: 1, throw: 6, holds: '17.1', back: '17.1+', blow: { dust: { reach: 110 }, rocks: false } },
    { name: 'far end lifts', on: true, at: '16.3', x: 1290, y: 700, deep: 0, turn: 0, holds: '16.3+', back: '16.4', blow: { dust: { reach: 130 }, rocks: false } },
    // Knock 4, the seesaw: the foot on the ring drives its end of the middle slab down; the far edge, toward (1319,710), kicks up 1.6 times as far.
    { name: 'seesaw', on: true, at: '17.1', x: 773, y: 460, deep: 20, turn: 1, holds: '17.3', back: '17.4', blow: { dust: { reach: 130 }, rocks: { count: 6 } } },
    // BARS 29 TO 34. The machine is knocked back with its feet planted: low dust round it on the recoil of 29.1 and along the skid of 30.2+ (the rides
    // below); where the skid ends on 30.3 its hind feet bite and their end of the middle slab is driven down and held until it walks off. `deep` is small
    // there because the whole machine stands on that slab: the place is the middle of the two hind prints (the machine's own measure) and `turn` is set
    // so the slab hinges near the forefeet, which keep the floor. Dust and a few rocks rise at each hind print. He is thrown against pillar 0 on 32.1: dust and rocks at its foot. The slam of 32.4+ stamps him
    // flat under the landed sole, his middle at (442,548): his slab is driven down and held tilted under the pin, and settles in dust when he heaves the foot off on 33.2+. He blasts the
    // standing leg on 33.4: the hull is driven a foothold back on three feet (the ride below) and its thigh plate comes down at (680,1010) eighteen
    // frames on, a small puff. The raised foot comes down a foothold back on 33.4+ and stamps the same slab down, held to the bar line.
    { name: 'skid ends', on: true, at: '30.3', x: 1048.5, y: 568, deep: 12, turn: 0.18, holds: '31.3', back: '32.1', blow: false },
    { name: 'left hind foot bites', on: true, at: '30.3', x: 1021, y: 767, deep: 0, turn: 0, holds: '30.3+', back: '30.4', blow: { dust: { reach: 140 }, rocks: { count: 3 } } },
    { name: 'right hind foot bites', on: true, at: '30.3', x: 1076, y: 369, deep: 0, turn: 0, holds: '30.3+', back: '30.4', blow: { dust: { reach: 140 }, rocks: { count: 3 } } },
    // BARS 29 and 30, the machine's footfalls at its two bucks, under the second and third fists and on to the kick (the machine's own prints and
    // frames): each time the feet named come down together, dust at each (less at the lighter paw after the bucks). Frames are counted from 29.2,
    // 29.3, 29.4, 29.4+, 30.1 and 30.1+.
    ...footfalls('first buck', '29.2', 10, [[581, 669], [956, 328]]),
    ...footfalls('second buck', '29.2', 22, [[527, 387], [901, 728]]),
    ...footfalls('paw after the bucks', '29.3', 7, [[581, 669], [956, 328]], 70),
    ...footfalls('second fist', '29.4', 2, [[581, 719], [956, 378]]),
    ...footfalls('second fist, second step', '29.4', 7, [[527, 427], [901, 768]]),
    ...footfalls('stagger, first step', '29.4+', 2, [[581, 759], [956, 417]]),
    ...footfalls('stagger, second step', '29.4+', 5, [[527, 467], [901, 808]]),
    ...footfalls('stagger, third step', '29.4+', 11, [[527, 419], [901, 760]]),
    ...footfalls('stagger, fourth step', '29.4+', 14, [[581, 710], [956, 369]]),
    ...footfalls('it sets itself, first step', '30.1', 14, [[532, 711], [907, 369]]),
    ...footfalls('it sets itself, second step', '30.1+', 0, [[533, 426]]),
    ...footfalls('it sets itself, third step', '30.1+', 21, [[582, 711], [957, 369]]),
    // Kicked back, it staggers on from its skid in four steps (frames counted from 30.3 and 30.3+).
    ...footfalls('after the kick, first step', '30.3', 6, [[695, 426], [1069, 767]]),
    ...footfalls('after the kick, second step', '30.3', 10, [[742, 711], [1117, 369]]),
    ...footfalls('after the kick, third step', '30.3+', 6, [[694, 711], [1068, 369]]),
    ...footfalls('after the kick, fourth step', '30.3+', 10, [[645, 426], [1020, 767]]),
    // His jump back off the third fist: he touches the floor at (427.7,572.9) nine frames after 29.4+ and slides on (a ride below). Low dust, no rock.
    { name: 'he touches down', on: true, at: '29.4+', after: 9, x: 427.7, y: 572.9, deep: 0, turn: 0, holds: '30.1', back: '30.1+', blow: { dust: { reach: 90 }, rocks: false } },
    // BAR 30, his own falls. He leaves the floor from (232.7,567) on the frame after 30.2; kicked back, he comes down in a skid at (458,567) on 30.3
    // (his slide is a ride below). Dust at each, no rock: the floor is not broken by him.
    { name: 'he takes off', on: true, at: '30.2', after: 1, x: 232.7, y: 567, deep: 0, turn: 0, holds: '30.2+', back: '30.3', blow: { dust: { reach: 50 }, rocks: false } },
    { name: 'he lands in a skid', on: true, at: '30.3', x: 458, y: 567, deep: 0, turn: 0, holds: '30.3+', back: '30.4', blow: { dust: { reach: 90 }, rocks: false } },
    // BAR 31, the other eleven rockets: each opens its own hole (the wreck's) and the room gives a low puff there on its landing frame, counted in frames
    // from 31.1 (the machine's own table of the volley).
    ...([[0, 1465, 563], [10, 1782, 740], [20, 82, 987], [25, 77, 203], [30, 1831, 82], [35, 1838, 237], [40, 1318, 197], [45, 1269, 716], [50, 1121, 474], [55, 593, 228], [5, 558, 477]] as const)
      .map(([after, x, y], i): RoomDrive => ({ name: `rocket puff ${i + 1}`, on: true, at: '31.1', after, x, y, deep: 0, turn: 0, holds: '31.1', back: '31.1', blow: { dust: { reach: 70 }, rocks: false } })),
    // The machine walks in to its slam stand while the rockets fall and after: two feet come down together each time (the machine's own prints,
    // frames counted from 31.1), dust at each. Its last two strides end on the beats 32.2 and 32.3: on each of them the slab under the forefoot
    // that comes down on the beat gives a little, level, on that frame, with three small rocks at that foot thrown out from under the hull, and is
    // back within the half beat.
    ...([[0, 652, 759, 1027, 417], [8, 653, 466, 1028, 808], [16, 653, 798, 1028, 457], [23, 654, 507, 1029, 849], [31, 654, 839, 1029, 498], [42, 607, 547, 981, 889], [49, 613, 831, 987, 489],
      [67, 565, 545, 940, 887], [85, 572, 831, 947, 489], [103, 525, 545, 900, 887], [122, 533, 831, 907, 489], [142, 490, 547, 865, 889], [143, 492, 831, 867, 489], [171, 501, 879, 875, 538]] as const)
      .flatMap(([after, ax, ay, bx, by], i) => footfalls(`walk in, step ${i + 1}`, '31.1', after, [[ax, ay], [bx, by]], 90)),
    ...footfalls('walk in, the two feet before 32.3', '31.1', 170, [[445, 541], [820, 882]], 90),
    { name: 'the floor gives on 32.2', on: true, at: '31.1', after: 143, x: 492, y: 831, deep: 5, turn: 0, throw: 0.2, holds: '32.2', back: '32.2+', blow: { clear: { x: 304, y: 972 }, dust: false, rocks: { count: 3, large: { count: 0, size: [28, 38] } } } },
    { name: 'the floor gives on 32.3', on: true, at: '31.1', after: 171, x: 501, y: 879, deep: 5, turn: 0, throw: 0.2, holds: '32.3', back: '32.3+', blow: { clear: { x: 342, y: 1054 }, dust: false, rocks: { count: 3, large: { count: 0, size: [28, 38] } } } },
    // BAR 31, the rockets that chase him. Two of them move him and break the floor: the knock beside him on 31.1+ and the throw at his heels on 31.3.
    // Under each the slab is driven down and tilted, with dust and small rocks, and comes back within the bar (the holes are the wreck's).
    { name: 'the knock', on: true, at: '31.1+', x: 408, y: 674, deep: 8, turn: 0.5, holds: '31.3', back: '31.4', blow: { dust: { reach: 150 }, rocks: { count: 4, large: { count: 0, size: [28, 38] } } } },
    { name: 'the throw', on: true, at: '31.3', x: 521, y: 211, deep: 8, turn: 0.5, holds: '31.4+', back: '32.1', blow: { dust: { reach: 150 }, rocks: { count: 4, large: { count: 0, size: [28, 38] } } } },
    // The thirteenth rocket bursts on him where he stands on the fallen top of pillar 1 on 31.4+: the slab at the top's foot is driven down and held
    // tilted until the lens leaves the high view, with dust and small rocks from the floor under the blast.
    { name: 'under the thirteenth', on: true, at: '31.4+', x: 483, y: 308, deep: 8, turn: 0.5, holds: '32.4', back: '32.4+', blow: { dust: { reach: 150 }, rocks: { count: 5, large: { count: 0, size: [28, 38] } } } },
    // He meets pillar 0 on 32.1 coming from (483,308): the pieces are thrown out of its far side (`clear` is the side he comes from, left
    // free), with dust on that frame. The pillar's top comes down beside him about twenty-five frames on, its middle at (101,325): the slab is shaken, with dust
    // (the top, its place and its frame are the wreck's).
    { name: 'through pillar 0', on: true, at: '32.1', x: 185, y: 372, deep: 0, turn: 0, holds: '32.1+', back: '32.2', blow: { clear: { x: 483, y: 308 }, dust: { reach: 200 }, rocks: { count: 9, open: 1.9, large: { count: 0, size: [28, 38] } } } },
    { name: 'top of pillar 0 lands', on: true, at: '32.1', after: 25, x: 101, y: 325, deep: 4, turn: 0.5, holds: '32.2', back: '32.2+', blow: { dust: { reach: 160 }, rocks: { count: 3, large: { count: 0, size: [28, 38] } } } },
    // His own falls and take-offs in bars 31 and 32 (his keys' places, frames counted from 31.1 and from 32.1): a small puff where he comes down on the
    // floor after the knock; where he first meets the floor at the foot of pillar 0, and low dust with him as he slides down its face and rolls round its
    // down-page side to his rest, each on a frame a part of him is on the floor; a small puff where he
    // leaves the floor for his dart. His run past the fallen top is on the floor and raises none. No slab moves, no rock.
    ...([['31.1', 22, 312, 522, 60], ['32.1', 6, 223, 424, 80], ['32.4', 1, 112, 470, 50]] as const)
      .map(([at, after, x, y, reach], i): RoomDrive => ({ name: `his fall or take-off ${i + 1}`, on: true, at, after, x, y, deep: 0, turn: 0, holds: at, back: at, blow: { dust: { reach }, rocks: false } })),
    ...([[9, 198, 430], [12, 175, 433], [14, 161, 434], [20, 126, 436], [24, 110, 437], [28, 98, 437]] as const)
      .map(([after, x, y], i): RoomDrive => ({ name: `his tumble ${i + 1}`, on: true, at: '32.1', after, x, y, deep: 0, turn: 0, holds: '32.1', back: '32.1', blow: { dust: { reach: 60, lasts: 1 }, rocks: false } })),
    // The slam of 32.4+ drives him down under the sole: his slab is down on the contact's own frame, as deep as under the first slam, and stays down.
    // The dust starts as a ring at the edge of the sole's print (its middle at (446,544), 54 by 50) and runs out from there.
    // He lies flat under the sole with his middle at (442,548): the slab is that deep under his middle. The dust of the heave rises from there on the
    // frame the sole lifts and he sits up, one frame after 33.2+.
    { name: 'stamped flat', on: true, at: '32.4+', after: -1, x: 442, y: 548, deep: 22, turn: 0.5, holds: '33.2+', back: '33.3', blow: { dust: false } },
    { name: 'dust round the sole', on: true, at: '32.4+', x: 446, y: 544, deep: 0, turn: 0, holds: '32.4+', back: '32.4+', blow: { dust: { from: 40, ahead: 0, reach: 150 }, rocks: false } },
    { name: 'heaved off', on: true, at: '33.2+', after: 1, x: 442, y: 548, deep: 0, turn: 0, holds: '33.3', back: '33.3+', blow: { dust: { reach: 150 }, rocks: false } },
    { name: 'plate lands', on: true, at: '33.4', after: 18, x: 680, y: 1010, deep: 0, turn: 0, holds: '34.1', back: '34.2', blow: { dust: { reach: 60 }, rocks: false } },
    { name: 'stamp', on: true, at: '33.4+', x: 484, y: 561, deep: 14, turn: 0.5, holds: '34.1', back: '34.2' },
    // He runs round and leaves the floor at (680,924) on 34.2: a small puff.
    { name: 'he leaves the floor', on: true, at: '34.2', x: 680, y: 924, deep: 0, turn: 0, holds: '34.2+', back: '34.3', blow: { dust: { reach: 50 }, rocks: false } },
    // BARS 36 AND 37, up to the blow of 37.3. No slab moves in these rows: the machine stands, backs and paws on this floor.
    // It backs and fires six heavy shots. Each lands on a frame and a place of its own, so many frames after 36.3: dust and a few small rocks
    // there, from that frame. The second of them, at (1283,771), is the row that used to stand on 40.4+ with a dip of its slab; it stands here, with no dip.
    { name: 'heavy shot one', on: true, at: '36.3', x: 1316, y: 369, deep: 0, turn: 0, holds: '36.3', back: '36.3', blow: ROOM_SHOT },
    { name: 'crater', on: true, at: '36.3', after: 12, x: 1283, y: 771, deep: 0, turn: 0, holds: '36.3', back: '36.3', blow: ROOM_SHOT },
    { name: 'heavy shot three', on: true, at: '36.3', after: 24, x: 457, y: 701, deep: 0, turn: 0, holds: '36.3', back: '36.3', blow: ROOM_SHOT },
    { name: 'heavy shot four', on: true, at: '36.3', after: 36, x: 1115, y: 895, deep: 0, turn: 0, holds: '36.3', back: '36.3', blow: ROOM_SHOT },
    { name: 'heavy shot five', on: true, at: '36.3', after: 48, x: 1004, y: 258, deep: 0, turn: 0, holds: '36.3', back: '36.3', blow: ROOM_SHOT },
    { name: 'heavy shot six', on: true, at: '36.3', after: 61, x: 676, y: 269, deep: 0, turn: 0, holds: '36.3', back: '36.3', blow: ROOM_SHOT },
    // From 36.4+ it paws: its left forefoot and its right hind foot are stamped down together on five half-beats, each on its place of that
    // stamp: a small puff under each foot on the frame it comes down.
    { name: 'first stamp, left fore', on: true, at: '36.4+', x: 661, y: 879, deep: 0, turn: 0, holds: '36.4+', back: '36.4+', blow: ROOM_PAW },
    { name: 'first stamp, right hind', on: true, at: '36.4+', x: 1036, y: 538, deep: 0, turn: 0, holds: '36.4+', back: '36.4+', blow: ROOM_PAW },
    { name: 'second stamp, left fore', on: true, at: '37.1', x: 661, y: 829, deep: 0, turn: 0, holds: '37.1', back: '37.1', blow: ROOM_PAW },
    { name: 'second stamp, right hind', on: true, at: '37.1', x: 1036, y: 487, deep: 0, turn: 0, holds: '37.1', back: '37.1', blow: ROOM_PAW },
    { name: 'third stamp, left fore', on: true, at: '37.1+', x: 661, y: 879, deep: 0, turn: 0, holds: '37.1+', back: '37.1+', blow: ROOM_PAW },
    { name: 'third stamp, right hind', on: true, at: '37.1+', x: 1036, y: 538, deep: 0, turn: 0, holds: '37.1+', back: '37.1+', blow: ROOM_PAW },
    { name: 'fourth stamp, left fore', on: true, at: '37.2', x: 661, y: 829, deep: 0, turn: 0, holds: '37.2', back: '37.2', blow: ROOM_PAW },
    { name: 'fourth stamp, right hind', on: true, at: '37.2', x: 1036, y: 487, deep: 0, turn: 0, holds: '37.2', back: '37.2', blow: ROOM_PAW },
    { name: 'fifth stamp, left fore', on: true, at: '37.2+', x: 661, y: 879, deep: 0, turn: 0, holds: '37.2+', back: '37.2+', blow: ROOM_PAW },
    { name: 'fifth stamp, right hind', on: true, at: '37.2+', x: 1036, y: 538, deep: 0, turn: 0, holds: '37.2+', back: '37.2+', blow: ROOM_PAW },
    // BAR 37. Struck on 37.3 the machine is driven back on its feet from (800,691) to (1200,722) (the ride below) and its back end goes through pillar 6 on 37.4: dust
    // and small rocks at the pillar's foot. The pillar sets it one foothold forward, to (1160,722); on 37.4+ each hind foot stands on its own slab,
    // and each is driven down and held tilted until 38.1. The hind prints are the machine's own spread, measured on its form standing level, about
    // that stand; its keyed feet set the places and the frames true.
    { name: 'through pillar 6', on: true, at: '37.4', x: 1397, y: 722, deep: 0, turn: 0, holds: '37.4+', back: '38.1', blow: { dust: { reach: 200 }, rocks: { count: 6, large: { count: 0, size: [28, 38] } } } },
    { name: 'leans back, left hind', on: true, at: '37.4+', x: 1348, y: 926, deep: 12, turn: 0.5, holds: '38.1', back: '38.1+', blow: { dust: { reach: 140 }, rocks: { count: 3 } } },
    { name: 'leans back, right hind', on: true, at: '37.4+', x: 1348, y: 531, deep: 12, turn: 0.5, holds: '38.1', back: '38.1+', blow: { dust: { reach: 140 }, rocks: { count: 3 } } },
    // BAR 38. He dives over the machine and comes down on his feet at (1470,640) on the frame after 38.2: dust there, no rock. His hop on the spot lands
    // on 38.4: a small puff.
    { name: 'he lands from the dive', on: true, at: '38.2', after: 1, x: 1470, y: 640, deep: 0, turn: 0, holds: '38.3', back: '38.3+', blow: { dust: { reach: 100 }, rocks: false } },
    { name: 'his hop lands', on: true, at: '38.4', x: 1470, y: 640, deep: 0, turn: 0, holds: '38.4+', back: '39.1', blow: { dust: { reach: 50 }, rocks: false } },
    // He comes down on 42.1 beside where he rose and slides to it: flat floor there (MEASURED on the wreck's side),
    // so no slab moves and no rock is thrown: dust jumps in a ring round his first touch, runs under his slide (the ride below) and nothing lasts.
    { name: 'lands', on: true, at: '42.1', x: 350, y: 517, deep: 0, turn: 0, holds: '42.2', back: '42.3', blow: { rocks: false } },
    // The middle slab bows under the machine from 48.3, is 20 down and tilted on 48.4 and gives on 48.4+: flat again by 49.1,
    // which is already its lay on the walk. No blow: what flies there is the wreck helper's.
    { name: 'bow', on: true, at: '48.3', x: 829, y: 544, deep: 20, turn: 0.4, throw: 28, holds: '48.4+', back: '49.1', blow: false }
  ])
  // THE PIN'S LADDER (the cut of 53 bars only): he is held against pillar 1 by the beam from 13.1+ and the pillar
  // answers on every kick until it gives on 14.4. Dust at its foot is in the rows above; here is what the pillar itself does. `dust`: dust drops off its
  // top on 13.2+. `chips`: small rocks fly off its top on 13.4, with dust. `lean`: on 14.1 the whole pillar turns `degrees` about its foot within `throw`
  // frames, its top toward `toward` (where its top will lie, the wreck helper's measure), and stays so until it falls; 0 leaves it upright. `on`: false
  // leaves the ladder out. Every number is a PICK, NOT DRAWN.
  const ROOM_PIN = {
    on: two(false, true), id: 'pillar.1',
    dust: { at: '13.2+', top: ARENA.pillar.high, drops: 150, from: 20, reach: 80, wide: 45, lasts: 1.5 },
    chips: { at: '13.4', top: ARENA.pillar.high - 10, count: 8, start: 30, out: [15, 120] as const, high: [5, 30] as const, size: [5, 13] as const, flies: [0.5, 0.8] as const },
    lean: { at: '14.1', throw: 3, degrees: 1.5 as number, toward: { x: 483, y: 308 } }
  } as const
  // How far a pillar leans on frame `n`, for the room's state: nothing but the pin's pillar, from its kick.
  function roomLeanAt(n: number): RoomState['lean'] {
    const P = ROOM_PIN, L = P.lean
    if (!P.on || L.degrees === 0 || n < exact(L.at)) return undefined
    const foot = PILLARS.find((p) => p.id === P.id)!
    const dx = L.toward.x - foot.x, dy = -(L.toward.y - foot.y), far = Math.hypot(dx, dy) || 1
    const a = (L.degrees * Math.PI / 180) * clamp((n - exact(L.at) + 1) / L.throw)
    return { [P.id]: [-a * dy / far, a * dx / far] }
  }
  // ROCKS AND DUST ALONG A RUN (the cut of 53 bars only): something is driven over the floor from `a` to `b` between two places of the music, and every
  // `every` frames the floor under it spits a small blow. `on`: false leaves the row out. The beam of bar 13, laid on the bar's two kicks: its
  // head leaves the mouth on 13.1 and crosses the floor to him at the mark by 13.1e; from there it carries him to pillar 1, where he stops on 13.1+. The
  // floor answers under both, with no pit. The line and the mark are the machine helper's measure; the first run starts a little before the mouth.
  const ROOM_RIDES: readonly RoomRide[] = two<readonly RoomRide[]>([], [
    { name: 'beam run', on: true, from: '13.1', to: '13.1e', a: { x: 786, y: 423 }, b: { x: 715, y: 399 }, every: 2, blow: { dust: { reach: 90, wide: 40, lasts: 1 }, rocks: { count: 3, large: { count: 0, size: [28, 38] }, out: [20, 90], high: [20, 70] } } },
    { name: 'his flight', on: true, from: '13.1e', to: '13.1+', a: { x: 690, y: 391 }, b: { x: 642, y: 375 }, every: 3, blow: { dust: { reach: 90, wide: 40, lasts: 1 }, rocks: { count: 3, large: { count: 0, size: [28, 38] }, out: [20, 90], high: [20, 70] } } },
    // The second rocket knocks him along the floor from the frame after 11.3, twelve frames, to (788,510): low dust with him, no rock.
    { name: 'knocked along', on: true, from: '11.3', to: '11.3+', after: 1, frames: 12, a: { x: 914, y: 584.5 }, b: { x: 788, y: 510 }, every: 3, blow: { dust: { reach: 70, lasts: 1 }, rocks: false } },
    // The recoil of 29.1: the planted feet scrape back 40 from the frame after the contact, for ten frames; the dust runs with the middle of the four
    // prints (the machine's own measure) and nothing new rises on 29.1+. `after` and `frames` count frames from the ride's first cue.
    { name: 'recoil', on: true, from: '29.1', to: '29.1+', after: 1, frames: 10, a: { x: 701, y: 530 }, b: { x: 741, y: 530 }, every: 3, blow: { dust: { reach: 240, lasts: 1 }, rocks: false } },
    // The skid of 30.2+: the hull, level again and a side step down the page, is driven 120 back along the page's width to (860,567), dust round it all the way, no rock.
    { name: 'skid', on: true, from: '30.2+', to: '30.3', a: { x: 740, y: 567 }, b: { x: 860, y: 567 }, every: 3, blow: { dust: { reach: 240, lasts: 1 }, rocks: false } },
    // He slides on from his touch-down nine frames after 29.4+, five frames, to (393.7,572.9): low dust with him.
    { name: 'his slide on', on: true, from: '29.4+', to: '30.1', after: 9, frames: 5, a: { x: 427.7, y: 572.9 }, b: { x: 393.7, y: 572.9 }, every: 2, blow: { dust: { reach: 60, lasts: 1 }, rocks: false } },
    // He turns in a skid at the end of his run back, three frames from the frame after 30.1+ to (222.7,567), and slides back from his landing of 30.3 for five: low dust with him.
    { name: 'his skid turn', on: true, from: '30.1+', to: '30.2', after: 1, frames: 3, a: { x: 241, y: 568 }, b: { x: 222.7, y: 567 }, every: 2, blow: { dust: { reach: 60, lasts: 1 }, rocks: false } },
    { name: 'his slide back', on: true, from: '30.3', to: '30.3+', frames: 5, a: { x: 458, y: 567 }, b: { x: 409.5, y: 567 }, every: 2, blow: { dust: { reach: 60, lasts: 1 }, rocks: false } },
    // The blast of 33.4 drives the hull one foothold back on three feet, twelve frames from the frame after: dust round it, no rock.
    { name: 'blasted back', on: true, from: '33.4', to: '33.4+', after: 1, frames: 12, a: { x: 660, y: 704 }, b: { x: 700, y: 704 }, every: 3, blow: { dust: { reach: 240, lasts: 1 }, rocks: false } },
    // He is thrown clear on 33.4+ and skids three frames, from (402,623) to (395,636): low dust with him.
    { name: 'his skid clear', on: true, from: '33.4+', to: '34.1', frames: 3, a: { x: 402, y: 623 }, b: { x: 395, y: 636 }, every: 2, blow: { dust: { reach: 60, lasts: 1 }, rocks: false } },
    // The burst of 36.1 slams the hull down on its legs, and on the frames after it three planted feet are driven over the floor: the right
    // forefoot and the left hind foot for four frames, the right hind foot for two before it is lifted. Low dust under each, from where the
    // foot is on the first of those frames to where it is on the last; no rock.
    { name: 'the burst drives its right forefoot', on: true, from: '36.1', to: '36.1+', after: 1, frames: 3, a: { x: 484, y: 558 }, b: { x: 486, y: 542 }, every: 1.5, blow: { dust: { reach: 60, wide: 30, lasts: 0.75 }, rocks: false } },
    { name: 'the burst drives its left hind foot', on: true, from: '36.1', to: '36.1+', after: 1, frames: 3, a: { x: 890, y: 894 }, b: { x: 861, y: 884 }, every: 1.5, blow: { dust: { reach: 60, wide: 30, lasts: 0.75 }, rocks: false } },
    { name: 'the burst drives its right hind foot', on: true, from: '36.1', to: '36.1+', after: 1, frames: 1, a: { x: 887, y: 515 }, b: { x: 899, y: 523 }, every: 1, blow: { dust: { reach: 60, wide: 30, lasts: 0.75 }, rocks: false } },
    // The straight left of 37.3 drives it back ten footholds along y 722 in footfalls, from the frame after: dust at each, no rock.
    { name: 'driven back', on: true, from: '37.3', to: '37.4+', after: 1, frames: 34, a: { x: 800, y: 691 }, b: { x: 1200, y: 722 }, every: 3.4, blow: { dust: { reach: 240, lasts: 1 }, rocks: false } },
    // His slide of 42.1: from his first touch to the cleared ring where he rose.
    { name: 'his slide', on: true, from: '42.1', to: '42.1+', a: { x: 350, y: 517 }, b: { x: 275, y: 517 }, every: 3, blow: { dust: { reach: 70, lasts: 1 }, rocks: false } }
  ])
  // The pose a driven slab holds: the place goes down `deep`, `turn` of it by tilting toward the place (never steeper than 0.1), the rest by sinking.
  function roomDriven(x: number, y: number, deep: number, turn: number): { slab: number; pose: RoomSlab } {
    const slab = slabAt(x, y), m = SLAB_MIDDLES[slab]!, dx = x - m.x, dy = y - m.y, r2 = dx * dx + dy * dy
    const tilted = Math.min(deep * turn, 0.1 * Math.sqrt(r2)), k = r2 > 1 ? tilted / r2 : 0
    return { slab, pose: { lift: -(deep - tilted), tiltX: k * dy, tiltY: k * dx } }
  }

  // The slab he stands on when both fire on 46.1 (his crater, where he fights from in bars 42 to 49): left out of the jump under the
  // cut of 53 bars.
  const HIS_STAND = { x: 275, y: 517 } as const

  const ROOM_HEAVES: readonly { slab: number; at: string; after?: number; falls: string | number; down: string | number; throw: number; pose: RoomSlab }[] = [
    ...(ROOM_HULL.on && ROOM_HULL.dip.on ? [
      { slab: ROOM_HULL.dip.slab, at: ROOM_HULL.lands, falls: ROOM_HULL.dip.held, down: ROOM_HULL.dip.back, throw: 1, pose: { lift: -ROOM_HULL.dip.deep } }
    ] : []),
    ...(ROOM_HULL.on && ROOM_HULL.heave.on ? [
      { slab: ROOM_HULL.heave.slab, at: ROOM_HULL.lands, falls: ROOM_HULL.heave.hangs, down: ROOM_HULL.heave.lies, throw: ROOM_HULL.heave.throw, pose: ROOM_HULL.heave.pose }
    ] : []),
    { slab: 1, at: two('23.3+', '27.3+'), falls: two('24.4+', '28.4+'), down: two('25.1', '29.1'), throw: 16, pose: { lift: 14, tiltY: 0.06, tiltX: -0.03 } },
    { slab: 5, at: two('23.3+', '27.3+'), falls: two('24.4+', '28.4+'), down: two('25.1', '29.1'), throw: 16, pose: { lift: 14, tiltY: 0.06, tiltX: 0.03 } },
    // 15.1+ and 15.2 (a slab heaves, a second slab heaves): he is in the air over slab 3 and the machine's four feet are on slab 0 (MEASURED
    // from the hero cell and the machine's places), so the two slabs beside his are the ones that heave.
    // (The cut of 53 bars has neither: its knock 4 is the seesaw of 17.1, a row of ROOM_DRIVES.)
    ...two<{ slab: number; at: string; falls: string; down: string; throw: number; pose: RoomSlab }[]>([
      { slab: 2, at: '15.1+', falls: '15.2+', down: '15.3', throw: 10, pose: { lift: 16, tiltY: 0.05, tiltX: -0.04 } },
      { slab: 4, at: '15.2', falls: '15.2+', down: '15.3', throw: 10, pose: { lift: 16, tiltY: 0.05, tiltX: 0.04 } }
    ], []),
    // 36.1 (a ring lifts the slabs) and 46.1 (slabs jump, 46.1+ they land): he is in the air over slab 0 and the machine stands on slab 0 at both; the eight
    // slabs round the middle lift their inner edges and are down again before anyone can stand on them.
    ...[1, 2, 3, 4, 5, 6, 7, 8].flatMap((slab) => {
      const m = SLAB_MIDDLES[slab]!, dx = m.x - PAGE.w / 2, dy = m.y - PAGE.h / 2, far = Math.hypot(dx, dy) || 1
      const pose = { tiltY: 0.035 * (dx / far), tiltX: 0.035 * (dy / far) }
      // (The cut of 53 bars keeps the jump of 46.1 only, and leaves the slab he stands on out of it.)
      return two([
        { slab, at: '36.1', falls: '36.1+', down: '36.2', throw: 8, pose: { lift: 12, ...pose } },
        { slab, at: '46.1', falls: '46.1', down: '46.1+', throw: 4, pose: { lift: 9, ...pose } }
      ], slab === slabAt(HIS_STAND.x, HIS_STAND.y) ? [] : [
        { slab, at: '46.1', falls: '46.1', down: '46.1+', throw: 4, pose: { lift: 9, ...pose } }
      ])
    }),
    // THE DRIVEN SLABS of the cut of 53 bars (ROOM_DRIVES above).
    ...ROOM_DRIVES.filter((d) => d.on && d.deep > 0).map((d) => ({ ...roomDriven(d.x, d.y, d.deep, d.turn), at: d.at, after: d.after, falls: d.holds, down: d.back, throw: d.throw ?? 2 })),
    // THE HITS OF BARS 17 TO 21: the struck slab dips a few pixels on the hit and is back by the next half beat.
    ...ROOM_HITS.map((h) => ({ slab: h.slab, at: h.at, falls: h.at, down: h.back, throw: 2, pose: { lift: -h.dip } }))
  ]
  // DUST. `colour`: a warm pale cream, a PICK by eye. `ring`: the roar of 8.1: from
  // the frame after the hit a ring runs out over the floor from the machine's stand, is over him on `over` (he stands `him` pixels from that stand through bar
  // 8, MEASURED from the hero cell), runs on past him, thins from `past` and is nothing by `gone`. `walls`, `deep`: how
  // many walls of dust stand one behind the other and how far apart, which gives the ring a body.
  // `wide`: how high the ring stands. `seam`: the puff along a struck slab's seams: how high it stands at the last (`wide`) and how thick it is at the first.
  function roomDustAt(n: number): RoomDust | undefined {
    const g = ROOM_DUST.ring, hit = exact(g.hit)
    const out: { ring?: RoomDust['ring']; rings?: RoomRing[]; seams?: ({ thick: number; spread: number } | undefined)[]; ash?: RoomDust['ash'] } = {}
    const A = ROOM_DUST.ash
    if (A.on && n >= exact(A.from) && n < exact(A.until)) out.ash = { x: A.at.x, y: A.at.y, t: (n - exact(A.from)) / GRID.fps }
    if (n > hit && n < exact(g.gone)) {
      const u = (n - hit) / (exact(g.over) - hit)
      out.ring = { x: g.at.x, y: g.at.y, r: g.from + (g.him - g.from) * u, wide: g.wide, thick: g.thick * clamp((n - hit) / 3) * (1 - ramp(n, g.past, g.gone)) }
    }
    const f = ROOM_DUST.puff
    if (!out.ring && n >= exact(f.hit) && n < exact(f.gone)) {
      const u = (n - exact(f.hit)) / (exact(f.gone) - exact(f.hit)), burst = 1 - (1 - u) ** 4
      out.ring = { x: f.at.x, y: f.at.y, r: f.from + (f.reach - f.from) * burst, wide: f.wide * (0.5 + 0.5 * burst), thick: f.thick * (1 - u) * (1 - u), back: true, cloud: true }
    }
    const t = ROOM_DUST.stamps
    if (t.on && !out.ring) for (const h of t.hits) {
      const a = exact(h.at), b = exact(h.gone)
      if (n < a || n >= b) continue
      const grown = clamp((n - a) / t.grows), after = clamp((n - a - t.grows) / Math.max(1, b - a - t.grows))
      const far = t.from + (t.reach - t.from) * grown + t.creep * after
      out.ring = { x: h.x, y: h.y, r: far * t.walls, wide: t.wide, thick: t.thick * (1 - after) * (1 - after), deep: far * t.walls * t.deep, flat: far, grain: n - a <= t.grows ? 1 : 0 }
    }
    const F = ROOM_HULL
    if (F.on && F.dust.on && !out.ring) {
      const ring = blowRing(F.at, Math.round(exact(F.lands)), F.dust, exact(F.dust.gone), n)
      if (ring) out.ring = ring
    }
    if (ROOM_BLOWS.length) {
      const more = roomBlowsAt(ROOM_BLOWS, n).rings
      if (more.length) out.rings = more
    }
    for (const h of ROOM_HITS) {
      const a = exact(h.at), b = exact(h.gone)
      if (n < a || n >= b) continue
      const u = (n - a) / (b - a)
      out.seams ??= SLABS.map(() => undefined)
      out.seams[h.slab] = { thick: ROOM_DUST.seam.thick * (1 - u) * (1 - u), spread: 0.3 + 0.7 * Math.sqrt(u) }
    }
    return out.ring || out.rings || out.seams || out.ash ? out : undefined
  }
  function roomSlabsAt(n: number): RoomSlab[] | undefined {
    const k = thrown(ramp(n, ROOM_FLOOR.settles[0], ROOM_FLOOR.settles[1]))
    const heaved = ROOM_HEAVES.map((h) => {
      const d = typeof h.falls === 'string' && typeof h.down === 'string' ? ramp(n, h.falls, h.down) : clamp((n - Math.round(exact(h.at)) - Number(h.falls) * BEAT) / ((Number(h.down) - Number(h.falls)) * BEAT))
      const from = typeof h.falls === 'string' ? exact(h.at) + (h.after ?? 0) : Math.round(exact(h.at))
      return n < from ? 0 : thrown(clamp((n - from) / h.throw)) * (1 - d * d)
    })
    if (k <= 0 && !heaved.some((u) => u > 0)) return undefined
    return SLABS.map((_, i) => {
      const p = slabPose(i, ROOM_FLOOR.last)
      const out = { lift: p.lift * k, tiltX: p.tiltX * k, tiltY: p.tiltY * k, turn: p.turn * k, slideX: p.slideX * k, slideY: p.slideY * k }
      ROOM_HEAVES.forEach((h, j) => {
        if (h.slab !== i || heaved[j]! <= 0) return
        out.lift += (h.pose.lift ?? 0) * heaved[j]!
        out.tiltX += (h.pose.tiltX ?? 0) * heaved[j]!
        out.tiltY += (h.pose.tiltY ?? 0) * heaved[j]!
      })
      return out
    })
  }

  // THE ROCKS OF THE POWER-UP: the floor cracks outward from his crater, and rocks lift and hang. Round his crater bits of the floor
  // tear loose in two waves, rise, rise higher on `higher`, hang still from `still`, drop from `falls` and strike the floor on `down`, where they break up
  // over `breaks` frames. Before the first wave there is nothing, and after the last has broken up there is nothing: the floor at rest is not changed.
  // `ring`: how far from the crater they start, page pixels. `open`: half the angle left free toward the machine, which stands to the right of him, for
  // the rocks further out than `near`. `high`: how high they hang. `size`: their half sizes. `rise`: the frames a rock takes to its first height.
  // `grey`: the floor's grey in the room's light, a PICK by eye. Each leaves a dark hole in the floor while it is out, and falls back into it.
  const ROOM_ROCKS = {
    at: { x: 275, y: 517 }, waves: [two('23.4', '27.4'), two('23.4+', '27.4+')], higher: two('24.2', '28.2'), still: two('24.3', '28.3'), falls: two('24.4+', '28.4+'), down: two('25.1', '29.1'), breaks: 8,
    count: [24, 20], ring: [95, 380], near: 170, open: 0.9, high: [50, 270], size: [6, 54], rise: 34, grey: [0.5, 0.52, 0.56]
  } as const
  const part = (i: number, salt: number): number => { const h = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return h - Math.floor(h) }
  // A BLOW ON THE FLOOR, as a body any list can ask for (the rocks and the round dust take a list of places). The dust
  // ring and the thrown rocks of the hull's fall (ROOM_HULL above) are these two bodies, asked with the hull's own numbers; a list of blows (RoomBlow)
  // asks them with the numbers of ROOM_BLOW, changed row by row where a row says so. `struck` and `gone` are FRAMES in the count of whoever asks, the same
  // count as the frame asked for: the bodies know no clock. Nothing before the strike and nothing from `gone`; nothing at rest is changed.
  // `top` (dust and rocks): the height over the floor they start from, for what comes off the top of a thing that stands; the dust sinks `drops` of it
  // over its life, the rocks fall from it to the floor. Left out: 0, the floor.
  function blowRing(at: { x: number; y: number }, struck: number, D: BlowDust, gone: number, n: number): RoomRing | undefined {
    const over = Math.min(struck + D.lasts * BEAT, gone)
    if (n < struck || n >= over) return undefined
    const u = (n - struck) / (over - struck), k = n - struck, slow = D.grows * BEAT - D.quick
    const burst = k < D.quick ? D.first * (1 - (1 - clamp((k + D.ahead) / D.quick)) ** 2) : D.first + (1 - D.first) * (1 - (1 - clamp((k - D.quick) / slow)) ** 4)
    return { x: at.x, y: at.y, r: D.from + (D.reach - D.from) * burst, wide: D.wide * (D.low + (1 - D.low) * burst), thick: D.thick * (1 - u) * (1 - u), back: !D.round, cloud: true, tone: D.tone, side: D.side, near: D.round ? D.near : 1, deep: D.deep, edge: D.round ? D.edge : 0, rag: D.round ? D.rag : 0, ...(D.top ? { up: D.top - (D.drops ?? 0) * u } : {}) }
  }
  // `clear`: the place the free side opens toward (half angle `open`); with none the rocks fly to all sides. `salt` gives each blow of a list its own throw.
  function blowRocks(at: { x: number; y: number }, struck: number, T: BlowRocks, clear: { x: number; y: number } | undefined, gone: number, n: number, salt = 0): RoomRock[] | undefined {
    if (n < struck || n >= gone) return undefined
    const toward = clear ? Math.atan2(clear.y - at.y, clear.x - at.x) : 0, open = clear ? T.open : 0
    const out: RoomRock[] = []
    for (let i = 0; i < T.count; i++) {
      const t0 = struck - T.lead + Math.floor(part(i, 21 + salt) * (T.late + 1))
      const air = (T.flies[0] + (T.flies[1] - T.flies[0]) * part(i, 22 + salt)) * BEAT
      // Spread evenly round the side left open, each a little off its place.
      const angle = toward + open + ((i + 0.2 + 0.6 * part(i, 23 + salt)) / T.count) * (2 * Math.PI - 2 * open)
      const ends = T.start + T.out[0] + (T.out[1] - T.out[0]) * part(i, 24 + salt)
      const ex = at.x + ends * Math.cos(angle), ey = at.y + ends * Math.sin(angle), on = ex >= 0 && ex <= PAGE.w && ey >= 0 && ey <= PAGE.h
      const large = (i * 5) % T.count < T.large.count
      const big = large ? T.large.size[0] + (T.large.size[1] - T.large.size[0]) * part(i, 25 + salt) : T.size[0] + (T.size[1] - T.size[0]) * part(i, 25 + salt) ** 2
      const u = (n - t0) / air, flown = on ? clamp(u) : Math.max(0, u)
      const left = n < t0 ? 0 : Math.min(clamp((n - t0 + 1 + T.lead) / 2), on ? 1 - clamp((n - t0 - air) / T.breaks) : 1, clamp((gone - n) / T.breaks))
      const size: [number, number, number] = [big * left, big * (0.45 + 0.55 * part(i, 26 + salt)) * left, big * (0.4 + 0.6 * part(i, 27 + salt)) * left]
      const high = T.high[0] + (T.high[1] - T.high[0]) * part(i, 28 + salt)
      const z = (T.top ?? 0) * (1 - Math.min(1, flown)) + high * 4 * flown * (1 - flown) + size[2]
      const spin = 2.2 * Math.min(flown, 1)
      const far = T.start + (ends - T.start) * flown
      out.push({ x: at.x + far * Math.cos(angle), y: at.y + far * Math.sin(angle), z, size, turn: [part(i, 29 + salt) * 6.28 + spin * (part(i, 30 + salt) - 0.5) * 2.4, part(i, 31 + salt) * 6.28 + spin * (part(i, 32 + salt) - 0.5) * 2.4, part(i, 33 + salt) * 6.28] })
    }
    return out
  }
  // The rocks thrown from the hull's foot (ROOM_HULL.rocks): where each is on this frame. Nothing while the switch is off, before the strike and from `gone`.
  function roomHullRocksAt(n: number): RoomRock[] | undefined {
    const F = ROOM_HULL, T = F.rocks
    if (!F.on || !T.on) return undefined
    return blowRocks(F.at, Math.round(exact(F.lands)), T, T.clear, exact(T.gone), n)
  }
  // ONE ROW OF A LIST OF BLOWS: something lands on the floor at page place (`x`, `y`) on frame `at`. `dust` and `rocks`: false leaves that body out;
  // numbers given there stand in place of ROOM_BLOW's for this row alone. `clear`: the side the rocks leave free (where the lens or a fighter's face is).
  // `gone`: the frame by which rocks and dust are nothing; with none, the dust lasts its own `lasts` beats and the rocks ROOM_BLOW.gone beats.
  // The numbers of a blow that is not the hull's: a foot, a body. The hull's footprint is about 475 by 665 page units (MEASURED on its
  // own cell) and its numbers stand in ROOM_HULL; these are for something about a quarter as wide. Each is a PICK, NOT YET DRAWN.
  const ROOM_BLOW: { dust: BlowDust; rocks: BlowRocks; gone: number } = {
    dust: { round: true, near: 1, edge: 0.25, rag: 1, quick: 4, ahead: 2, low: 0.7, first: 0.6, grows: 1, lasts: 1.5, from: 45, reach: 170, wide: 55, deep: 14, thick: 3, tone: 1.4, side: 1 },
    rocks: { count: 9, lead: 2, late: 2, open: 1.1, start: 70, flies: [0.4, 0.6], high: [45, 130], out: [40, 170], size: [8, 26], large: { count: 2, size: [28, 38] }, breaks: 8 },
    gone: 1.25
  }
  // The rocks' bodies in the room (the power-up's count): a frame that asks for more rocks than that gets the first of them.
  const ROCK_BODIES = ROOM_ROCKS.count[0] + ROOM_ROCKS.count[1]
  // The rings and the rocks of every blow of a list on frame `n`. A plain function of the list and the frame.
  function roomBlowsAt(blows: readonly RoomBlow[], n: number): { rings: RoomRing[]; rocks: RoomRock[] } {
    const rings: RoomRing[] = [], rocks: RoomRock[] = []
    blows.forEach((b, j) => {
      const struck = Math.round(b.at)
      if (b.dust !== false) {
        const ring = blowRing(b, struck, { ...ROOM_BLOW.dust, ...b.dust }, b.gone ?? Infinity, n)
        if (ring) rings.push(ring)
      }
      if (b.rocks !== false) {
        const thrown = blowRocks(b, struck, { ...ROOM_BLOW.rocks, ...b.rocks }, b.clear, b.gone ?? struck + ROOM_BLOW.gone * BEAT, n, 40 * (j + 1))
        if (thrown) rocks.push(...thrown)
      }
    })
    return { rings, rocks: rocks.slice(0, ROCK_BODIES) }
  }
  // THE THROW OVER THE HOLE, a trial of his acting that is off unless asked: the stamp of 33.4+ throws him off the floor from (402,623), he is in the
  // air for ten frames and comes down eleven frames on at (426.5,774.1), sliding three frames to (431.9,799.7). `on`: false, the rows above stand as
  // they are. true: the rides named in `instead` give way to the rows here: dust where he leaves the floor, on the stamp's own frame, dust where he
  // lands, on the frame he lands, and low dust with his slide; none rises under him while he is in the air, and no rock anywhere.
  const ROOM_THROWN: { readonly on: boolean; readonly instead: readonly string[]; readonly drives: readonly RoomDrive[]; readonly rides: readonly RoomRide[] } = {
    on: false,
    instead: ['his skid clear'],
    drives: [
      { name: 'he is thrown', on: true, at: '33.4+', x: 402, y: 623, deep: 0, turn: 0, holds: '34.1', back: '34.2', blow: { dust: { reach: 60, lasts: 1 }, rocks: false } },
      { name: 'he lands thrown', on: true, at: '33.4+', after: 11, x: 426.5, y: 774.1, deep: 0, turn: 0, holds: '34.1', back: '34.2', blow: { dust: { reach: 90 }, rocks: false } }
    ],
    rides: [
      { name: 'his slide to the crouch', on: true, from: '33.4+', to: '34.1', after: 11, frames: 3, a: { x: 426.5, y: 774.1 }, b: { x: 431.9, y: 799.7 }, every: 2, blow: { dust: { reach: 60, lasts: 1 }, rocks: false } }
    ]
  }
  // The blows of the rows, with the throw's rows or without them. (The 55-bar cut's own list: none. With none, nothing of that film changes.)
  const roomBlowsOf = (thrown: boolean): readonly RoomBlow[] => ((drives: readonly RoomDrive[], rides: readonly RoomRide[]): readonly RoomBlow[] => [
    ...drives.filter((d) => d.on && d.blow !== false).map((d) => ({ ...(d.blow || {}), at: exact(d.at) + Math.max(0, d.after ?? 0), x: d.x, y: d.y })),
    ...(ROOM_PIN.on ? ((P: typeof ROOM_PIN, foot = PILLARS.find((p) => p.id === P.id)!): RoomBlow[] => [
      { at: exact(P.dust.at), x: foot.x, y: foot.y, rocks: false, dust: { top: P.dust.top, drops: P.dust.drops, from: P.dust.from, reach: P.dust.reach, wide: P.dust.wide, lasts: P.dust.lasts } },
      { at: exact(P.chips.at), x: foot.x, y: foot.y, dust: { top: P.dust.top, drops: P.dust.drops, from: P.dust.from, reach: P.dust.reach, wide: P.dust.wide, lasts: P.dust.lasts },
        rocks: { top: P.chips.top, count: P.chips.count, start: P.chips.start, out: P.chips.out, high: P.chips.high, size: P.chips.size, flies: P.chips.flies, large: { count: 0, size: [28, 38] } } }
    ])(ROOM_PIN) : []),
    ...rides.filter((r) => r.on).flatMap((r) => {
      const t0 = exact(r.from) + (r.after ?? 0), t1 = r.frames ? t0 + r.frames : exact(r.to), steps = Math.max(1, Math.floor((t1 - t0) / r.every))
      return Array.from({ length: steps + 1 }, (_, i) => ({ ...r.blow, at: t0 + ((t1 - t0) * i) / steps, x: r.a.x + ((r.b.x - r.a.x) * i) / steps, y: r.a.y + ((r.b.y - r.a.y) * i) / steps }))
    })
  ])(thrown && NEW ? [...ROOM_DRIVES, ...ROOM_THROWN.drives] : ROOM_DRIVES,
    thrown && NEW ? [...ROOM_RIDES.filter((r) => !ROOM_THROWN.instead.includes(r.name)), ...ROOM_THROWN.rides] : ROOM_RIDES)
  const ROOM_BLOWS: readonly RoomBlow[] = roomBlowsOf(ROOM_THROWN.on)
  function roomRocksAt(n: number): RoomRock[] | undefined {
    const own = roomOwnRocksAt(n)
    if (!ROOM_BLOWS.length) return own
    const more = roomBlowsAt(ROOM_BLOWS, n).rocks
    return more.length ? [...(own ?? []), ...more].slice(0, ROCK_BODIES) : own
  }
  function roomOwnRocksAt(n: number): RoomRock[] | undefined {
    const R = ROOM_ROCKS
    const first = exact(R.waves[0]), down = exact(R.down)
    if (n < first || n >= down + R.breaks) return roomHullRocksAt(n)
    const more = ramp(n, R.higher, R.still), drop = ramp(n, R.falls, R.down), left = 1 - clamp((n - down) / R.breaks)
    const out: RoomRock[] = []
    for (let i = 0; i < R.count[0] + R.count[1]; i++) {
      const wave = i < R.count[0] ? 0 : 1
      const t0 = exact(R.waves[wave]) + Math.floor(part(i, 1) * 9)
      const far = R.ring[0] + (R.ring[1] - R.ring[0]) * Math.sqrt(part(i, 2))
      // Round the crater; the far ones leave the side of the machine free.
      const free = far > R.near ? R.open : 0
      const angle = free + part(i, 3) * (2 * Math.PI - 2 * free)
      const x = Math.min(PAGE.w - 20, Math.max(20, R.at.x + far * Math.cos(angle))), y = Math.min(PAGE.h - 20, Math.max(20, R.at.y + far * Math.sin(angle)))
      const big = R.size[0] + (R.size[1] - R.size[0]) * part(i, 4) ** 2.6 * (wave ? 1.25 : 1)
      const size: [number, number, number] = [big * left, big * (0.45 + 0.55 * part(i, 5)) * left, big * (wave ? 0.22 + 0.3 * part(i, 6) : 0.4 + 0.6 * part(i, 6)) * left]
      const u = clamp((n - t0) / R.rise), up = 1 - (1 - u) * (1 - u) * (1 - u)
      const high = R.high[0] + (R.high[1] - R.high[0]) * part(i, 7) * (1 - 0.5 * (far - R.ring[0]) / (R.ring[1] - R.ring[0]))
      // It sways a little while it rises and not at all once it hangs still.
      const sway = Math.sin((n - t0) * 0.09 + part(i, 8) * 6.28) * 5 * up * (1 - more)
      const z = n < t0 ? -big : (-big * 0.6 * (1 - up) + (high * (0.7 * up + 0.3 * more) + sway)) * (1 - drop * drop) + size[2] * drop * drop
      const spin = up * (1 - 0.4 * more) + 1.6 * drop * drop
      out.push({ x, y, z, size: n < t0 ? [0, 0, 0] : size, hole: n < t0 ? 0 : big * 0.95 * Math.min(1, (n - t0) / 4) * left, turn: [part(i, 9) * 6.28 + spin * (part(i, 10) - 0.5) * 2.4, part(i, 11) * 6.28 + spin * (part(i, 12) - 0.5) * 2.4, part(i, 13) * 6.28] })
    }
    return out
  }

  // What no longer stands on frame `n`, by its id.
  const roomDownAt = (n: number): string[] => ROOM_FALLS.filter((f) => from(n, f.at, f.early ?? 0)).map((f) => f.id)
  // `fade`: by the place in ROOM_IDS, 0 to 1, how far a pillar or a pane is faded out of the way of the lens.
  function roomStateAt(n: number, low = 0, fade: readonly number[] = []): RoomState {
    const faded: Record<string, number> = {}
    ROOM_IDS.forEach((id, i) => { if ((fade[i] ?? 0) > 0) faded[id] = fade[i]! })
    const guns = ROOM_GUNS.map((g, i) => ({ aim: REST_AIM[i]!, dead: from(n, g.dead), gone: from(n, g.gone) })) as unknown as RoomState['guns']
    const lean = roomLeanAt(n)
    return { ...(lean ? { lean } : {}), time: roomTime(n), rise: roomRise(n), down: roomDownAt(n), guns, fade: faded, upright: low, shade: low, slabs: roomSlabsAt(n), bed: ramp(n, ROOM_FLOOR.settles[0], ROOM_FLOOR.settles[1]), rocks: roomRocksAt(n), dust: roomDustAt(n), lava: roomLavaAt(n), smoke: ramp(n, ROOM_LAVA.smoke[0], ROOM_LAVA.smoke[1]) }
  }

  // How low the lens of a frame looks, 0 (straight down on the page) to 1 (along the floor): what stands is stood upright and in shade by it.
  // The lens is the camera helper's cell of the sequence; where it gives none the scene's standing lens looks straight down.
  const LENSES = import.meta.glob<Cell>(['../s*/lens.ts', '../n*/lens.ts'], { eager: true })
  function roomLow(at: At): number {
    const pose: CameraPose | null = LENSES[`../${FOLDERS[at.seq]}/lens.ts`]?.lens?.(at) ?? null
    if (!pose) return 0
    const dx = pose.eye[0] - pose.target[0], dy = pose.eye[1] - pose.target[1], dz = pose.eye[2] - pose.target[2]
    const tilt = Math.acos(clamp(dz / Math.max(1e-6, Math.hypot(dx, dy, dz)))) * 180 / Math.PI
    const u = clamp((tilt - 8) / 32)
    return u * u * (3 - 2 * u)
  }

  // What the camera helper's cell of the sequence asks the room to fade on a frame: ids, the same list for every frame of a shot (`fades` of lens.ts).
  // FIRST PASS: a thing on the list is faded out whole for the shot. No list, nothing fades.
  function roomFades(at: At): number[] {
    const ids = (LENSES[`../${FOLDERS[at.seq]}/lens.ts`] as { fades?: (at: At) => readonly string[] } | undefined)?.fades?.(at) ?? []
    return ROOM_IDS.map((id) => (ids.includes(id) ? 1 : 0))
  }

  // THE FORM PAGE AS THE FILM LEAVES IT: the draw list of the film's frame 7003, the frame before the scene's first (MEASURED:
  // read by script from the film's own frame, the page step4, 29 shapes; left out here are the Submit button's cap and its word, which are the
  // machine's from 5.1 on, and the three anchors of the old fight). The scene's page is bare, so the room lays these on it. They are the old page's own
  // shapes and are made real by the old page's own makers.
  const FORM_PAGE: readonly Shape[] = [
    { id: 'header-title', part: 'shell', kind: 'text', x: 128, y: 85, w: 715.57958984375, h: 34.1943359375, z0: 0, z1: 0, tone: 'ink', words: 'copy:site.title', type: { font: 'inter-600', px: 47 } },
    { id: 'progress-rail', part: 'shell', kind: 'capsule', x: 1066, y: 89, w: 688, h: 20, z0: -3, z1: 0, tone: 'pocket', role: 'progressRail', pocket: true },
    { id: 'progress-1', part: 'shell', kind: 'disc', x: 1028, y: 61, w: 76, h: 76, z0: -3, z1: 10, tone: 'metal', role: 'progressButton' },
    { id: 'progress-1-numeral', part: 'type', kind: 'text', x: 1060.080078125, y: 88.814453125, w: 11.83984375, h: 20.37109375, z0: 10, z1: 10, tone: 'ink', words: 'data:numerals.1', type: { font: 'inter-600', px: 28, align: 'centre' } },
    { id: 'progress-2', part: 'shell', kind: 'disc', x: 1200, y: 61, w: 76, h: 76, z0: -3, z1: 10, tone: 'metal', role: 'progressButton' },
    { id: 'progress-2-numeral', part: 'type', kind: 'text', x: 1229.27734375, y: 88.814453125, w: 17.4453125, h: 20.37109375, z0: 10, z1: 10, tone: 'ink', words: 'data:numerals.2', type: { font: 'inter-600', px: 28, align: 'centre' } },
    { id: 'progress-3', part: 'shell', kind: 'disc', x: 1372, y: 61, w: 76, h: 76, z0: -3, z1: 10, tone: 'metal', role: 'progressButton' },
    { id: 'progress-3-numeral', part: 'type', kind: 'text', x: 1401.0927734375, y: 88.814453125, w: 17.814453125, h: 20.37109375, z0: 10, z1: 10, tone: 'ink', words: 'data:numerals.3', type: { font: 'inter-600', px: 28, align: 'centre' } },
    { id: 'progress-4', part: 'shell', kind: 'disc', x: 1544, y: 61, w: 76, h: 76, z0: -3, z1: 18, tone: 'accent', role: 'progressButtonCurrent' },
    { id: 'progress-4-numeral', part: 'type', kind: 'text', x: 1572.67578125, y: 88.814453125, w: 18.6484375, h: 20.37109375, z0: 18, z1: 18, tone: 'inkLight', words: 'data:numerals.4', type: { font: 'inter-600', px: 28, align: 'centre' } },
    { id: 'progress-5', part: 'shell', kind: 'disc', x: 1716, y: 61, w: 76, h: 76, z0: -3, z1: 10, tone: 'metal', role: 'progressButton' },
    { id: 'progress-5-numeral', part: 'type', kind: 'text', x: 1745.427734375, y: 88.814453125, w: 17.14453125, h: 20.37109375, z0: 10, z1: 10, tone: 'ink', words: 'data:numerals.5', type: { font: 'inter-600', px: 28, align: 'centre' } },
    { id: 'header-rule', part: 'shell', kind: 'box', x: 128, y: 160, w: 1664, h: 6, z0: 0, z1: 2, tone: 'metal', role: 'rule' },
    { id: 'heading', part: 'type', kind: 'text', x: 128, y: 208, w: 268.4765625, h: 29.1015625, z0: 0, z1: 0, tone: 'ink', words: 'copy:step4.heading', type: { font: 'inter-display-600', px: 40 } },
    { id: 'verify-card-open', part: 'verify-card', kind: 'box', x: 128, y: 336, w: 680, h: 274.3828125, z0: 0, z1: 12, tone: 'glass', role: 'card', r: 22 },
    { id: 'verify-rule', part: 'verify-card', kind: 'box', x: 160, y: 532.376953125, w: 616, h: 2, z0: 12, z1: 14, tone: 'metal', role: 'divider', v: [616] },
    { id: 'verify-confirmed-film', part: 'type', kind: 'text', x: 160, y: 562.376953125, w: 215.4130859375, h: 16.005859375, z0: 12, z1: 12, tone: 'ink', words: 'copy:step4.verify.confirmedFilm', type: { font: 'inter-400', px: 22 } },
    { id: 'verify-title', part: 'type', kind: 'text', x: 160, y: 368, w: 259.861328125, h: 20.37109375, z0: 12, z1: 12, tone: 'ink', words: 'copy:step4.verify.title', type: { font: 'inter-600', px: 28 } },
    { id: 'verify-body', part: 'type', kind: 'text', x: 160, y: 416.37109375, w: 507.8798828125, h: 16.005859375, z0: 12, z1: 12, tone: 'ink', words: 'copy:step4.verify.body', type: { font: 'inter-400', px: 22 } },
    { id: 'verify-box', part: 'verify-card', kind: 'box', x: 160, y: 460.376953125, w: 44, h: 44, z0: 12, z1: 16, tone: 'accent', role: 'checkbox', r: 9, v: [1.6041666666666623] },
    { id: 'verify-label', part: 'type', kind: 'text', x: 222, y: 472.9189453125, w: 193.5146484375, h: 18.916015625, z0: 12, z1: 12, tone: 'ink', words: 'copy:step4.verify.checkbox', type: { font: 'inter-500', px: 26 } },
    { id: 'verify-fine-open', part: 'type', kind: 'text', x: 128, y: 630.3828125, w: 673.3828125, h: 38.095703125, z0: 0, z1: 0, tone: 'ink', words: 'copy:step4.verify.finePrint', type: { font: 'inter-400', px: 18, wrap: 680 } },
    { id: 'submit', part: 'shell', kind: 'capsule', x: 811, y: 919, w: 298, h: 82, z0: -4, z1: 0, tone: 'dark', role: 'buttonSocket', pocket: true },
    { id: 'verify-tick', part: 'verify-card', kind: 'box', x: 160, y: 460.376953125, w: 44, h: 44, z0: 16.8, z1: 17.5, tone: 'inkLight', v: [1, 1.6041666666666623] }
  ]
  // FIRST PASS, a stand-in the old film's own way: from 5.1+ the form's things slide up off the page and are gone by 5.3, before the page splits.
  // The socket of the Submit button stays where it is until the room's own floor, which has the socket in it, takes the page's slab away.
  const FORM_FAR = 1400
  function formShapes(at: At, out: DrawList): void {
    const split = roomTime(at.n) >= ARENA.clearAt
    const u = ramp(at.n, '5.1+', '5.3')
    const away = u * u * FORM_FAR
    for (const s of FORM_PAGE) {
      if (s.id === 'submit') {
        if (!split) out.push({ ...s })
      } else if (u < 1 && !split) out.push(away > 0 ? { ...s, y: s.y - away, moved: true, pocket: false } : { ...s })
    }
  }

  // THE ROOM'S ONE LIGHT. In the old film the room's light went down with the storm by the old film's frame (src/arena/roomlight.ts); in the scene the old
  // clocks are unset, so the room says it here, with the old film's own numbers: how much of the light the dusk takes, and the cold tint of what is left.
  // It is the light of the whole picture, so every layer stands in the same dusk, as in the old film. The scene puts day back at the start of every frame.
  // `on`: false leaves the whole fight in daylight. `last`: the dusk of the first fixed frame (0.78, MEASURED on the old film's frame
  // 10070), which the room takes behind the white of the last burst, between the two places of `settles`. `floor`: true holds the whole fight at or above
  // that dusk; false lets the hush go as dark as the sky says.
  const ROOM_LIGHT = { on: true, last: 0.78, floor: true, settles: [two('54.1', '52.1'), two('54.2', '52.2')] } as const
  // The sky helper's own tale of the storm, where his kit is laid: the room's dusk is the sky's dark. Without it, the same numbers.
  const SKY = import.meta.glob<{ skyAt?: (n: number) => { dark: number; flash: number } }>('./sky.ts', { eager: true })
  // `played`: the same frame in the count of the cut that plays, which is the count the sky's tale is asked in; left out, `n` itself.
  function roomDusk(n: number, played = n): { dusk: number; stroke: number } {
    const sky = SKY['./sky.ts']?.skyAt?.(played)
    const told = sky ? sky.dark : ramp(n, '6.1', '6.3') * (0.8 + 0.2 * ramp(n, '43.1', '44.1'))
    // ONE FLOOR in the first pass: nothing in the fight is darker than the first fixed frame's dusk, the hush included.
    const dark = ROOM_LIGHT.floor ? Math.min(ROOM_LIGHT.last, told) : told
    return { dusk: dark + (ROOM_LIGHT.last - dark) * ramp(n, ROOM_LIGHT.settles[0], ROOM_LIGHT.settles[1]), stroke: sky?.flash ?? 0 }
  }
  function roomLightSet(n: number, played = n): void {
    if (!ROOM_LIGHT.on) return
    const { dusk, stroke } = roomDusk(n, played)
    // Day first, the old film's own way of putting it (its clocks are unset, so it writes day); then the dusk over it.
    roomLightApply(true)
    const dim = 1 - DUSK.dark * dusk * (1 - DUSK.strike * stroke * stroke)
    lamp.light = dim
    lamp.env = dim
    for (let i = 0; i < 3; i++) {
      look.key.colour[i] = look.key.colour[i]! + (DUSK.tint.key[i]! - look.key.colour[i]!) * dusk
      look.dome.colour[i] = look.dome.colour[i]! + (DUSK.tint.dome[i]! - look.dome.colour[i]!) * dusk
    }
  }

  // THE LIGHT ON HIM. The room's dusk is the light of the whole picture, so it greys him too: in the old film his own glow rose as the room went dark, by the
  // old film's clock, which is unset in the scene. So the room hangs one warm white lamp over him wherever his cell says he is (the `spot` of the sequence's
  // hero.ts), as strong as the dusk is deep: it whitens him and lifts the ground round him, so his dark limbs stand against lit ground. Nothing by day, and it
  // is gone behind the white of the last burst (the first fixed frame has no such lamp). `on`: false hangs none. Each number is a PICK, not an approved look.
  const ROOM_HIS_LIGHT = { on: true, lift: 190, power: 0.75, reach: 560, colour: [1, 0.97, 0.93] as [number, number, number], ends: [two('54.1', '52.1'), two('54.2', '52.2')] } as const
  const HEROES = import.meta.glob<Cell>(['../s*/hero.ts', '../n*/hero.ts'], { eager: true })
  // HIS SHADOW ON THE FLOOR, A TRIAL (the cut of 53 bars only): a dark soft disc on the floor under him and beside
  // him while he falls in bar 19. No lamp. It takes his place and his height from the acting helper's cell on every frame: `wide` its reach when he
  // lies on the floor and `grows` more for every pixel he is up; `dark` its strength at its middle when he lies, halved when he is `thins` up; `aside`
  // how far its middle lies from the place under him (page pixels, so it shows beside him) and `drift` more for every pixel he is up; `soft` where its
  // rim begins to thin; `lies` its height over the slab. `spans`: the places of the music it lies between; `eases`: the frames it comes and goes in.
  // `on`: false leaves it out, and with it out the room's anchor is as it was. Every number is a PICK, NOT DRAWN.
  const ROOM_SHADOW = {
    on: two(false, true), spans: [['19.1', '20.1']] as readonly (readonly [string, string])[], eases: 4,
    wide: 46, grows: 0.3, dark: 0.42, thins: 170, aside: [8, 12] as readonly [number, number], drift: [0.1, 0.22] as readonly [number, number], soft: 0.35, lies: 1.5
  }
  // The disc for a place of his (page pixels and height) on scene frame `n`: its middle, its reach, its strength. Nothing outside the spans.
  function roomShadowOf(he: { x: number; y: number; z: number }, n: number): [number, number, number, number] | [] {
    const S = ROOM_SHADOW
    if (!S.on) return []
    let k = 0
    for (const [a, b] of S.spans) k = Math.max(k, Math.min(clamp((n - exact(a)) / S.eases), clamp((exact(b) - n) / S.eases)))
    if (k <= 0) return []
    const up = Math.max(0, he.z)
    return [he.x + S.aside[0] + S.drift[0] * up, he.y + S.aside[1] + S.drift[1] * up, S.wide + S.grows * up, (k * S.dark) / (1 + up / S.thins)]
  }
  // The same for a frame of the film, from the acting helper's cell of the sequence; nothing where there is no cell or no place.
  function roomShadow(at: At): number[] {
    if (!ROOM_SHADOW.on) return []
    const he = HEROES[`../${FOLDERS[at.seq]}/hero.ts`]?.spot?.(at) ?? null
    return he ? roomShadowOf(he, at.n) : []
  }
  function roomHisLight(at: At, played = at.n): [number, number, number, number] {
    if (!ROOM_HIS_LIGHT.on) return [0, 0, 0, 0]
    const he = HEROES[`../${FOLDERS[at.seq]}/hero.ts`]?.spot?.(at) ?? null
    if (!he) return [0, 0, 0, 0]
    const k = (roomDusk(at.n, played).dusk / ROOM_LIGHT.last) * (1 - ramp(at.n, ROOM_HIS_LIGHT.ends[0], ROOM_HIS_LIGHT.ends[1]))
    return [he.x, he.y, he.z, Math.max(0, k)]
  }

  // NOTHING HANGS BETWEEN THE LENS AND HIM. A rock that would hang on the line from the eye of the frame's lens to him is drawn smaller the nearer it is to
  // that line, and not at all within `clear` pixels of it; from `whole` pixels on it is whole. Without a lens cell or without him nothing is changed.
  // It has a switch of its own: with `on` false every rock is handed on whole, whatever the lens.
  const ROOM_SIGHT = { on: true, clear: 50, whole: 130 } as const
  function roomEye(at: At): [number, number, number, number] {
    const pose: CameraPose | null = LENSES[`../${FOLDERS[at.seq]}/lens.ts`]?.lens?.(at) ?? null
    return pose ? [pose.eye[0], pose.eye[1], pose.eye[2], 1] : [0, 0, 0, 0]
  }
  function inSight(rocks: readonly RoomRock[], eye: readonly number[], he: readonly number[]): RoomRock[] {
    if (!ROOM_SIGHT.on) return [...rocks]
    const hx = he[0]! - 960, hy = 540 - he[1]!, hz = he[2]!
    const dx = hx - eye[0]!, dy = hy - eye[1]!, dz = hz - eye[2]!, long = dx * dx + dy * dy + dz * dz
    return rocks.map((r) => {
      const px = r.x - 960 - eye[0]!, py = 540 - r.y - eye[1]!, pz = r.z - eye[2]!
      const t = Math.min(1.05, Math.max(0, (px * dx + py * dy + pz * dz) / Math.max(1e-6, long)))
      const off = Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - r.size[0]
      const u = clamp((off - ROOM_SIGHT.clear) / (ROOM_SIGHT.whole - ROOM_SIGHT.clear)), k = u * u * (3 - 2 * u)
      return k >= 1 ? r : { ...r, size: [r.size[0] * k, r.size[1] * k, r.size[2] * k] as const }
    })
  }

  return {
    roomTime, roomRise, ROOM_FALLS, ROOM_GUNS, ROOM_IDS, ROOM_LAVA, roomLavaAt, ROOM_FLOOR, ROOM_HITS, ROOM_DUST, ROOM_HULL, ROOM_DRIVES, ROOM_PIN,
    ROOM_RIDES, roomDriven, ROOM_HEAVES, roomDustAt, roomSlabsAt, ROOM_ROCKS, ROOM_BLOW, roomBlowsAt, ROOM_BLOWS, ROOM_THROWN, roomBlowsOf,
    roomRocksAt, roomDownAt, roomStateAt, roomLow, roomFades, ROOM_LIGHT, roomDusk, ROOM_HIS_LIGHT, ROOM_SHADOW, roomShadowOf, roomShadow,
    roomHisLight, ROOM_SIGHT, roomEye, formShapes, roomLightSet, inSight
  }
}
// The reading of the cut that plays, and the names the other files know it by.
const NOW = reading(NEW, clock)
export const {
  roomTime, roomRise, ROOM_FALLS, ROOM_GUNS, ROOM_IDS, ROOM_LAVA, roomLavaAt, ROOM_FLOOR, ROOM_HITS, ROOM_DUST, ROOM_HULL, ROOM_DRIVES, ROOM_PIN,
  ROOM_RIDES, roomDriven, ROOM_HEAVES, roomDustAt, roomSlabsAt, ROOM_ROCKS, ROOM_BLOW, roomBlowsAt, ROOM_BLOWS, ROOM_THROWN, roomBlowsOf,
  roomRocksAt, roomDownAt, roomStateAt, roomLow, roomFades, ROOM_LIGHT, roomDusk, ROOM_HIS_LIGHT, ROOM_SHADOW, roomShadowOf, roomShadow,
  roomHisLight, ROOM_SIGHT, roomEye
} = NOW

// THE FRAMES THE CUT OF 53 BARS CARRIES OVER FROM THE 55-BAR CUT. In the sequences named in `in` the cut of 53 bars has no acting of its own: he, the
// machine, the wreck and the lens are the 55-bar cut's cells, asked with the 55-bar cut's frame on the same place of the music (the clock's `today`).
// On such a frame the room is the 55-bar cut's room too: its tables, its clock and its frame, so what it hands over is what the 55-bar cut hands over
// there. `keeps`: what stays standing or fallen as the cut of 53 bars has it on those frames all the same, by its id in ROOM_IDS. `on`: false asks every
// frame by the cut that plays. Nothing of this is read while the 55-bar cut plays.
export const ROOM_CARRIED = { on: true as boolean, in: ['n1', 'n3', 'n5', 'n6'] as readonly string[], keeps: ['pane.1'] as readonly string[] }
const OLD = NEW ? reading(false, cut55) : NOW
// The 55-bar cut's frame that frame `n` of the cut of 53 bars carries, or null where it carries none.
export function roomCarried(n: number): number | null {
  if (!NEW || !ROOM_CARRIED.on) return null
  const s = plan53.sequenceAt(n), t = plan53.today(n)
  return s && t && ROOM_CARRIED.in.includes(s.id) ? t.frame : null
}
// Whether an anchor of frame `n` is a carried one: the frame that plays, `played`, carries exactly that frame.
const roomIsCarried = (n: number, played: number): boolean => {
  const c = roomCarried(played)
  return c !== null && Math.abs(c - n) < 1e-6
}
// THE STATE THE ROOM IS POSED IN. `n`: the anchor's frame. `played`: the frame of the cut that plays. On a carried frame it is the 55-bar cut's state of
// the frame carried, with the kept things put back as the cut that plays has them on its own frame; on any other frame, the state of `n` as ever.
export function roomPosedAt(n: number, played: number, low = 0, fade: readonly number[] = []): RoomState {
  if (!roomIsCarried(n, played)) return NOW.roomStateAt(n, low, fade)
  const state = OLD.roomStateAt(n, low, fade), mine = new Set(NOW.roomDownAt(played)), keeps = ROOM_CARRIED.keeps
  return { ...state, down: [...(state.down ?? []).filter((id) => !keeps.includes(id)), ...keeps.filter((id) => mine.has(id))] }
}

export const ROOM_PART = 'fight-room'
// What a room cell puts on the list: the room's one anchor over the whole page, and from the split on the well that takes the page's own slab away.
// On a carried frame the list is the 55-bar cut's own for the frame it carries: the same shapes, the same numbers, the anchor's frame the 55-bar cut's.
export function roomShapes(at: At, out: DrawList): void {
  const o = roomCarried(at.scene)
  const R = o === null ? NOW : OLD, a = o === null ? at : atOf(o)
  R.formShapes(a, out)
  const over = { x: 0, y: 0, w: PAGE.w, h: PAGE.h, z1: 0, tone: 'dark' as const }
  if (R.roomTime(a.n) >= ARENA.clearAt) out.push({ ...over, id: 'fight-room-well', part: ROOM_PART, kind: 'well', z0: -ARENA.wellDepth })
  out.push({ ...over, id: 'fight-room', part: ROOM_PART, kind: 'anchor', z0: 0, v: [a.n, R.roomLow(a), ...R.roomHisLight(a, at.n), ...R.roomEye(a), ...R.roomFades(a), ...R.roomShadow(a)] })
}

// The room as last made, for the wreck layer (its kit, its picture of wounds, where each slab stands and what is faded, both as last posed). Null until it is made.
let made: Room | null = null
export const roomMade = (): Room | null => made
// THE WRECK'S WIRE. Where the wreck helper's kit is laid it is handed the room as last made, through its own wire (wreckRoomIs in kit/wreck.ts): the wreck
// then wears the room's stuff and rides the room's nine slabs on every frame, so room and wreck move and darken as one. Without his kit nothing is done.
const WRECK = import.meta.glob<{ wreckRoomIs?: (read: (() => { kit: Kit; slabs: readonly THREE.Matrix4[]; faded?: Readonly<Record<string, number>> | null } | null) | null) => void }>('./wreck.ts', { eager: true })
WRECK['./wreck.ts']?.wreckRoomIs?.(roomMade)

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
    // The anchor's frame, and the frame of the cut that plays by the stage's own time of the frame: the two tell a carried frame from any other.
    const n = s.v?.[0] ?? 0, played = Math.round(ctx.time * clock.GRID.fps * 1e6) / 1e6
    const R = roomIsCarried(n, played) ? OLD : NOW
    R.roomLightSet(n, R === OLD ? played : n)
    const state = roomPosedAt(n, played, s.v?.[1] ?? 0, s.v?.slice(10, 10 + ROOM_IDS.length))
    // His shadow's four numbers stand after the fades, and only on a frame that has one.
    const sh = s.v?.slice(10 + ROOM_IDS.length) ?? []
    if (sh.length >= 4) state.shadow = { x: sh[0]!, y: sh[1]!, r: sh[2]!, dark: sh[3]! }
    const k = s.v?.[5] ?? 0
    if (state.rocks && k > 0 && (s.v?.[9] ?? 0) > 0) state.rocks = R.inSight(state.rocks, s.v!.slice(6, 9), s.v!.slice(2, 5))
    ;(o.userData.room as Room).pose(state, ctx.light)
    if (k > 0) ctx.light({ x: s.v![2]!, y: s.v![3]!, z: s.v![4]! + R.ROOM_HIS_LIGHT.lift, colour: [...R.ROOM_HIS_LIGHT.colour], power: R.ROOM_HIS_LIGHT.power * k, reach: R.ROOM_HIS_LIGHT.reach })
  },
  drop(o: THREE.Object3D): void {
    const room = o.userData.room as Room | undefined
    if (made === room) made = null
    room?.dispose()
  }
}
export const parts: Record<string, SlicedMaker> = { [ROOM_PART]: roomPart }
