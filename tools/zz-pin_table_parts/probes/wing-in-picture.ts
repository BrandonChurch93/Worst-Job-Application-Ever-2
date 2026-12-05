// Scratch probe (never wired): where the door's loose glass falls in the picture against him, frame by frame from the wing's own name.
// For every seen wing mesh: the share of his glass's disc and of its inner half (the arrow's middle) that the mesh covers in the picture,
// and whether the mesh stands nearer the lens than he does. The lens is the late lens on the take as it stands.
import * as THREE from 'three'
import { parts, partsAt, tableShapes, WHIRL, WEAR } from '../kit/table-parts'
import { ballAt } from '../kit/path'
import { at } from '../clock'
import { BALL } from '../../../table/layout'
import { zone } from '../../../table/real/zone'
import { lateViewAt } from '../kit/lens/late'
import { take as standing } from '../kit/lens/take'
import { seen, type V3 } from '../kit/lens/math'
const first = Number(process.argv[2] ?? 1)
const last = Number(process.argv[3] ?? 10)
const W = 960
const H = 540
const z = zone('corporate')
// A place in the zone's frame (pixels) as the table gives places (balls).
const table = (v: THREE.Vector3): V3 => [(v.x + 960) / BALL, (z.top + z.height / 2 - v.y) / BALL, (v.z + z.floor) / BALL]
for (let d = first; d <= last; d++) {
  const n = at(WEAR.gone) + d
  const view = lateViewAt(standing, n)
  if (!view) continue
  const list = tableShapes(partsAt(n)) as any[]
  const s = list.find((x) => x.part === WHIRL.part)
  const ctx: any = { page: 'pinball', list, byId: new Map(list.map((x) => [x.id, x])), time: 0, scroll: 0, turning: false, width: 1920, top: 0, tall: 1080, light: () => {} }
  const mk = parts[WHIRL.part]!
  const o = mk.make(s, ctx)
  mk.pose?.(o, s, ctx)
  o.updateMatrixWorld(true)
  const b = ballAt(n) as any
  const he = seen(view, [b.x, b.y, (b.z ?? z.floor / BALL) + 0.5])
  const hx = he.x * W
  const hy = he.y * H
  const r = (he.ball * H) / 2
  console.log(`wingGone +${d}: he in the picture at ${hx.toFixed(0)}, ${hy.toFixed(0)} of ${W} by ${H}, his glass ${(2 * r).toFixed(0)} across`)
  o.traverse((m) => {
    if (!(m as THREE.Mesh).isMesh || !m.visible || !m.parent?.visible || !/wing\.\d/.test(m.parent?.name ?? '')) return
    const p = (m as THREE.Mesh).geometry.getAttribute('position')
    const tri: { x: number; y: number; ball: number }[][] = []
    const v = new THREE.Vector3()
    let lo = [Infinity, Infinity]
    let hi = [-Infinity, -Infinity]
    for (let i = 0; i + 2 < p.count; i += 3) {
      const t = [0, 1, 2].map((j) => { const q = seen(view, table(v.fromBufferAttribute(p, i + j).applyMatrix4(m.matrixWorld))); return { x: q.x * W, y: q.y * H, ball: q.ahead ? q.ball : 0 } })
      tri.push(t)
      for (const q of t) { lo = [Math.min(lo[0]!, q.x), Math.min(lo[1]!, q.y)]; hi = [Math.max(hi[0]!, q.x), Math.max(hi[1]!, q.y)] }
    }
    const inside = (x: number, y: number): number => {
      for (const t of tri) {
        const [a, c, e] = t as [typeof t[0], typeof t[0], typeof t[0]]
        const k = (c.y - e.y) * (a.x - e.x) + (e.x - c.x) * (a.y - e.y)
        if (Math.abs(k) < 1e-9) continue
        const u = ((c.y - e.y) * (x - e.x) + (e.x - c.x) * (y - e.y)) / k
        const w = ((e.y - a.y) * (x - e.x) + (a.x - e.x) * (y - e.y)) / k
        if (u >= 0 && w >= 0 && u + w <= 1) return u * a.ball + w * c.ball + (1 - u - w) * e.ball
      }
      return 0
    }
    let all = 0, on = 0, mid = 0, onMid = 0, near = 0
    for (let y = Math.floor(hy - r); y <= hy + r; y++) for (let x = Math.floor(hx - r); x <= hx + r; x++) {
      const q = Math.hypot(x - hx, y - hy)
      if (q > r) continue
      all++
      if (q <= r / 2) mid++
      const k = inside(x, y)
      if (k > 0) { on++; if (q <= r / 2) onMid++; if (k > he.ball) near++ }
    }
    console.log(`  ${m.parent?.name}${m.name ? ' ' + m.name : ''}: in the picture from ${lo[0]!.toFixed(0)}, ${lo[1]!.toFixed(0)} to ${hi[0]!.toFixed(0)}, ${hi[1]!.toFixed(0)}; covers ${((100 * on) / all).toFixed(0)} of 100 of his glass, ${((100 * onMid) / mid).toFixed(0)} of 100 of its inner half; of that nearer the lens than he: ${on ? ((100 * near) / on).toFixed(0) : 0} of 100`)
  })
}
