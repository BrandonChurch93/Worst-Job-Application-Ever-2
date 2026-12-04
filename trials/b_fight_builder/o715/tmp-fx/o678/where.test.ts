import { it } from 'vitest'
import { at } from '../../home/user/workspace/wja-scratch/c8/fight-wt/src/scenes/fight/clock'
import { heroPoints } from '../../home/user/workspace/wja-scratch/c8/fight-wt/src/scenes/fight/kit/fight-hero-keys'
import { machineStand } from '../../home/user/workspace/wja-scratch/c8/fight-wt/src/scenes/fight/kit/fight-machine-standin'
it('where', () => {
  for (const b of ['38.4','39.1','39.1+','39.2','39.3','39.4','39.4+','40.1','40.2','40.3','40.4','41.1','41.2','41.3','41.4']) {
    const n = at(b), h = heroPoints(n), m = machineStand(n)
    console.log(b, 'him', h ? `${Math.round(h.middle[0])},${Math.round(h.middle[1])} up ${Math.round(h.middle[2])}` : 'none', 'machine', Math.round(m.x), Math.round(m.y))
  }
})
