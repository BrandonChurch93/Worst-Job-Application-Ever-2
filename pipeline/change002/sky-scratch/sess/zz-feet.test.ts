import fs from 'node:fs'
import { it } from 'vitest'
import type { BossView } from '../src/boss/view'
import { boltOf, strikes } from '../src/arena/beyond'
import { SCENE } from '../src/boss/film/cues'
import { bossAt } from '../src/boss/fight/choreo'
import { makeScript } from '../src/pages/step4/script'
const script = makeScript({ checkbox: { cx: 0, cy: 0 } } as any)
const view = (ax: number, ay: number, bx: number, by: number): BossView =>
  ({ time: 100, boss: { x: bx, y: by, form: 1, health: 100, stage: 0, hitAt: null, big: null }, arrow: { x: ax, y: ay, flat: 0, flatAt: null }, breaks: [], hits: [] }) as unknown as BossView
it('prints', () => {
  const out: string[] = []
  for (const s of strikes()) for (let i = 0; i < 9; i++) {
    const f = s.frame + i, ptr = script.directed((f - SCENE.first) / SCENE.fps), bo = bossAt(f), st = boltOf(f, view(ptr.x, ptr.y, bo.x, bo.y))
    out.push(`${f} n${st.n} live ${st.live} at ${Math.round(st.x)},${Math.round(st.y)},${st.z} turn ${st.turn.toFixed(4)} high ${st.high.toFixed(4)}`)
  }
  fs.writeFileSync('/tmp/sess/feet-' + (process.env.TAG ?? 'x') + '.txt', out.join('\n') + '\n')
})
