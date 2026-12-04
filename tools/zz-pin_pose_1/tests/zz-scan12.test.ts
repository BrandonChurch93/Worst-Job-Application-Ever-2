import { test } from 'vitest'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
import { at } from '../src/scenes/pinball/clock'
import * as s4 from '../src/scenes/pinball/kit/standin-s04-take'
test('scan', () => {
  for (const k of ['shot4.5', 'doorLit', 'click3', 's05', 'shot5.2', 'shot5.4', 'hqStrike', 'out']) { let c = '-', a = '-', b = '-'; try { c = String(at(k)) } catch {} ; try { a = String(s4.frameOf(k)) } catch {}; try { b = String(spanTake.frameOf(k)) } catch {}; console.log(`s12 ${k}: clock ${c} s04 ${a} s05 ${b}`) }
  for (let n = 872; n <= 888; n++) { const a = s4.ballAt(n); let b: any = null; try { b = spanTake.ballAt(n) } catch {} ; console.log(`s12 ${n} s04 ${a.x.toFixed(2)},${a.y.toFixed(2)},${a.z.toFixed(2)} | s05 ${b ? `${b.x.toFixed(2)},${b.y.toFixed(2)},${b.z.toFixed(2)} ${b.st}` : '-'}`) }
})
