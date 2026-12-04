import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/index'
import { seen, aim, type V3, type View } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { flipperLine, cover } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/cover'
import { TIER_Y, floorZ, table, BALL, APRON_Y } from '/home/user/workspace/wjae/src/table/layout'
const Y2 = TIER_Y[2]!, G2 = floorZ(2)
const fl = flipperLine('street.flipper.right')
console.log('flipperLine', JSON.stringify(fl))
const land = take.frameOf('try3Land'), click = take.frameOf('click1'), wall = take.frameOf('wallTop')
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const sl = table.slings.find((s) => s.id === 'street.sling.left')!, sr = table.slings.find((s) => s.id === 'street.sling.right')!
const up = (c: readonly number[], h: number): V3[] => [[c[0]!, c[1]!, G2], [c[0]!, c[1]!, G2 + h]]
const flip: V3[] = [fl.pivot, fl.tip, ...(fl.raised ? [fl.raised] : [])].flatMap((c: any) => up(c, 56 / BALL))
const drain: V3[] = [[10, Y2 + 10.11, G2], [10, Y2 + 11.05, G2], [11.2, Y2 + 10.8, G2], [9.01, Y2 + 10.11, G2], [8.8, Y2 + 10.8, G2], [8.8, APRON_Y, G2], [11.2, APRON_Y, G2]]
const plate: V3[] = [[8.8, APRON_Y + 0.25, G2], [11.2, APRON_Y + 0.25, G2], [8.8, APRON_Y + 0.75, G2], [11.2, APRON_Y + 0.75, G2]]
const lsl: V3[] = [sl.a, sl.b, sl.c].flatMap((c) => up(c, 50 / BALL)), rsl: V3[] = [sr.a, sr.b, sr.c].flatMap((c) => up(c, 50 / BALL))
const fh = table.models.find((m) => m.id === 'street.firehouse')!
const house: V3[] = [[fh.box[0], fh.box[1]], [fh.box[0] + fh.box[2], fh.box[1]], [fh.box[0], fh.box[1] + fh.box[3]], [fh.box[0] + fh.box[2], fh.box[1] + fh.box[3]]].flatMap((c) => up(c, fh.h + 0.6))
const inF = (v: View, p: V3, m: number): boolean => { const q = seen(v, p); return q.ahead && q.x >= m && q.x <= 1 - m && q.y >= m && q.y <= 1 - m }
const all = (v: View, ps: V3[], m = 0.02): number => ps.filter((p) => inF(v, p, m)).length
const o = JSON.parse(process.argv[2] ?? '{}')
const res: any[] = []
const rng = (a: number, b: number, s: number): number[] => { const r = []; for (let x = a; x <= b + 1e-9; x += s) r.push(+x.toFixed(3)); return r }
for (const ex of o.ex ?? rng(9.2, 11.2, 0.4)) for (const ev of o.ev ?? rng(12.0, 12.8, 0.4)) for (const ez of o.ez ?? rng(1.4, 3.0, 0.4)) for (const fov of o.fov ?? rng(48, 64, 4)) for (const sx of o.sx ?? rng(0.4, 0.7, 0.05)) for (const sy of o.sy ?? rng(0.25, 0.5, 0.05)) {
  const eye: V3 = [ex, Y2 + ev, G2 + ez]
  const v: View = { eye, at: aim(eye, B(click), sx, sy, fov), fov }
  const f = all(v, flip), d = all(v, drain), pl = all(v, plate), l = all(v, lsl), r = all(v, rsl), h = all(v, house)
  const wc = seen(v, B(click)), wl = seen(v, B(land))
  const ww = seen(v, B(wall))
  const wb = all(v, [[B(wall)[0] - 1, Y2 + 0.3, G2], [B(wall)[0] + 1, Y2 + 0.3, G2], [B(wall)[0] - 1, Y2 + 0.3, G2 + 1.5], [B(wall)[0] + 1, Y2 + 0.3, G2 + 1.5]], 0.01)
  if (f < flip.length || all(v, [drain[0]!, drain[3]!, [10.99, Y2 + 10.11, G2]], 0.03) < 3 || d < (o.dmin ?? 3) || wb < 4 || ww.ball < (o.wmin ?? 0)) continue
  const whole = (q: any) => q.x - q.ball * 0.5 * 9 / 16 > 0.02 && q.x + q.ball * 0.5 * 9 / 16 < 0.98 && q.y - q.ball / 2 > 0.02 && q.y + q.ball / 2 < 0.98
  if (!whole(wl) || !whole(wc) || !whole(ww)) continue
  res.push({ ex, ev, ez, fov, sx, sy, pl, l, r, h, click: +wc.ball.toFixed(3), land: +wl.ball.toFixed(3), landAt: [+wl.x.toFixed(2), +wl.y.toFixed(2)], wall: +ww.ball.toFixed(3), wallAt: [+ww.x.toFixed(2), +ww.y.toFixed(2)], d, score: ww.ball * (o.kw ?? 2) + 0.01 * (d + pl / 2) })
}
res.sort((a, b) => b.score - a.score)
console.log(res.length, 'fit')
for (const r of res.slice(0, o.top ?? 14)) console.log(JSON.stringify(r))
if (o.show) { const [ex, ev, ez, fov, sx, sy] = o.show; const eye: V3 = [ex, Y2 + ev, G2 + ez]; const v: View = { eye, at: aim(eye, B(click), sx, sy, fov), fov }
  const pr = (nm: string, ps: V3[]) => console.log(nm, ps.map((p) => { const q = seen(v, p); return q.x.toFixed(2) + '/' + q.y.toFixed(2) }).join(' '))
  pr('flipper', flip); pr('drain', drain); pr('plate', plate); pr('left sling', lsl); pr('right sling', rsl); pr('house', house)
  for (const n of [wall, land, Math.round((land + click) / 2), click]) { const q = seen(v, B(n)); const c = cover(eye, B(n), ['street.flipper.right']); console.log('he on', n, q.x.toFixed(2) + '/' + q.y.toFixed(2), q.ball.toFixed(3), 'cover solid', c.solid.toFixed(2), 'wire', c.wire.toFixed(2), 'own', c.own.toFixed(2), c.by.join(',')) } }
