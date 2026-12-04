import { it } from 'vitest'
import type { BossView } from '../src/boss/view'
import { figureAt, lensOf } from '../src/arena/beyond'
import { bossAt } from '../src/boss/fight/choreo'
const view = (ax: number, ay: number, bx: number, by: number): BossView =>
  ({ time: 100, boss: { x: bx, y: by, form: 1, health: 100, stage: 0, hitAt: null, big: null }, arrow: { x: ax, y: ay, flat: 0, flatAt: null }, breaks: [], hits: [] }) as unknown as BossView
it('prints', () => {
  for (const f0 of [8868, 8875, 8928, 8929]) for (const df of [0, 0.25, 0.5]) {
    const f = f0 + df, bo = bossAt(f), l = lensOf(f, view(0, 0, bo.x, bo.y))!
    const parts = figureAt(f)
    const mid = (part: readonly (readonly [number, number, number])[]) => { let x = 0, y = 0, n = 0; for (const s of part.slice(1)) { const r = l(s[0], s[1], s[2]); if (r) { x += r[0] * 1920; y += r[1] * 1080; n++ } } return n ? Math.round(x / n) + ',' + Math.round(y / n) : 'none' }
    const P = (s: readonly [number, number, number]) => { const r = l(s[0], s[1], s[2]); return r ? Math.round(r[0] * 1920) + ',' + Math.round(r[1] * 1080) : 'none' }
    console.log('AT', f, 'tip', P(parts[0]![0]!), 'glove0', mid(parts[1]!), 'glove1', mid(parts[2]!), 'shoe0', mid(parts[3]!), 'shoe1', mid(parts[4]!))
  }
})
