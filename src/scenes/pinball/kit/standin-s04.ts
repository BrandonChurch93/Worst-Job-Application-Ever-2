// STAND-INS (pin_s04) for what sequence 4 waits for: the table (the pinball builder's kit), the arrow's poses in the ball (the pose builders' acts),
// the effects (the effects helper's fire, ring and lamps) and the lens (pin_lens's views). Rough on purpose: each has the name its real part is asked by,
// so a cell changes one import when the real part lands. Every function here is a plain function of what it is handed: no memory.
import * as THREE from 'three'
import { restPose, type CursorPose } from '../../../cursor/body'
import type { PartMaker } from '../../../real/types'
import { block } from '../../../shell/metrics'
import { words } from '../../../shell/words'
import { toWorld } from '../../../stage/camera'
import type { CameraPose, DrawList, Shape, Tone } from '../../../stage/types'
import { DOORS, fixedShapes, movingShapes } from '../../../table/draw'
import { APRON_Y, BALL, FLIP, FLIP_REACH, MID, TIER_Y, floorZ, table } from '../../../table/layout'
import type { Machine } from '../../../table/physics'

export const px = (v: number): number => v * BALL
// The stand-in's own part: plain unlit discs and slabs in the tone's colour, so that a stand-in effect is seen. The effects helper's parts replace it.
const PART = 'pinball-standin-s04'
const COLOUR: Record<string, number> = { accent: 0xff8a1e, danger: 0xff2a08, light: 0xfff2d0, paper: 0xb8a070, dark: 0x0a0a0c }
export const parts: Record<string, PartMaker> = {
  [PART]: {
    key: (s) => `${s.kind}|${Math.round(s.w * 2)}|${Math.round(s.h * 2)}|${Math.round((s.z1 - s.z0) * 2)}|${s.tone}`,
    make: (s) => {
      const tall = Math.max(1, s.z1 - s.z0)
      const g = s.kind === 'disc' ? new THREE.CylinderGeometry(s.w / 2, s.w / 2, tall, 20).rotateX(Math.PI / 2) : new THREE.BoxGeometry(s.w, s.h, tall)
      g.translate(0, 0, tall / 2)
      return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: COLOUR[s.tone] ?? 0xff00ff, toneMapped: false }))
    },
    drop: (o) => { const m = o as THREE.Mesh; m.geometry.dispose(); (m.material as THREE.Material).dispose() }
  }
}
export const Y0 = TIER_Y[0]!
export const Y2 = TIER_Y[2]!
export const F2 = floorZ(2)
export type V3 = [number, number, number]

// A lens from a place to a place, both in balls (x across, y down the page, z up).
export const look = (eye: V3, at: V3, fov = 35): CameraPose => ({ eye: toWorld(px(eye[0]), px(eye[1]), px(eye[2])), target: toWorld(px(at[0]), px(at[1]), px(at[2])), up: [0, 0, 1], fov })
export const mixLens = (a: CameraPose, b: CameraPose, u: number): CameraPose => {
  const m = (p: number, q: number): number => p + (q - p) * u
  return { eye: [m(a.eye[0], b.eye[0]), m(a.eye[1], b.eye[1]), m(a.eye[2], b.eye[2])], target: [m(a.target[0], b.target[0]), m(a.target[1], b.target[1]), m(a.target[2], b.target[2])], up: [0, 0, 1], fov: m(a.fov, b.fov) }
}

// THE TABLE on a frame, as the sequence's machine file asks for it.
export interface TableLook {
  // The general lamps of the three boards, 0 to 1 each, and the room's own light on the table, 0 to 1.
  lamps: [number, number, number]
  room: number
  // The right Street flipper in degrees (25 hanging), the firehouse's doors 0 shut to 1 open.
  flipper5: number
  fireDoors: number
  // The light of the Unemployment Office plate, 0 to 1 and over 1 at a flash; the lamp over HQ's door, 0 to 1 (red).
  plate: number
  hqLamp: number
}
const disc = (id: string, c: V3, r: number, tone: Tone, h = 0.02): Shape => ({ id, part: PART, kind: 'disc', x: px(c[0] - r), y: px(c[1] - r), w: px(2 * r), h: px(2 * r), z0: px(c[2]), z1: px(c[2] + h), tone })
const slab = (id: string, c: V3, w: number, d: number, h: number, tone: Tone, rot = 0): Shape => ({ id, part: PART, kind: 'box', x: px(c[0] - w / 2), y: px(c[1] - d / 2), w: px(w), h: px(d), z0: px(c[2]), z1: px(c[2] + h), tone, rot })
const SIGN = { turn: 0.5235987755982988, cos: 0.8660254037844387, sin: 0.5, inset: 8, lift: 6, px: 32 }
const signOf = (id: string): Shape => {
  const m = table.models.find((x) => x.id === id)!
  const type = { font: 'inter-600', px: m.signPx ?? SIGN.px, align: 'centre' as const, wrap: px(m.signAt ? m.signAt[1] : m.box[2]) - 6 }
  const b = block(type.font, words(m.sign!, ''), type.px, type.wrap)
  const foot = px(m.box[1] + m.box[3]) - SIGN.inset
  const z = px(floorZ(m.tier) + (m.base ?? 0) + m.h) + SIGN.lift + (b.height / 2) * SIGN.sin
  return { id: `sign.${m.id}`, part: m.part, kind: 'text', x: px(m.box[0] + (m.signAt ? m.signAt[0] : m.box[2] / 2)) - b.width / 2, y: foot - (b.height / 2) * SIGN.cos - b.height / 2, w: b.width, h: b.height, z0: z, z1: z, tone: 'ink', words: m.sign!, type, turnX: SIGN.turn }
}
// Where the sign You're Fired stands: its middle and its half sizes, in balls.
export const firedSign = (): { c: V3; w: number; h: number } => {
  const s = signOf('street.firehouse')
  return { c: [(s.x + s.w / 2) / BALL, (s.y + s.h / 2) / BALL, s.z0 / BALL], w: s.w / BALL / 2 + 0.12, h: s.h / BALL / 2 + 0.1 }
}
export const platePlace: V3 = [MID, APRON_Y + 0.5, floorZ(2) - 0.9]
export const hqDoor: V3 = [MID, Y0 + DOORS.y, floorZ(0) + DOORS.h + 0.25]
export const tableShapes = (out: DrawList, t: TableLook): void => {
  const fake = {
    balls: [],
    on: {}, down: [], gate: [true, true, true], live: false, taken: -1, mom: false,
    since: () => 9,
    flipperAngle: (side: string) => (side === 'right' ? t.flipper5 : FLIP.rest)
  } as unknown as Machine
  for (const s of fixedShapes()) out.push(s)
  for (const s of movingShapes(fake, table.inserts.map(() => false), false, t.lamps, 0, true, t.room)) {
    // Only the Street's right flipper moves in the take: the other boards' right flippers hang.
    if (s.id.startsWith('flipper.') && !s.id.startsWith('flipper.street.') && s.id.endsWith('.right')) {
      const f = table.flippers.find((x) => `flipper.${x.id}` === s.id)!
      const a = (FLIP.rest * Math.PI) / 180, tip = [f.pivot[0] - FLIP_REACH * Math.cos(a), f.pivot[1] + FLIP_REACH * Math.sin(a)], len = Math.hypot(tip[0]! - f.pivot[0], tip[1]! - f.pivot[1])
      out.push({ ...s, x: px((f.pivot[0] + tip[0]!) / 2 - len / 2), y: px((f.pivot[1] + tip[1]!) / 2) - s.h / 2, rot: Math.atan2(tip[1]! - f.pivot[1], tip[0]! - f.pivot[0]), v: [a] })
    } else out.push(s)
  }
  for (const m of table.models) if (m.sign && m.tier === 2) out.push(signOf(m.id))
  // The firehouse's doors: two leaves at the bay's mouth, each swung on its outer edge.
  const fh = table.models.find((x) => x.id === 'street.firehouse')!
  const bay = (fh as unknown as { bay: [number, number, number] }).bay, front = fh.box[1] + fh.box[3], leaf = (bay[1] - bay[0]) / 2, turn = t.fireDoors * 1.35
  for (const side of [0, 1]) {
    const hinge = side === 0 ? bay[0] : bay[1], dir = side === 0 ? 1 : -1
    out.push(slab(`standin.firedoor.${side}`, [hinge + (dir * leaf * Math.cos(turn)) / 2, front + 0.03 + (leaf * Math.sin(turn)) / 2, F2], leaf, 0.06, bay[2] + 0.35, 'dark', dir * turn))
  }
  // The Unemployment Office plate (the drain's own label) and its light: a new light, a stand-in slab of light under the words.
  const type = { font: 'inter-600', px: 22, align: 'centre' as const }
  const b = block(type.font, words('copy:step3.table.buildings.drain', ''), type.px)
  const pz = px(platePlace[2]) + 7
  if (t.plate > 0) out.push(slab('standin.plate.light', [platePlace[0], platePlace[1], platePlace[2]], (b.width + 60 * Math.min(1.6, t.plate)) / BALL, (b.height + 30 * Math.min(1.6, t.plate)) / BALL, 0.05, t.plate > 1 ? 'light' : 'paper'))
  out.push({ id: 'drain-label', part: 'table-frame', kind: 'text', x: px(platePlace[0]) - b.width / 2, y: px(platePlace[1]) - b.height / 2, w: b.width, h: b.height, z0: pz, z1: pz, tone: 'ink', words: 'copy:step3.table.buildings.drain', type })
  if (t.hqLamp > 0) out.push(disc('standin.hq.lamp', hqDoor, 0.28 + 0.2 * t.hqLamp, 'danger', 0.3))
}

// THE BALLS: his, the clear one, shut round him; a steel ball, cold. Places in balls.
export const clearBall = (b: { x: number; y: number; z: number }): Shape => ({ id: 'ball.clear', part: 'clear-ball', kind: 'ball', x: px(b.x - 0.5), y: px(b.y - 0.5), w: BALL, h: BALL, z0: px(b.z), z1: px(b.z) + BALL, tone: 'glass', v: [1, 9, 0, 0, 0, 9] })
export const steelBall = (i: number, b: { x: number; y: number; z: number }): Shape => ({ id: `ball.steel.${i}`, part: 'table-hardware', kind: 'ball', x: px(b.x - 0.5), y: px(b.y - 0.5), w: BALL, h: BALL, z0: px(b.z), z1: px(b.z) + BALL, tone: 'metal' })

// THE ARROW IN THE BALL. An act of the pose sheet (pose2.txt) by its number, where its tip points on the table (an angle in the page, 0 to the right,
// a quarter turn down the page) and how far the act has run, 0 to 1. Stand-in: the approved outline, turned, never scaled; the pose builders' acts replace it.
export interface Act { act: 1 | 4 | 5 | 6 | 7 | 8 | 'flat' | 'coal'; point: number; u: number; back?: number }
const TIP = -Math.PI * 0.75
export const arrowInBall = (ball: { x: number; y: number; z: number }, a: Act): CursorPose => {
  const back = a.act === 8 ? 0.22 * (a.back ?? 0) : 0
  const x = ball.x - back * Math.cos(a.point), y = ball.y - back * Math.sin(a.point)
  const acting = a.act === 7 || a.act === 'flat' ? 'scared' : a.act === 'coal' ? 'nervous' : 'plain'
  const shake = a.act === 7 ? 0.5 * Math.sin(a.u * 9) * (1 - a.u) : 0
  return restPose(px(x), px(y), { z: px(ball.z), inBall: true, taken: true, centred: true, acting, lean: 0, spin: a.point - TIP + shake })
}

// THE EFFECTS, each asked by name with its numbers; the effects helper's calls take their place.
export interface Fx { name: 'fire' | 'coal' | 'jet' | 'crown' | 'ring.sign' | 'ring.flipper' | 'sign.fire' | 'wire.glow' | 'burst.sign'; at: V3; v: number[]; trail?: V3[] }
export const fxShapes = (out: DrawList, f: Fx, i: number): void => {
  const id = `standin.fx.${f.name}.${i}`
  if (f.name === 'fire' || f.name === 'jet' || f.name === 'wire.glow') {
    const tone: Tone = f.name === 'wire.glow' ? 'accent' : 'danger'
    ;(f.trail ?? []).forEach((p, k, all) => out.push(disc(`${id}.${k}`, [p[0], p[1], p[2] + (f.name === 'wire.glow' ? 0 : 0.3)], (f.v[0] ?? 0.4) * (1 - (0.8 * k) / all.length), k % 3 === 0 && f.name !== 'wire.glow' ? 'accent' : tone, f.name === 'wire.glow' ? 0.04 : 0.3)))
  } else if (f.name === 'coal') out.push(disc(id, [f.at[0], f.at[1], f.at[2] + 0.3], 0.16 + 0.2 * (f.v[0] ?? 0), 'danger', 0.3))
  else if (f.name === 'crown') for (let k = 0; k < 7; k++) { const a = (k / 7) * 2 * Math.PI + (f.v[1] ?? 0); out.push(disc(`${id}.${k}`, [f.at[0] + 0.5 * Math.cos(a), f.at[1] + 0.5 * Math.sin(a), f.at[2] + 0.85], 0.07 + 0.14 * (f.v[0] ?? 0), k % 2 ? 'accent' : 'danger', 0.25 + 0.5 * (f.v[0] ?? 0))) }
  else if (f.name === 'ring.sign' || f.name === 'burst.sign') {
    const w = f.v[0]!, h = f.v[1]!, grow = f.v[2] ?? 0, t = 0.05
    out.push(slab(`${id}.t`, [f.at[0], f.at[1] - h - grow, f.at[2]], 2 * (w + grow), t, 0.03, 'accent'), slab(`${id}.b`, [f.at[0], f.at[1] + h + grow, f.at[2]], 2 * (w + grow), t, 0.03, 'accent'))
    out.push(slab(`${id}.l`, [f.at[0] - w - grow, f.at[1], f.at[2]], t, 2 * (h + grow), 0.03, 'accent'), slab(`${id}.r`, [f.at[0] + w + grow, f.at[1], f.at[2]], t, 2 * (h + grow), 0.03, 'accent'))
  } else if (f.name === 'ring.flipper') {
    // A thin outline round the flipper, at its top face: two long sides and two ends.
    const a = (f.v[0]! * Math.PI) / 180, ux = -Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux, half = FLIP_REACH / 2 + 0.3, wide = 0.5, t = 0.05, z = f.at[2] + 0.47
    const mid: V3 = [f.at[0] + ux * (FLIP_REACH / 2), f.at[1] + uy * (FLIP_REACH / 2), z], rot = Math.atan2(uy, ux)
    for (const s of [-1, 1]) {
      out.push(slab(`${id}.side.${s}`, [mid[0] + vx * wide * s, mid[1] + vy * wide * s, z], 2 * half, t, 0.02, 'accent', rot))
      out.push(slab(`${id}.end.${s}`, [mid[0] + ux * half * s, mid[1] + uy * half * s, z], t, 2 * wide, 0.02, 'accent', rot))
    }
  } else if (f.name === 'sign.fire') for (let k = 0; k < 9; k++) { const u = (k + 0.5) / 9, flick = 0.5 + 0.5 * Math.sin(f.v[2]! * 1.7 + k * 2.4); out.push(disc(`${id}.${k}`, [f.at[0] - f.v[0]! + 2 * f.v[0]! * u, f.at[1] - 0.1, f.at[2] + 0.1], 0.1 + 0.12 * flick, k % 2 ? 'accent' : 'danger', 0.3 + 0.7 * flick * (f.v[3] ?? 1))) }
}
