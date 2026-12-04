await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { describe, expect, it, vi } from 'vitest'
import { SHOCK, bossStandAt } from '../src/boss/film/act'
import { SLAM } from '../src/boss/film/breaks'
import { CUE } from '../src/boss/film/cues'
import { MARK, slamChipAt, slamChipsOut, slamClearSpan, slamHimAt } from '../src/boss/look1/marks'

const touch = CUE.SLAM + SLAM.rear
const middle = (): [number, number] => { const b = bossStandAt(touch); return [b.x - 960, 540 - b.y] }
const C = MARK.shock.chips

function between(at: readonly number[], eye: readonly number[], him: readonly number[]): number | null {
  const u = [him[0]! - eye[0]!, him[1]! - eye[1]!, him[2]! - eye[2]!], far = Math.hypot(u[0]!, u[1]!, u[2]!)
  const v = [at[0]! - eye[0]!, at[1]! - eye[1]!, at[2]! - eye[2]!]
  const deep = (v[0]! * u[0]! + v[1]! * u[1]! + v[2]! * u[2]!) / far
  if (deep <= 0 || deep > far) return null
  return Math.sqrt(Math.max(0, v[0]! ** 2 + v[1]! ** 2 + v[2]! ** 2 - deep * deep)) * (far / deep)
}

describe('the chips of the slam do not fly between the lens and the arrow', () => {
  it('the span runs from the frame the front lifts him to the end of the ring', () => {
    const span = slamClearSpan()!
    expect(span[0]).toBeGreaterThan(touch)
    expect(span[0]).toBeLessThan(CUE.HIT2)
    expect(span[1]).toBe(touch + SHOCK.slam.long)
  })

  it('some chips are left out, most fly', () => {
    const out = slamChipsOut(...middle())
    expect(out.size).toBeGreaterThan(0)
    expect(out.size).toBeLessThan(C.count / 4)
  })

  it('on every frame of the span no chip that flies stands before him as the lens sees him', () => {
    const [x, y] = middle(), out = slamChipsOut(x, y), span = slamClearSpan()!
    let seen = 0
    for (let f = span[0]; f <= span[1]; f++) {
      const s = slamHimAt(f)!
      expect(s).not.toBeNull()
      for (let i = 0; i < C.count; i++) {
        const at = slamChipAt(i, f, x, y)
        if (!at) continue
        if (out.has(i)) continue
        seen++
        const d = between(at, s.eye, s.him)
        if (d !== null) expect(d, `chip ${i} on ${f}`).toBeGreaterThan(C.clear.round)
      }
    }
    expect(seen).toBeGreaterThan(C.count)
  })

  it('the boss stands on one place while the ring runs, so a chip left out is out on every frame', () => {
    const [x, y] = middle()
    for (let f = touch; f <= touch + SHOCK.slam.long; f++) { const b = bossStandAt(f); expect([b.x - 960, 540 - b.y]).toEqual([x, y]) }
  })

  it('the list is the same whatever was asked before it', async () => {
    const [x, y] = middle(), first = [...slamChipsOut(x, y)].sort((a, b) => a - b)
    vi.resetModules()
    const again = await import('../src/boss/look1/marks')
    again.slamChipsOut(x + 40, y - 25)
    expect([...again.slamChipsOut(x, y)].sort((a, b) => a - b)).toEqual(first)
    console.log('chips left out', first.length, 'of', C.count, first.join(' '))
  })
})
