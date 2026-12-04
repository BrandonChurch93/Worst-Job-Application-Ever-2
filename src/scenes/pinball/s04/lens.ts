// TRIAL LENS (pin_table_lights's trial tree only; never pushed).
import type { Lens } from '../contract'
import { at as frame } from '../clock'
import { toWorld } from '../../../stage/camera'
import { BALL } from '../../../table/layout'
import type { CameraPose } from '../../../stage/types'
type V3 = [number, number, number]
const px = (v: number): number => v * BALL
const look = (eye: V3, at: V3, fov = 35): CameraPose => ({ eye: toWorld(px(eye[0]), px(eye[1]), px(eye[2])), target: toWorld(px(at[0]), px(at[1]), px(at[2])), up: [0, 0, 1], fov })
const C = look([10, 60, 9], [10, 31, -2], 40)
const O = look([10, 44, 7], [10, 31, -2.5], 42)
const S = look([10, 57, 6], [9.5, 43, -3], 42)
const H = look([9.5, 31, 3], [9.5, 19, 0], 40)
void C; void O; void S; void H; void frame
export const lens: Lens = (a) => (a.n >= frame('heRolls') && a.n < frame('doorLit') ? S : C)
