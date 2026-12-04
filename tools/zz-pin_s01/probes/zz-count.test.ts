import { test } from 'vitest'
import { seatAt } from '../src/scenes/pinball/s01/hero'
import { glassOf } from '../src/scenes/pinball/kit/poses-2'
import { ballAt } from '../src/scenes/pinball/kit/path'
import * as seat from '../src/scenes/pinball/kit/seat'
import { project } from '../src/stage/camera'
import { lens } from '../src/scenes/pinball/s01/lens'
import { at } from '../src/scenes/pinball/clock'
test('count', () => {
  const last = at('s02')
  const runs: Record<string, number[]> = { out: [], cut: [], small: [], edgeOn: [], jump: [] }
  let prev: readonly [number, number, number] | null = null
  const sizes: string[] = []
  for (let n = 0; n < last; n++) {
    const a: any = { n, seq: 1, local: n, frames: last, u: n / last, seconds: n / 60 }
    const pose = lens(a)
    const g = glassOf(ballAt(n))
    const p = project(pose, g.at as any)
    const r = p.pxPerUnit * seat.ROOM.ball / 2
    const inside = p.depth > 0 && p.x >= 0 && p.x <= 1920 && p.y >= 0 && p.y <= 1080
    if (!inside) runs.out!.push(n)
    else if (p.x - r < 0 || p.x + r > 1920 || p.y - r < 0 || p.y + r > 1080) runs.cut!.push(n)
    if (inside && (2 * r) / 1080 < 0.125) runs.small!.push(n)
    const s = seatAt(n, pose.eye as any)
    const shown = (seat as any).shown ? (seat as any).shown(s, g, pose.eye) : Math.abs(seat.dot(seat.unit(s.face), seat.unit(seat.sub(pose.eye as any, g.at))))
    if (shown < 0.5) runs.edgeOn!.push(n)
    if (prev) { const d = Math.acos(Math.max(-1, Math.min(1, seat.dot(seat.unit(prev), seat.unit(s.tip))))) * 180 / Math.PI; if (d > 50) runs.jump!.push(n) }
    prev = s.tip
    if (n % 10 === 0 || n === last - 1) sizes.push(`${n}:${((2 * r) / 1080).toFixed(2)}@${Math.round(p.x / 19.2)},${Math.round(p.y / 10.8)} sh ${shown.toFixed(2)}`)
  }
  const spans = (v: number[]): string => { const o: string[] = []; let s = -9, e = -9; for (const x of v) { if (x === e + 1) e = x; else { if (s >= 0) o.push(s === e ? `${s}` : `${s}-${e}`); s = e = x } } if (s >= 0) o.push(s === e ? `${s}` : `${s}-${e}`); return `${v.length}: ${o.join(' ')}` }
  for (const k of Object.keys(runs)) console.log(k, spans(runs[k]!))
  console.log(sizes.join(' | '))
})
