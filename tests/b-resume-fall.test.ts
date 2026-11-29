import { beforeAll, describe, expect, it } from 'vitest'
import type { DrawList, Shape } from '../src/stage/types'
import { visit } from './polish-tug2-run'
import { film } from './polish-tug3-run'

// What this work holds, in frames of 60 a second, page pixels and degrees of the arrow's drawn angle.
const HOLD = {
  // A strip that grows shorter, once it has lost `lost` px of its length, goes down the page by at least `drift` px on that frame; the strips start on at least `starts` different frames; the last is gone within `gone` frames of the first move; the lowest middle goes at least `way` px down.
  drift: 0.3, lost: 0.5, starts: 5, gone: 62, way: 40,
  // The cue: this many frames before the arms come out, on each of which the swing laid over the arrow's angle is at least `cue` degrees from where it stood `before` frames earlier, with no arm out; on the frame of the arms it is within `back` of where it stood.
  frames: [4, 6] as [number, number], cue: 3, back: 0.5, before: 9
}

interface Row { frame: number; angle: number; arms: boolean; events: string[]; strips: Shape[] }
const deg = (r: number): number => (r * 180) / Math.PI
const stripsOf = (list: DrawList): Shape[] => list.filter((x) => x.id.startsWith('strip-'))

let live: Row[] = []
let shot: Row[] = []
beforeAll(() => {
  live = visit('visitor').map((r) => ({ frame: r.i, angle: deg(r.pose.spin), arms: r.pose.arms, events: r.events, strips: r.strips }))
  shot = film().map((r) => ({ frame: r.frame, angle: deg(r.pose.spin), arms: r.pose.arms, events: r.events, strips: stripsOf(r.list) }))
}, 240000)

for (const who of ['the live site', 'the film'] as const) {
  describe(`the strips after the arrow is whole again, on ${who}`, () => {
    const rows = (): Row[] => (who === 'the film' ? shot : live)
    const fall = (): { from: number; to: number } => {
      const all = rows()
      const zip = all.findIndex((r) => r.events.includes('strips-zip'))
      expect(zip).toBeGreaterThan(0)
      let from = -1
      for (let n = zip + 1; n < all.length && from < 0; n++) {
        const was = new Map(all[n - 1]!.strips.map((x) => [x.id, x]))
        if (all[n]!.strips.some((x) => was.has(x.id) && x.h < was.get(x.id)!.h - 1e-6)) from = n
      }
      expect(from).toBeGreaterThan(zip)
      let to = from
      while (to < all.length && all[to]!.strips.length > 0) to++
      return { from, to }
    }

    it('never leaves a strip to grow shorter where it lies: each goes down the page while it goes', () => {
      const all = rows()
      const { from, to } = fall()
      const still: string[] = []
      const whole = new Map(all[from - 1]!.strips.map((x) => [x.id, x.h]))
      for (let n = from; n < to; n++) {
        const was = new Map(all[n - 1]!.strips.map((x) => [x.id, x]))
        for (const x of all[n]!.strips) {
          const b = was.get(x.id)
          if (!b || x.h >= b.h - 1e-6 || (whole.get(x.id) ?? x.h) - x.h < HOLD.lost) continue
          const moved = x.y + x.h / 2 - (b.y + b.h / 2)
          if (moved < HOLD.drift) still.push(`${all[n]!.frame} ${x.id}: ${moved.toFixed(2)}`)
        }
      }
      expect(still).toEqual([])
    })

    it('starts the strips on different frames, takes them a way down and has them all gone in a second', () => {
      const all = rows()
      const { from, to } = fall()
      expect(to).toBeLessThan(all.length)
      expect(to - from).toBeLessThanOrEqual(HOLD.gone)
      const first = new Map<string, number>()
      const rest = new Map(all[from - 1]!.strips.map((x) => [x.id, x.y + x.h / 2]))
      let way = 0
      for (let n = from; n < to; n++) {
        const was = new Map(all[n - 1]!.strips.map((x) => [x.id, x]))
        for (const x of all[n]!.strips) {
          const b = was.get(x.id)
          if (b && x.h < b.h - 1e-6 && !first.has(x.id)) first.set(x.id, n)
          way = Math.max(way, x.y + x.h / 2 - (rest.get(x.id) ?? x.y + x.h / 2))
        }
      }
      expect(first.size).toBe(all[from - 1]!.strips.length)
      expect(new Set(first.values()).size).toBeGreaterThanOrEqual(HOLD.starts)
      expect(way).toBeGreaterThanOrEqual(HOLD.way)
      console.log(`${who}: the strips go from frame ${all[from]!.frame} to ${all[to - 1]!.frame}, ${to - from} frames, starting on ${new Set(first.values()).size} different frames, the farthest ${way.toFixed(1)} px down`)
    })
  })

  describe(`the cue before the arms, on ${who}`, () => {
    it('shows for 4 to 6 frames before the arms come out and is over on the frame they do', () => {
      const all = who === 'the film' ? shot : live
      const grab = all.findIndex((r) => r.events.includes('arms-out'))
      expect(grab).toBeGreaterThan(HOLD.before)
      const stood = all[grab - HOLD.before]!.angle
      const cue = all.slice(grab - HOLD.before + 1, grab).filter((r) => Math.abs(r.angle - stood) >= HOLD.cue)
      expect(cue.length).toBeGreaterThanOrEqual(HOLD.frames[0])
      expect(cue.length).toBeLessThanOrEqual(HOLD.frames[1])
      for (const r of cue) expect(r.arms, `frame ${r.frame}`).toBe(false)
      expect(cue[cue.length - 1]!.frame).toBe(all[grab - 1]!.frame)
      expect(Math.abs(all[grab]!.angle - stood)).toBeLessThanOrEqual(HOLD.back)
      console.log(`${who}: ${cue.length} cue frames, ${cue.map((r) => `${r.frame}: ${(r.angle - stood).toFixed(1)}`).join(', ')} degrees; the arms on frame ${all[grab]!.frame}`)
    })
  })
}
