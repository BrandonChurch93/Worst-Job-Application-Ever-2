import type { Shape } from '../../stage/types'
import { BALL, floorZ, tierAt, APRON_Y, TIER_Y } from '../../table/layout'
import { FIRE } from '../../table/fire'
import { heatOf, STRIKE } from './strikes'

// The scorch rings the page keeps: serial, second, x and y in balls for each. The newest strike is added when it is at full heat and in the frenzy.
export function burned(marks: number[] | undefined, ring: number[] | undefined): number[] {
  const was = marks ?? []
  if (!ring || ring.length < STRIKE.each) return was
  const i = ring.length - STRIKE.each
  if (ring[i + 4]! < 3 || heatOf(ring, i) < FIRE.heat) return was
  if (was.length > 0 && was[was.length - FIRE.each]! >= ring[i]!) return was
  return [...was.slice(Math.max(0, was.length - (FIRE.marks - 1) * FIRE.each)), ring[i]!, ring[i + 1]!, ring[i + 2]!, ring[i + 3]!]
}

// How strongly the ball burns, 0 to 1.
export function burning(marks: number[] | undefined, t: number): number {
  if (!marks || marks.length < FIRE.each) return 0
  const age = t - marks[marks.length - FIRE.each + 1]!
  if (age < 0 || age >= FIRE.seconds) return 0
  return Math.min(1, (FIRE.seconds - age) / FIRE.fall)
}

// The fire as shapes: one for the flame at the ball, whose `v` is how strongly it burns and the second, and one for each scorch ring, whose `v` is its age and serial.
export function fireShapes(marks: number[] | undefined, t: number, x: number, y: number, z: number): Shape[] {
  const out: Shape[] = []
  if (!marks) return out
  for (let i = 0; i + FIRE.each <= marks.length; i += FIRE.each) {
    const age = t - marks[i + 1]!
    if (age < 0) continue
    const my = Math.max(TIER_Y[0]!, Math.min(APRON_Y - 0.01, marks[i + 3]!))
    const mz = floorZ(tierAt(my)) * BALL
    out.push({ id: `burn.${marks[i]!}`, part: 'table-lights', kind: 'box', x: marks[i + 2]! * BALL, y: my * BALL, w: 0, h: 0, z0: mz, z1: mz, tone: 'light', v: [age, marks[i]!] })
  }
  const level = burning(marks, t)
  if (level > 0) out.push({ id: 'show.fire', part: 'table-lights', kind: 'box', x: x * BALL, y: y * BALL, w: 0, h: 0, z0: z, z1: z, tone: 'light', v: [level, t] })
  return out
}
