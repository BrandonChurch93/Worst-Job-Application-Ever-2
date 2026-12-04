import { it } from 'vitest'
import { figureAt, BEYOND } from '../src/arena/beyond'
import { CUE } from '../src/boss/film/cues'
it('probe', () => {
  for (const f of [CUE.ARMS - 1, CUE.ARMS, CUE.ARMS + 2, CUE.ARMS + 8, CUE.ARMS + 78, CUE.FIRE]) {
    const parts = figureAt(f)
    const all = parts.flat()
    const near = (x: number, y: number): number => (all.length ? Math.min(...all.map((p) => Math.hypot(p[0] - x, p[1] - y))) : -1)
    console.log('PROBE', f, 'parts', parts.length, 'body0', parts[0]?.[0]?.map((v) => Math.round(v)).join(','), 'to 598,438:', Math.round(near(598, 438)), 'to pillar.1?', 'clear', BEYOND.bolt.clear)
  }
  console.log('PROBE cues', CUE.ROUND2, CUE.ARMS, CUE.FIRE)
})
