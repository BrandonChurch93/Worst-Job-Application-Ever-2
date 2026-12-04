// The wreck's kit of the fight scene (the wreck helper's file): the one shape the wreck layer puts on the draw list, and the maker that makes it real.
// The eight wreck cells are thin: each pushes wreckShape(at.n). What breaks and when is in wreck-ledger.ts, the state of a frame in wreck-layer.ts, the body in wreck-body.ts.
import * as THREE from 'three'
import { makeKit } from '../../../arena/props'
import { config } from '../../../config'
import type { PartMaker } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { GRID, exact } from '../clock'
import { makeWreckBody, type WreckBody } from './wreck-body'
import { packState, unpackState, wreckStateAt, type WreckState } from './wreck-layer'
import { SETTLED } from './wreck-ledger'

export const PART = 'fight-wreck'

// Seconds of the scene (its acted frame over its rate) and the seconds of a place in the track on the same line: frames come from the clock alone.
const secondsOf = (place: string): number => exact(place) / GRID.fps
export const wreckStateOn = (n: number): WreckState => wreckStateAt(n / GRID.fps, secondsOf)

// The wreck of the acted frame `n` as one shape: an anchor over the whole page, with the state as its numbers. The last number: 1 from the place the wreck is settled.
export function wreckShape(n: number): Shape {
  return { id: PART, part: PART, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v: [n >= exact(SETTLED) ? 1 : 0, ...packState(wreckStateOn(n))] }
}

// FIRST PASS: the floor lies at rest under the wreck until the wreck is settled (no slab heaves in the blocking); from then the old film's own slab table, as the first fixed frame has it.
// The room's own nine matrices take this place when the room's kit is in the scene.
const AT_REST: readonly THREE.Matrix4[] = Array.from({ length: 9 }, () => new THREE.Matrix4())

const maker: PartMaker = {
  key: (s) => (s.kind === 'anchor' ? PART : ''),
  make(): THREE.Object3D {
    const root = new THREE.Group()
    root.name = PART
    // FIRST PASS: a kit of its own (the old arena's stuff, made new). The room's kit takes its place when the room's kit file is in the scene.
    root.userData.wreck = makeWreckBody(config.seed, makeKit(), root, { sweep: 'left-first' })
    return root
  },
  pose(o, s): void {
    const body = o.userData.wreck as WreckBody, v = s.v
    if (!v || v.length < 3) { o.visible = false; return }
    o.visible = true
    body.pose(unpackState(v.slice(1)), { slabs: v[0] ? null : AT_REST })
  },
  drop(o): void { (o.userData.wreck as WreckBody | undefined)?.dispose() }
}

export const parts: Record<string, PartMaker> = { [PART]: maker }
