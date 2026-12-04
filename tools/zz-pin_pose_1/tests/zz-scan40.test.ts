import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { streetFlipper } from '../src/scenes/pinball/kit/lens/late'
import { seen, aim } from '../src/scenes/pinball/kit/lens/math'
import { table } from '../src/table/layout'
test('scan40', () => {
  const d = table.displays.find((x: any) => x.tier === 2)!
  const pv = streetFlipper(), A = 25 * Math.PI / 180
  const flip = (up: boolean): number[][] => {
    const out: number[][] = [], tip = [pv[0] - 3 * Math.cos(A), pv[1] + (up ? -1 : 1) * 3 * Math.sin(A)]
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * Math.PI; for (const z of [0, 0.5]) { out.push([pv[0] + 0.4 * Math.cos(a), pv[1] + 0.4 * Math.sin(a), pv[2] + z]); out.push([tip[0]! + 0.26 * Math.cos(a), tip[1]! + 0.26 * Math.sin(a), pv[2] + z]) } }
    return out
  }
  const box: number[][] = []
  for (let i = 0; i <= 8; i++) for (const y of [d.box[1], d.box[1] + d.box[3]]) for (const z of [0, 0.75]) box.push([d.box[0] + (d.box[2] * i) / 8, y, pv[2] + z])
  const click = t.frameOf('click2'), last = t.frameOf('shot4.5') - 1
  const a = t.ballAt(click) as any, b = t.ballAt(last) as any
  const mid: [number, number, number] = [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2 + 0.5]
  console.log('s40 rests', a.x.toFixed(2), a.y.toFixed(2), a.z.toFixed(2), b.x.toFixed(2), b.y.toFixed(2), b.z.toFixed(2))
  const res: { s: number; line: string }[] = []
  for (const x of [-1.2, -0.8, -0.4, 0, 0.4]) for (const y of [2.4, 3.0, 3.6]) for (const z of [4.6, 5.4, 6.2, 7.0]) for (const fov of [26, 30, 34]) for (const sx of [0.42, 0.46, 0.5, 0.54, 0.58]) for (const sy of [0.4, 0.44, 0.48, 0.52]) {
    const eye: [number, number, number] = [pv[0] + x, pv[1] + y, pv[2] + z]
    const v = { eye, at: aim(eye, mid, sx, sy, fov), fov, open: 0 } as any
    const P = (p: number[]) => { const s = seen(v, p as any); return [s.x * 960, s.y * 540, s.ahead ? 1 : 0, s.ball] }
    const fl = [...flip(false), ...flip(true)].map(P)
    const fLow = Math.max(...fl.map((p) => p[1]!)), fL = Math.min(...fl.map((p) => p[0]!)), fR = Math.max(...fl.map((p) => p[0]!)), fTop = Math.min(...fl.map((p) => p[1]!))
    const dd = box.map(P).filter((p) => p[2] && p[0]! > 0 && p[0]! < 960)
    const dTop = Math.min(...dd.map((p) => p[1]!), 999)
    let heOk = true, hs = ''
    for (const n of [526, 530, 534, 536, 537]) { const q = t.ballAt(n) as any, h = P([q.x, q.y, q.z + 0.5]); const r = (h[3]! * 540) / 2; if (h[0]! - r < 30 || h[0]! + r > 930 || h[1]! - r < 30 || h[1]! + r > 510) heOk = false; hs += ` ${n}:${h[0]!.toFixed(0)},${h[1]!.toFixed(0)},${h[3]!.toFixed(2)}` }
    const margin = Math.min(540 - fLow, dTop - 540, fL, 960 - fR, fTop)
    if (heOk) res.push({ s: margin, line: `s40 off ${x} ${y} ${z} fov ${fov} sx ${sx} sy ${sy}: margin ${margin.toFixed(0)} flip low ${fLow.toFixed(0)} x ${fL.toFixed(0)}-${fR.toFixed(0)} top ${fTop.toFixed(0)} disp top ${dTop.toFixed(0)} he${hs}` })
  }
  res.sort((p, q) => q.s - p.s)
  for (const r of res.slice(0, 14)) console.log(r.line)
})
