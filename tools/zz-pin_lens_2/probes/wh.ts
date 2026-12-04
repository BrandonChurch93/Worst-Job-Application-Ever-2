// wh.ts: names what stands between the lens and him, frame by frame, on the way loaded from a file of places
import { readFileSync } from 'node:fs'
import { take, viewAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { K } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click'
import { between } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const o = JSON.parse(process.argv[2] ?? '{}')
const S = K.sign as unknown as { way: { eye: V3 }[]; keys: { fov: number; spot: [number, number] }[] }
if (o.load) { const L = JSON.parse(readFileSync(o.load, 'utf8')); L.way.forEach((e: V3, i: number) => (S.way[i]!.eye = e)); L.keys.forEach((k: number[], i: number) => { S.keys[i]!.fov = k[0]!; S.keys[i]!.spot = [k[1]!, k[2]!] }) }
for (let n = o.from; n <= o.to; n++) {
  const v = viewAt(take, n)!, b = take.ballAt(n)
  const ids = new Map<string, number>()
  for (const [dx, dz] of [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]]) for (const t of between(v.eye, [b.x + dx!, b.y, b.z + 0.5 + dz!], 0.3)) ids.set(t.id, (ids.get(t.id) ?? 0) + 1)
  console.log(n, 'he', b.x.toFixed(2), (b.y - 37.75).toFixed(2), 'eye', v.eye[0].toFixed(2), (v.eye[1] - 37.75).toFixed(2), (v.eye[2] + 3).toFixed(2), [...ids].map(([k, c]) => `${k} ${c}`).join(', '))
}
throw new Error('DONE')
