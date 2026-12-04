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
// THE CAP'S WAY IS KEPT CLEAR. On 54.1 the hull bursts and the cap is thrown from the machine's last place (the boss's table of record, v5: (1800,481)) back toward (960,650).
// Five pieces of the old film's last spray leave the floor 58 pixels from that place on the same frame and fly across it (MEASURED, 4:40 AM MT, December 4: three of them pass
// within 15 pixels of the cap's middle six frames on, if the cap goes straight in time). The sheet critic on the join, 54.1: "a dark plate lies over the lower right third of the
// tilted cap"; the director, 4:30 AM MT: "If it is one of your slabs, move it off the cap's path". So a far-end piece of the last spray that leaves the floor within CAP_CLEAR
// pixels of CAP_FROM flies one beat later, on CAP_HIT, when the cap has gone: its flight and where it comes to lie are the old film's still.
export const CAP_FROM = [1800, 481] as const
export const CAP_CLEAR = 120
export const CAP_HIT = '54.2'
export const capClear = (): { at: typeof CAP_FROM; clear: number; after: number } => ({ at: CAP_FROM, clear: CAP_CLEAR, after: secondsOf(CAP_HIT) - secondsOf(BURST_HITS[0]) })
export const lastBeam = (): { burstsAt: number[]; after: number[]; far: number[]; carry: typeof MACHINE_CARRY; stone: 'side'; cap: ReturnType<typeof capClear> } => ({ burstsAt: burstsAt(), after: burstsAfter(), far: farAfter(), carry: MACHINE_CARRY, stone: 'side', cap: capClear() })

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
