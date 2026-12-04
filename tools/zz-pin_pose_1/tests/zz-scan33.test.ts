import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { FLIP, MID, TIER_Y, APRON_Y, floorZ, table } from '../src/table/layout'
test('scan', () => {
  console.log('s33 TIER_Y', TIER_Y, 'APRON', APRON_Y, 'floor', [0, 1, 2].map((k) => floorZ(k)))
  console.log('s33 flippers', table.flippers.map((f: any) => f.id + ' ' + f.pivot.map((x: number) => x.toFixed(2)).join(',')).join(' | '))
  console.log('s33 openings', JSON.stringify((table as any).openings?.slice(0, 12)).slice(0, 900))
  const nm = ['hqStrike', 'windowsRoof', 'winLand', 'drainIn', 'pipeIn', 'shot5.6', 'out']
  const fl = table.flippers.filter((f: any) => f.id.startsWith(table.flippers[0].id.split('.')[0]))
  const A = 25 * Math.PI / 180
  for (let n = t.frameOf('windowsRoof') - 2; n <= t.frameOf('pipeIn') + 2; n += 1) {
    const q = t.ballAt(n) as any
    const r = lateViewAt(t, n) as any; if (!r) continue
    const v = r.view ?? r
    const P = (p: any) => { const s = seen(v, p); return (s.x * 960).toFixed(0) + ',' + (s.y * 540).toFixed(0) }
    const he = seen(v, [q.x, q.y, q.z + 0.5] as any)
    const fz = floorZ(0)
    const parts = fl.map((f: any) => { const dir = f.pivot[0] < MID ? 1 : -1; return f.side + ' pv ' + P([f.pivot[0], f.pivot[1], fz + 0.5]) + ' tip ' + P([f.pivot[0] + dir * 3 * Math.cos(A), f.pivot[1] + 3 * Math.sin(A), fz + 0.5]) }).join(' ; ')
    console.log('s33', n, nm.filter((x) => { try { return t.frameOf(x) === n } catch { return false } }).join(' '), q.st, q.x.toFixed(2), q.y.toFixed(2), q.z.toFixed(2), '| eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(1), '| he', (he.x * 960).toFixed(0), (he.y * 540).toFixed(0), 'ball', (he.ball * 540).toFixed(0), '|', parts)
  }
})
