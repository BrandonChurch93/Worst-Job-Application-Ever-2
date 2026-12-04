// The wreck's kit of the fight scene (the wreck helper's file): the one shape the wreck layer puts on the draw list, and the maker that makes it real.
// The eight wreck cells are thin: each pushes wreckShape(at.n). What breaks and when is in wreck-ledger.ts, the state of a frame in wreck-layer.ts, the body in wreck-body.ts.
import * as THREE from 'three'
import { makeKit, type Kit } from '../../../arena/props'
import { config } from '../../../config'
import type { PartMaker } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { GRID, exact } from '../clock'
import { makeWreckBody, type WreckBody } from './wreck-body'
import { BURST_HITS, floorFrameAt, packState, unpackState, wreckStateAt, type WreckState } from './wreck-layer'
import { SETTLED } from './wreck-ledger'

export const PART = 'fight-wreck'

// Seconds of the scene (its acted frame over its rate) and the seconds of a place in the track on the same line: frames come from the clock alone.
const secondsOf = (place: string): number => exact(place) / GRID.fps
export const wreckStateOn = (n: number): WreckState => wreckStateAt(n / GRID.fps, secondsOf)

// The floor's frame on each of the five bursts under the last beam: given to the body once, when it is made.
export const burstsAt = (): number[] => BURST_HITS.map((at) => floorFrameAt(secondsOf(at), secondsOf))
// The seconds of each of those hits after the first, and the line the blast carries the machine along from the first hit to the second (the boss's table of record,
// machine-places-v5: (870,665) on 52.1, (1700,501) on 52.4). Each thrown piece of the floor flies on one of the five hits, by where it leaves the floor (wreck-body.ts).
export const burstsAfter = (): number[] => BURST_HITS.map((at) => secondsOf(at) - secondsOf(BURST_HITS[0]))
export const MACHINE_CARRY = { from: [870, 665], to: [1700, 501] } as const
// At the far end, where the machine stands from 52.4: the pieces of the five old sprays that leave the floor there fly on its breaks of 52.4, 53.1 and 53.2 (the third old
// spray and the fourth together) and as its hull bursts on 54.1, in the old order. (Until the director's polish order 7 the fourth flew on 53.3, as the legs go: that is no
// beat of the five, and it left no stillness before 54.1.)
export const FAR_HITS = ['52.4', '53.1', '53.2', '53.2', '54.1'] as const
export const farAfter = (): number[] => FAR_HITS.map((at) => secondsOf(at) - secondsOf(BURST_HITS[0]))
// THE CAP'S WAY IS KEPT CLEAR, AND PIECES KEEP FALLING. On 54.1 the hull bursts and the cap is thrown from the machine's last place (the boss's table of record, v5:
// (1800,481)) back toward (960,650). Five pieces of the old film's last spray, its tall stones, leave the floor 58 pixels from that place on the same frame and fly across
// the cap's lower left edge through the lens of 54.1 (MEASURED by rays, 5:00 AM MT, December 4, lens row FI-09 of the camera's d2937631). The director, 4:47 AM MT: they
// stay on 54.1, the break keeps its tall burst on the beat, and they leave the floor about 100 pixels behind the machine as the lens sees it, clear of the cap's way; no
// sixth throw on 54.2. And his polish order 8, point 4, 5:16 AM MT: pieces keep falling through 54.3 and 54.4, no frame of those two beats equal to the one before.
// So a far-end piece of the last spray that leaves the floor within CAP_CLEAR pixels of CAP_FROM leaves it on 54.1 from its old place moved by CAP_BEHIND, which takes
// the five from (1743,494) to (1857,399): 100 pixels behind the machine's last place along FI-09's line of sight on the floor (az -125 degrees: 0.574 right, 0.819 up the
// page), beside what is left of pillar 5 and not in it. Each flies one high arc to where the old film lays it, under CAP_FALL (the cap's own arc, 300 high from 54.1 to
// 55.1, falls at 0.185 pixels a frame a frame): one comes down on each of CAP_LANDS, the one that lies nearest the bottom of the page first, the two that lie up the page
// beyond pillar 5 last and so highest over it.
export const CAP_FROM = [1800, 481] as const
export const CAP_CLEAR = 120
export const CAP_BEHIND = [114, -95] as const
export const CAP_FALL = 0.2
export const CAP_LANDS = ['54.3', '54.3+', '54.4', '54.4+', '55.1'] as const
export const capClear = (): { at: typeof CAP_FROM; clear: number; high: { from: typeof CAP_BEHIND; fall: number; lands: number[] } } => ({ at: CAP_FROM, clear: CAP_CLEAR, high: { from: CAP_BEHIND, fall: CAP_FALL, lands: CAP_LANDS.map((at) => secondsOf(at) - secondsOf(BURST_HITS[0])) } })
// KEPT ASIDE, OFF (f4c0423c's way, in case the lens of 54.1 changes): the same pieces fly one beat later, on CAP_HIT, when the cap has gone, on the old film's own way.
// It makes 54.2 a sixth time stones leave the floor. Asked for by name: makeWreckBody(..., { ...lastBeam(), cap: capLater() }).
export const CAP_HIT = '54.2'
export const capLater = (): { at: typeof CAP_FROM; clear: number; after: number } => ({ at: CAP_FROM, clear: CAP_CLEAR, after: secondsOf(CAP_HIT) - secondsOf(BURST_HITS[0]) })
// THE DUSK ON THE BROKEN PIECES. The old film's dusk falls at its power-up, which the floor's clock reaches on 23.3+. The lifted pieces of the top-left slab stand right
// behind him in the power-up's lens and read pale (acting, SEEN on six stills; the director, 5:09 AM MT, December 4: darker in the dusk, they take the dusk from 23.1; they
// do not lie flatter). The floor's frame of DUSK_HIT:
export const DUSK_HIT = '23.1'
export const duskFrom = (): { from: number } => ({ from: floorFrameAt(secondsOf(DUSK_HIT), secondsOf) })
// THE DUST OF EACH OLD BURST RISES WHERE AND WHEN ITS STONES FLY: by its place, on the same hit as a piece leaving the floor there (near the machine's first place on 52.1,
// further along the furrow on 52.4, at the far end on the far hit of its old burst). The floor's frame of each far hit:
export const farAt = (): number[] => FAR_HITS.map((at) => floorFrameAt(secondsOf(at), secondsOf))
export const lastBeam = (): { burstsAt: number[]; after: number[]; far: number[]; carry: typeof MACHINE_CARRY; stone: 'side'; cap: ReturnType<typeof capClear>; dust: { far: number[] }; dusk: ReturnType<typeof duskFrom> } => ({ burstsAt: burstsAt(), after: burstsAfter(), far: farAfter(), carry: MACHINE_CARRY, stone: 'side', cap: capClear(), dust: { far: farAt() }, dusk: duskFrom() })

// The wreck of the acted frame `n` as one shape: an anchor over the whole page, with the state as its numbers. The last number: 1 from the place the wreck is settled.
export function wreckShape(n: number): Shape {
  return { id: PART, part: PART, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v: [n >= exact(SETTLED) ? 1 : 0, ...packState(wreckStateOn(n))] }
}

// FIRST PASS: the floor lies at rest under the wreck until the wreck is settled (no slab heaves in the blocking); from then the old film's own slab table, as the first fixed frame has it.
// The room's own nine matrices take this place when the room's kit is in the scene.
const AT_REST: readonly THREE.Matrix4[] = Array.from({ length: 9 }, () => new THREE.Matrix4())

// THE ROOM, when it is in the scene. Whoever joins the layers hands the wreck a way to read the room as last made (the arena helper's roomMade() fits as it is): from then the wreck
// wears the room's stuff if the room is made before it, and on EVERY frame rides the room's nine slab places as last posed, so that room and wreck move as one, to the last frame.
// Not called: the first pass above. It is a wire, set once when the scene is put together, and holds nothing of a frame.
export interface WreckRoom { kit: Kit; slabs: readonly THREE.Matrix4[] }
let room: () => WreckRoom | null = () => null
export const wreckRoomIs = (read: (() => WreckRoom | null) | null): void => { room = read ?? (() => null) }

const maker: PartMaker = {
  key: (s) => (s.kind === 'anchor' ? PART : ''),
  make(): THREE.Object3D {
    const root = new THREE.Group()
    root.name = PART
    // FIRST PASS: a kit of its own (the old arena's stuff, made new). The room's kit takes its place when the room's kit file is in the scene.
    root.userData.wreck = makeWreckBody(config.seed, room()?.kit ?? makeKit(), root, { sweep: 'left-first', ...lastBeam() })
    return root
  },
  pose(o, s): void {
    const body = o.userData.wreck as WreckBody, v = s.v
    if (!v || v.length < 3) { o.visible = false; return }
    o.visible = true
    body.pose(unpackState(v.slice(1)), { slabs: room()?.slabs ?? (v[0] ? null : AT_REST) })
  },
  drop(o): void { (o.userData.wreck as WreckBody | undefined)?.dispose() }
}

export const parts: Record<string, PartMaker> = { [PART]: maker }
