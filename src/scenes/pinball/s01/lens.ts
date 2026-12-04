// TRIAL LENS (pin_table_lights's trial tree only; never pushed into a cell): pin_lens's lens, and on some frames a view of my own to set a light's look.
import type { Lens } from '../contract'
import { lensAt } from '../kit/lens'
import { toWorld } from '../../../stage/camera'
import { BALL } from '../../../table/layout'
import type { CameraPose } from '../../../stage/types'
type V3 = [number, number, number]
const px = (v: number): number => v * BALL
const look = (eye: V3, at: V3, fov = 35): CameraPose => ({ eye: toWorld(px(eye[0]), px(eye[1]), px(eye[2])), target: toWorld(px(at[0]), px(at[1]), px(at[2])), up: [0, 0, 1], fov })
const A = look([14.5, 54.5, 1.5], [12.5, 48.2, -3], 38)
const B = look([14.2, 53.5, 0.5], [17.2, 48.0, -3], 38)
const D = look([13.5, 57.5, 3.5], [13.5, 47.5, -3], 42)
const C = look([10, 60, 9], [10, 31, -2], 40)
const MINE: Record<number, CameraPose> = {}
export const lens: Lens = (at) => MINE[Math.floor(at.n)] ?? lensAt(at.n)
