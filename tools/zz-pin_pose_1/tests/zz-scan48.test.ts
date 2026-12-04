import { test } from 'vitest'
import * as THREE from 'three'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { darkFlipper, darkEye, DARK } from '../src/scenes/pinball/kit/lens/late'
import { seen, aim } from '../src/scenes/pinball/kit/lens/math'
import { steelAt } from '../src/scenes/pinball/kit/standin-s04-take'
import { BALL, railOf, table } from '../src/table/layout'
import { TRACK, CLEARANCE } from '../src/table/real/play/ramps'
type V3 = [number, number, number]
const legs = (): { foot: V3; top: V3; r: number; k: number; i: number }[] => {
  const pts = railOf('highway').points.map((p: any) => new THREE.Vector3(p[0] * BALL, -p[1] * BALL, (p[2] + 3) * BALL))
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
  const len = curve.getLength(), N = Math.max(2, Math.round(len / 16)), frames: any[] = [], zUp = new THREE.Vector3(0, 0, 1)
  for (let i = 0; i <= N; i++) { const u = i / N, at = curve.getPointAt(u), along = curve.getTangentAt(u).normalize(), side = new THREE.Vector3().crossVectors(along, zUp).normalize(), up = new THREE.Vector3().crossVectors(side, along).normalize(); frames.push({ at, side, up, along, s: u * len }) }
  const put = (f: any, across: number, up: number): V3 => [f.at.x + f.side.x * across + f.up.x * up, f.at.y + f.side.y * across + f.up.y * up, f.at.z + f.side.z * across + f.up.z * up]
  const KEEP = ['street.police.foot', 'street.inlane.right', 'street.outlane.right']
  const clearOf = (x: number, y: number): number => { let best = Infinity; for (const o of (table as any).openings.filter((q: any) => KEEP.includes(q.id))) { const a = [o.a[0] * BALL, -o.a[1] * BALL], b = [o.b[0] * BALL, -o.b[1] * BALL], dx = b[0]! - a[0]!, dy = b[1]! - a[1]!, k = Math.max(0, Math.min(1, ((x - a[0]!) * dx + (y - a[1]!) * dy) / (dx * dx + dy * dy))); best = Math.min(best, Math.hypot(x - a[0]! - dx * k, y - a[1]! - dy * k)) } return best }
  const e = frames[frames.length - 1], total = e.s, count = Math.floor((total - 90) / TRACK.every), first = 70 + (total - 90 - count * TRACK.every) / 2
  const out: any[] = []
  for (let k = 0; k <= count; k++) {
    const want = first + k * TRACK.every
    const f = frames.reduce((best, x) => (Math.abs(x.s - want) < Math.abs(best.s - want) ? x : best))
    const low = put(f, 0, TRACK.centre - TRACK.hoopR)
    const stand = [-1, 1].every((side) => { const p = put(f, side * (TRACK.under + 20), 0); return clearOf(p[0], p[1]) > CLEARANCE + 16 })
    if (!(low[2] > 16 && stand)) continue
    const tops = [-1, 1].map((side) => put(f, side * TRACK.under, TRACK.underUp - TRACK.wire * 0.6))
    const tall = Math.min(tops[0]![2], tops[1]![2]), spread = Math.min(20, tall * 0.1), r = tall > 240 ? 4.8 : tall > 96 ? 4.5 : TRACK.wire + 0.3
    tops.forEach((p, i) => { const foot: V3 = [p[0] + f.side.x * (i * 2 - 1) * spread, p[1] + f.side.y * (i * 2 - 1) * spread, 2.4]; const w = (q: V3): V3 => [q[0] / BALL, -q[1] / BALL, q[2] / BALL - 3]; out.push({ foot: w(foot), top: w(p), r: r / BALL, k, i }) })
  }
  return out
}
test('scan48', () => {
  const L = legs()
  for (const l of L) console.log('s48 leg', l.k, l.i, 'foot', l.foot.map((x) => x.toFixed(2)).join(' '), 'top', l.top.map((x) => x.toFixed(2)).join(' '), 'r', l.r.toFixed(3))
  const dist = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)
  const run = (name: string, viewOf: (n: number) => any, from: number, to: number) => {
    for (let n = from; n <= to; n++) {
      const v = viewOf(n), q = t.ballAt(n) as any, c: V3 = [q.x, q.y, q.z + 0.5], he = seen(v, c as any), s = steelAt(1, n)
      const rad = (he.ball * 540) / 2, hx = he.x * 960, hy = he.y * 540, dHe = dist(v.eye, c)
      const near = (cx: number, cy: number, R: number, dC: number) => { let best = { d: Infinity, front: false, k: -1, i: -1 }; for (const l of L) for (let j = 0; j <= 40; j++) { const p: V3 = [l.foot[0] + (l.top[0] - l.foot[0]) * j / 40, l.foot[1] + (l.top[1] - l.foot[1]) * j / 40, l.foot[2] + (l.top[2] - l.foot[2]) * j / 40]; const sp = seen(v, p as any); if (!sp.ahead) continue; const d = Math.hypot(sp.x * 960 - cx, sp.y * 540 - cy) / R; if (d < best.d) best = { d, front: dist(v.eye, p) < dC, k: l.k, i: l.i } } return best }
      const b = near(hx, hy, rad, dHe)
      let plan = Infinity; for (const l of L) for (let j = 0; j <= 40; j++) { const p = [l.foot[0] + (l.top[0] - l.foot[0]) * j / 40, l.foot[1] + (l.top[1] - l.foot[1]) * j / 40, l.foot[2] + (l.top[2] - l.foot[2]) * j / 40]; plan = Math.min(plan, dist(p, c)) }
      let sb = ''
      if (s) { const sc: V3 = [s.x, s.y, s.z + 0.5], st = seen(v, sc as any), bb = near(st.x * 960, st.y * 540, (st.ball * 540) / 2, dist(v.eye, sc)); sb = `| steel ${(st.x * 960).toFixed(0)} ${(st.y * 540).toFixed(0)} ${st.ball.toFixed(3)} leg ${bb.k}.${bb.i} at ${bb.d.toFixed(2)} radii ${bb.front ? 'FRONT' : 'behind'}` }
      console.log('s48', name, n, 'fov', v.fov.toFixed(1), '| he', hx.toFixed(0), hy.toFixed(0), he.ball.toFixed(3), 'world', c.map((x) => x.toFixed(2)).join(' '), 'leg3d', plan.toFixed(2), `| leg ${b.k}.${b.i} at ${b.d.toFixed(2)} radii ${b.front ? 'FRONT' : 'behind'}`, sb)
    }
  }
  run('coded', (n) => darkFlipper(t, n), 490, 500)
  run('coded', (n) => darkFlipper(t, n), 517, 519)
  // a hold from 492: the same place, the look standing between his place on 492 and the blow's
  const b0 = t.ballAt(492) as any, bl = t.ballAt(510) as any
  for (const [k, fov, sx, sy] of [[0.5, 46, 0.5, 0.4], [0.6, 50, 0.5, 0.4], [0.5, 54, 0.5, 0.42]] as number[][]) {
    const p: V3 = [b0.x + (bl.x - b0.x) * k!, b0.y + (bl.y - b0.y) * k!, b0.z + 0.5 + (bl.z - b0.z) * k!]
    const eye = darkEye()
    run(`hold k${k} fov${fov}`, () => ({ eye, at: aim(eye as any, p as any, sx!, sy!, fov!), fov }), 492, 500)
  }
  console.log('s48 DARK', JSON.stringify(DARK), 'eye', darkEye())
})
