// Scratch probe: his climb in HQ's front against the column's floors, through sequence 5's own lens, 960 by 540.
import { hqColumn, hqHole, hqColumnOut, hqGlassOut, COLUMN, GLASS_OUT } from '../kit/table-parts'
import { lens } from '../s05/lens'
import { spanTake } from '../kit/s05-standin-take'
import { project, toWorld } from '../../../stage/camera'
import { BALL, floorZ, table } from '../../../table/layout'
const W = 960, Ht = 540
const m = table.models.find((x) => x.id === 'corporate.hq')!
const h = hqHole(), col = hqColumn()
const z0 = floorZ(m.level ?? 0)
console.log('BALL', BALL, 'hq box', m.box, 'h', m.h, 'level', (m as { level?: number }).level, 'floorZ', z0)
console.log('hole', h, 'floor height', ((h.top - h.foot) / GLASS_OUT.floors).toFixed(3))
col.forEach((c, k) => console.log(COLUMN.names[k], 'on', spanTake.frameOf(COLUMN.names[k]!), 'foot', c.foot.toFixed(3), 'top', c.top.toFixed(3), 'wide', c.wide.toFixed(3)))
for (const nm of ['hqStrike', 'doorTorn', 'hqDoorsIn', 'window.1', 'window.2', 'window.3', 'window.4', 'window.5', 'window.6', 'windowsRoof', 'panesOut', 'winLand']) { try { console.log(nm, spanTake.frameOf(nm)) } catch (e) { console.log(nm, 'none') } }
const from = Number(process.argv[2] ?? 612), to = Number(process.argv[3] ?? 645)
for (let n = from; n <= to; n++) {
  const b = spanTake.ballAt(n) as { x: number; y: number; z: number }
  const pose = lens({ n } as never)!
  const at = toWorld(b.x * BALL, b.y * BALL, b.z * BALL) as [number, number, number]
  const c = project(pose, at, W, Ht)
  const r = c.pxPerUnit * BALL / 2
  const ys = [0, 1, 2, 3, 4].map((k) => project(pose, toWorld(h.x * BALL, h.y * BALL, (z0 + h.foot + k * (h.top - h.foot) / GLASS_OUT.floors) * BALL) as [number, number, number], W, Ht))
  const xl = project(pose, toWorld((h.x - h.wide / 2) * BALL, h.y * BALL, b.z * BALL) as [number, number, number], W, Ht).x
  const xr = project(pose, toWorld((h.x + h.wide / 2) * BALL, h.y * BALL, b.z * BALL) as [number, number, number], W, Ht).x
  const out = hqColumnOut(n)
  console.log(n, 'ball', b.x.toFixed(2), b.y.toFixed(2), 'z', b.z.toFixed(3), 'crown over hq floor', (b.z + 0.5 - z0).toFixed(3), 'behind front', (h.y - b.y).toFixed(2), '| page', c.x.toFixed(0), c.y.toFixed(0), 'r', r.toFixed(1), '| floors y', ys.map((q) => q.y.toFixed(0)).join(' '), 'col x', xl.toFixed(0), xr.toFixed(0), '| out', out ? out.map((v) => (v < 0 ? '-' : Math.round(v * 60))).join(',') : 'none', 'hole', hqGlassOut(n) ? 'out' : '-')
}
