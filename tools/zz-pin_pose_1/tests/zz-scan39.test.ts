import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, streetFlipper, DARK } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { steelAt } from '../src/scenes/pinball/kit/standin-s04-take'
import { table } from '../src/table/layout'
test('scan39', () => {
  const d = table.displays.find((x: any) => x.tier === 2)!
  console.log('s39 display', JSON.stringify(d), 'houses', JSON.stringify(table.models.filter((m: any) => m.id.includes('house.right')).map((m: any) => m.box)))
  const pv = streetFlipper(), A = 25 * Math.PI / 180
  const flip = (up: number): number[][] => { const out: number[][] = []; for (const k of [0, 0.5, 1]) for (const s of [-0.3, 0.3]) out.push([pv[0] - 3 * k * Math.cos(A) + s * Math.sin(A) * (up ? -1 : 1) * 0, pv[1] + (up ? -1 : 1) * 3 * k * Math.sin(A) + s, pv[2] + 0.3]); out.push([pv[0] + 0.4, pv[1], pv[2] + 0.3]); return out }
  const box: number[][] = []
  for (const x of [d.box[0], d.box[0] + d.box[2] / 4, d.box[0] + d.box[2] / 2, d.box[0] + d.box[2]]) for (const y of [d.box[1], d.box[1] + d.box[3]]) box.push([x, y, pv[2] + 0.75])
  const cands: [number, number, number, number][] = []
  for (const x of [-0.6, 0, 0.6, 1.2]) for (const y of [3.0, 3.5, 4.0]) for (const z of [4.0, 4.8]) for (const sx of [0.44, 0.5]) cands.push([x, y, z, sx])
  for (const [x, y, z, sx] of cands) {
    DARK.off[0] = x; DARK.off[1] = y; DARK.off[2] = z; DARK.sx[1] = sx
    const SY = Number(process.env.SY ?? 0.47); DARK.sy[1] = SY
    let line = `s39 off ${x} ${y} ${z} sx ${sx}:`
    for (const n of [526, 534, 537]) {
      const v = lateViewAt(t, n) as any
      const inPic = (p: number[], m = 0) => { const s = seen(v, p as any); return s.ahead && s.x > m && s.x < 1 - m && s.y > m && s.y < 1 - m }
      const dIn = box.filter((p) => inPic(p)).length
      const fl = flip(n >= 536 ? 1 : 0), fIn = fl.filter((p) => inPic(p, 0.02)).length
      const q = t.ballAt(n) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any)
      const worst = box.map((p) => seen(v, p as any)).filter((s: any) => s.ahead).map((s: any) => `${(s.x * 960).toFixed(0)},${(s.y * 540).toFixed(0)}`).slice(0, 3).join(' ')
      const fy = Math.max(...fl.map((p) => seen(v, p as any).y * 540)), fx = fl.map((p) => seen(v, p as any).x * 960)
      const dy = Math.min(...box.map((p) => seen(v, p as any)).filter((s: any) => s.ahead && s.x > 0 && s.x < 1).map((s: any) => s.y * 540), 999)
      line += ` | ${n} fov ${v.fov.toFixed(0)} flip ${fIn}/7 lowest ${fy.toFixed(0)} x ${Math.min(...fx).toFixed(0)}-${Math.max(...fx).toFixed(0)} DISP ${dIn}/8 top ${dy.toFixed(0)} he ${(he.x * 960).toFixed(0)},${(he.y * 540).toFixed(0)} ${he.ball.toFixed(2)}`
    }
    for (const n of [] as number[]) {
      const v = lateViewAt(t, n) as any, q = t.ballAt(n) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any), s = steelAt(1, n)
      const st = s ? seen(v, [s.x, s.y, s.z + 0.5] as any) : null
      line += ` | ${n} he ${(he.x * 960).toFixed(0)},${(he.y * 540).toFixed(0)} ${he.ball.toFixed(2)} steel ${st ? `${(st.x * 960).toFixed(0)},${(st.y * 540).toFixed(0)} ${st.ball.toFixed(2)}` : '-'}`
    }
    console.log(line)
  }
})
