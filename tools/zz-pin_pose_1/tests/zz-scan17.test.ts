import { test } from 'vitest'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
import { winRide, WIN } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { railOf } from '../src/table/layout'
import * as THREE from 'three'
test('scan', () => {
  const take: any = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const b = spanTake.ballAt(n); return { ...b, z: b.z - 0.5 } } }
  const W: any = WIN
  const s05 = spanTake.frameOf('s05'), ramp = spanTake.frameOf('rampThrow'), top = spanTake.frameOf('arcTop')
  const pts = railOf('chute.office').points
  const wire: number[][] = []
  for (const id of ['highway', 'spiral']) { const p = railOf(id).points; for (let i = 1; i < p.length; i++) for (let u = 0; u < 1; u += 0.125) wire.push([p[i - 1]![0] + (p[i]![0] - p[i - 1]![0]) * u, p[i - 1]![1] + (p[i]![1] - p[i - 1]![1]) * u, p[i - 1]![2] + (p[i]![2] - p[i - 1]![2]) * u]) }
  {
    const curve = new THREE.CatmullRomCurve3(railOf('highway').points.map((p) => new THREE.Vector3(p[0]! * 96, p[1]! * 96, p[2]! * 96)), false, 'centripetal')
    const len = curve.getLength(); const count = Math.floor((len - 90) / 160); const first = 70 + (len - 90 - count * 160) / 2
    const posts: string[] = []
    for (let k = 0; k <= count; k++) {
      const u = Math.min(1, (first + k * 160) / len); const at = curve.getPointAt(u); const al = curve.getTangentAt(u).normalize(); const side = new THREE.Vector3().crossVectors(al, new THREE.Vector3(0, 0, 1)).normalize()
      const topz = at.z / 96 + 0.1
      if (topz + 3 < 0.2) continue
      for (const sg of [-1, 1]) { const tx = at.x / 96 + side.x * sg * 0.375, ty = at.y / 96 + side.y * sg * 0.375; const sp = Math.min(20, (topz + 3) * 96 * 0.1) / 96; const fx = tx + side.x * sg * sp, fy = ty + side.y * sg * sp
        posts.push(`${tx.toFixed(2)},${ty.toFixed(2)},${topz.toFixed(2)}`)
        for (let i = 0; i <= 14; i++) { const t = i / 14; wire.push([fx + (tx - fx) * t, fy + (ty - fy) * t, -3 + (topz + 3) * t]) } }
    }
    console.log('s17 posts', len.toFixed(0), posts.join(' | '))
  }
  const d3 = (a: number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)
  const judge = (step: number) => {
    let min = 9, ok = true, ymin = 9, rmax = 0, rise = 0, clear = 9, near = 9, bad = 0, gx = 0, lowz = 9
    for (let n = s05; n <= top + 6; n += step) {
      const v = winRide(take, n); const b = spanTake.ballAt(n); const c = [b.x, b.y, b.z]; const he = seen(v, c as any)
      if (n >= ramp - 6 && n <= top) min = Math.min(min, he.ball); ymin = Math.min(ymin, he.y - he.ball / 2)
      if (n === ramp) rise = he.y; if (n === top) rise -= he.y
      const dh = d3(c, v.eye); if (v.eye[1] > 41.2 && v.eye[1] < 45.2) gx = Math.max(gx, v.eye[0]); lowz = Math.min(lowz, v.eye[2])
      let cl = 9
      for (const q of wire) { const dq = d3(q, v.eye); near = Math.min(near, dq); if (dq < dh - 0.3) { const s = seen(v, q as any); if (s.ahead) cl = Math.min(cl, Math.hypot((s.x - he.x) * 16 / 9, s.y - he.y) - he.ball / 2) } }
      if (cl < 0.02) { bad++; console.log('s17 bad', n, cl.toFixed(3)) }
      if (step < 1 && Number.isInteger(n) && n >= 884 && n <= 900) console.log('s17 at', n, 'he', he.x.toFixed(2), he.y.toFixed(2), he.ball.toFixed(3), 'eye', v.eye.map((x: number) => x.toFixed(2)).join(','), 'clear', cl.toFixed(3))
      clear = Math.min(clear, cl)
      if (n >= ramp && n <= ramp + 3 && Number.isInteger(n)) for (const q of pts) { const s = seen(v, [q[0]!, q[1]!, q[2]!]); rmax = Math.max(rmax, s.y); if (!(s.ahead && s.x > 0.03 && s.x < 0.97 && s.y > 0.03 && s.y < 0.96)) ok = false }
    }
    return { min, ok, ymin, rmax, rise, clear, near, bad, gx, lowz }
  }
  const now = judge(0.5); console.log('s17 now', JSON.stringify(now))
  const out: string[] = []
  out.sort(); console.log('s17 found', out.length); for (const l of out.slice(0, 25)) console.log(l)
}, 400000)
