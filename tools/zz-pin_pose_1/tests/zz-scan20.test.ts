import { test } from 'vitest'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
test('scan', () => { for (const nm of ['click3', 's05', 'rampThrow', 'arcTop', 'shot5.4', 'hqStrike', 'doorTorn', 'hqDoorsIn', 'windowFirst', 'shot5.5', 'windowsRoof', 'winLand', 'drainIn', 'pipeIn', 'shot5.6', 'out']) { let v: any; try { v = spanTake.frameOf(nm) } catch (e) { v = 'none' } console.log('s20', nm, v) } })
