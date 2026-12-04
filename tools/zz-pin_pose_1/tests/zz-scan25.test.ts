import { test } from 'vitest'
import { pipeHome } from '../src/scenes/pinball/kit/lens/late'
test('scan', () => { for (const z of [-0.9, -0.4, 0, 0.26, 0.5]) console.log('s25 middle z', z, 'place', pipeHome(z + 0).map((x) => x.toFixed(3)).join(', ')) })
