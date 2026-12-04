import { test } from 'vitest'
import * as THREE from 'three'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, WIN } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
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

const scan = (tag: string) => {
  const L = legs()
  const dist = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)
  for (let n = 572; n <= 583; n++) {
    const v = lateViewAt(t, n) as any, q = t.ballAt(n) as any, c: V3 = [q.x, q.y, q.z + 0.5], he = seen(v, c as any)
    const rad = (he.ball * 540) / 2, hx = he.x * 960, hy = he.y * 540, dHe = dist(v.eye, c)
    const rows: string[] = []; let nearLens = Infinity, nl = ''
    for (const l of L) { let best = Infinity, front = false, dl = Infinity; for (let j = 0; j <= 40; j++) { const p: V3 = [l.foot[0] + (l.top[0] - l.foot[0]) * j / 40, l.foot[1] + (l.top[1] - l.foot[1]) * j / 40, l.foot[2] + (l.top[2] - l.foot[2]) * j / 40]; dl = Math.min(dl, dist(v.eye, p)); const sp = seen(v, p as any); if (!sp.ahead) continue; const d = Math.hypot(sp.x * 960 - hx, sp.y * 540 - hy) / rad; if (d < best) { best = d; front = dist(v.eye, p) < dHe } } if (best < 2.2) rows.push(`${l.k}.${l.i}:${best.toFixed(2)}${front ? 'F' : 'b'}`); if (dl < nearLens) { nearLens = dl; nl = `${l.k}.${l.i}` } }
    console.log('s50', tag, n, 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), '| he', he.x.toFixed(2), he.y.toFixed(2), he.ball.toFixed(3), 'at', c.map((x) => x.toFixed(2)).join(' '), '| legs(radii)', rows.join(' '), '| lens to leg', nl, nearLens.toFixed(2))
  }
}

test('scan56', () => {
  const W = WIN as any
  for (const far of [6.5, 6.9, 7.3]) for (const r of [176, 177, 178]) for (const r4 of [146, 152]) { W.round[3] = r; W.far[3] = far; W.round[4] = r4; scan(`far${far} r${r} r4_${r4}`) }
})
