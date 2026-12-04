// sc6.ts: a table for a search of ways: for each frame and each standpoint of a grid over the Street, how many of the 29 places on him are
// crossed by the Street's things (-1: nearer or farther than the bounds). Written as figures to a file; a second step picks the way.
import { writeFileSync } from 'node:fs'
import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { cover, between } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { sub, unit, add, mul, len, type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const o = JSON.parse(process.argv[2] ?? '{}'), Y = 37.75, Z = -3
const crossed = (eye: V3, m: V3): number => {
  const c = cover(eye, m), fw = unit(sub(m, eye)), r = unit([fw[1], -fw[0], 0]), up: V3 = [r[1] * fw[2] - r[2] * fw[1], r[2] * fw[0] - r[0] * fw[2], r[0] * fw[1] - r[1] * fw[0]]
  let rim = 0; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; if (between(eye, add(m, add(mul(r, 0.5 * Math.cos(a)), mul(up, 0.5 * Math.sin(a)))), 0.5).length) rim++ }
  return Math.round((c.solid + c.wire) * 17) + rim
}
const rng = (a: number, b: number, s: number): number[] => { const r: number[] = []; for (let v = a; v <= b + 1e-9; v += s) r.push(+v.toFixed(3)); return r }
const xs = rng(o.x[0], o.x[1], o.s), ys = rng(o.y[0], o.y[1], o.s), us = rng(o.u[0], o.u[1], o.s)
const out: Record<string, unknown> = { xs, ys, us, frames: {}, he: {} }
for (let n = o.from; n <= o.to; n++) {
  const b = take.ballAt(n), m: V3 = [b.x, b.y, b.z + 0.5], row: number[] = []
  for (const x of xs) for (const y of ys) for (const u of us) { const e: V3 = [x, y + Y, u + Z], d = len(sub(e, m)); row.push(d < (o.near ?? 3.5) || d > (o.far ?? 9) ? -1 : crossed(e, m)) }
  ;(out.frames as Record<number, number[]>)[n] = row; (out.he as Record<number, number[]>)[n] = [b.x, b.y - Y, b.z - Z + 0.5]
}
writeFileSync(o.out, JSON.stringify(out)); console.log('written', o.out)
throw new Error('DONE')
