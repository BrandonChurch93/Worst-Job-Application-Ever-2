import { it } from 'vitest'
import { at } from '/tmp/cc_s95/src/scenes/fight/clock'
import { stormOf } from '/tmp/cc_s95/src/arena/beyond'
import { viewFor } from '/tmp/cc_s95/src/scenes/fight/kit/sky'
it('p', () => { console.log('PLACES', ['5.3', '6.2', '10.1', '24.2', '35.2', '43.3', '50.1'].map((p) => p + '=' + (7004 + at(p))).join(' '), 'full', stormOf(viewFor(1, 0)).amount, stormOf(viewFor(0.5, 0)).amount) })
