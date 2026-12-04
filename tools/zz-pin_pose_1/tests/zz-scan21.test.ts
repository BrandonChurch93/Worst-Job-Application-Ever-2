import { test } from 'vitest'
import { lens } from '../src/scenes/pinball/s04/lens'
import { seatAt } from '../src/scenes/pinball/s04/hero'
import { atOf } from '../src/scenes/pinball/contract'
import { DOORWAY } from '../src/scenes/pinball/kit/lens/late'
type V = [number, number, number]
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a: V): V => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l] }
test('scan', () => {
  for (const n of [826, 832, 836, 838, 840, 842, 846, 850, 854, 857, 862, 868, 872, 874]) {
    const p: any = lens(atOf(n)); const eye = p.eye as V, f = unit(sub(p.target, eye)); const r = unit(cross([0, 0, 1], [-f[0], -f[1], -f[2]])); const h = cross([-f[0], -f[1], -f[2]], r)
    const pr = (P: V) => { const v = sub(P, eye); const z = dot(v, f); return [dot(v, r) / z, dot(v, h) / z] }
    const { seat, glass } = seatAt(n, eye) as any
    const g = pr(glass.at), t = pr([glass.at[0] + seat.tip[0] * 30, glass.at[1] + seat.tip[1] * 30, glass.at[2] + seat.tip[2] * 30])
    const door: V = [(DOORWAY[0] - 10) * 96, -DOORWAY[1] * 96, DOORWAY[2] * 96]
    const d = pr(door)
    const ang = (a: number[], b: number[]) => (Math.atan2(b[0]! - a[0]!, b[1]! - a[1]!) * 180) / Math.PI
    console.log(`s21 ${n} glass ${glass.at.map((x: number) => x.toFixed(0))} tipAngle ${ang(g, t).toFixed(0)} doorAngle ${ang(g, d).toFixed(0)} (degrees right of up on the screen) tip ${seat.tip.map((x: number) => x.toFixed(2))} doorScreen ${d.map((x) => x.toFixed(3))} heScreen ${g.map((x) => x.toFixed(3))}`)
  }
})
