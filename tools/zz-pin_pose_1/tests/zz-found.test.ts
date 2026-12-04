import { test } from 'vitest'
import { take as kit } from '../src/scenes/pinball/kit/lens/take'
import { seen, type View } from '../src/scenes/pinball/kit/lens/math'
import { LATE_SHOTS, lateShotAt, PIVOT, TIP, GAP, PLATE, DOOR } from '../src/scenes/pinball/kit/lens/late'
import * as s4 from '../src/scenes/pinball/kit/standin-s04-take'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
type T = { frameOf(name: string): number; ballAt(n: number): any }
const f = (v: number) => v.toFixed(2)
const where = (v: View, p: [number, number, number]) => { const s = seen(v, p); return `${s.ahead ? '' : 'BEHIND '}${f(s.x)},${f(s.y)}` }
const run = (label: string, take: T, from: number, to: number) => {
  const rows: Record<string, { n: number; bad: number[]; min: number; max: number; off: number }> = {}
  for (let n = from; n < to; n++) {
    const s = lateShotAt(take, n)
    if (!s) continue
    const v = s.lens(take, n)
    const b = take.ballAt(n), b2 = take.ballAt(n + 1)
    const c: [number, number, number] = [b.x, b.y, b.z + 0.5]
    const q = seen(v, c)
    const r = q.ball / 2
    const r0 = (rows[s.view] ??= { n: 0, bad: [], min: 9, max: 0, off: 999 })
    r0.n++
    r0.min = Math.min(r0.min, q.ball); r0.max = Math.max(r0.max, q.ball)
    const ok = q.ahead && isFinite(q.x) && q.ball >= 0.125 && q.x - r * 9 / 16 > 0.02 && q.x + r * 9 / 16 < 0.98 && q.y - r > 0.02 && q.y + r < 0.98
    if (!ok) r0.bad.push(n)
  }
  console.log(label + '\n' + Object.entries(rows).map(([k, r]) => `  ${k}: ${r.n} frames, not found ${r.bad.length}${r.bad.length ? ' (' + r.bad[0] + '..' + r.bad.at(-1) + ')' : ''}, ball ${f(r.min)}..${f(r.max)}`).join('\n'))
  const show = (name: string, d = 0) => {
    const n = take.frameOf(name) + d
    const s = lateShotAt(take, n); if (!s) return
    const v = s.lens(take, n); const b = take.ballAt(n); const q = seen(v, [b.x, b.y, b.z + 0.5])
    console.log(`  ${name}${d ? (d > 0 ? '+' : '') + d : ''} n ${n} [${s.view}] he ${f(q.x)},${f(q.y)} size ${f(q.ball)} | pivot ${where(v, PIVOT)} tip ${where(v, TIP)} gap ${where(v, GAP)} plate ${where(v, PLATE)} door ${where(v, DOOR)} | eye ${v.eye.map(f).join(',')}`)
  }
  for (const [nm, d] of [['shot4.4', 0], ['steelHit.3', 0], ['steelDrain.1', 0], ['steelDrain.3', 0], ['flipperOn', 0], ['click2', -12], ['click2', 0], ['click2', 9], ['shot4.5', 0], ['doorLit', 0], ['click3', -12], ['click3', 0], ['click3', 4], ['click3', 9], ['wireOn2', 0], ['coilSmash', 0], ['shot5.2', 0], ['shot5.4', -1], ['shot5.4', 0], ['hqStrike', 0]] as [string, number][]) { try { show(nm, d) } catch (e) { console.log('  ' + nm + ' ERR ' + (e as Error).message) } }
}
test('found', () => {
  run('KIT STAND-IN', kit, kit.frameOf('shot4.1'), kit.frameOf('out'))
  run('S04 STAND-IN', s4, s4.frameOf('s04'), s4.frameOf('s05'))
  const sp: T = { frameOf: (n) => spanTake.frameOf(n), ballAt: (n) => { const b = spanTake.ballAt(n); return { ...b, z: b.z - 0.5 } } }
  run('S05 SPAN TAKE', sp, sp.frameOf('s05'), sp.frameOf('out'))
})
