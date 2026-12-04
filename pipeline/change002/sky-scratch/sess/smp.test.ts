import { it } from 'vitest'
import { samples } from '/tmp/p18/src/core/sampler'
it('prints', () => { for (const n of [1, 2, 8, 24]) console.log(n, samples(n).map((s) => s.shutter.toFixed(3) + '@' + s.pixel.map((v) => v.toFixed(2)).join(',')).join(' ')) })
