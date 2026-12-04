import { test } from 'vitest'
import { lateViewAt } from '../src/scenes/pinball/kit/lens/late'
import { cover, between } from '../src/scenes/pinball/kit/lens/cover'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
test('scan72', () => {
  const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } } as any
  for (let n = 576; n <= 580; n += 0.25) {
    const v = lateViewAt(win, n) as any, q = spanTake.ballAt(n) as any, he = [q.x, q.y, q.z] as any
    const c = cover(v.eye, he)
    const hits: string[] = []
    for (const dx of [-0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4]) for (const dz of [-0.3, 0, 0.3]) { const t = between(v.eye, [he[0] + dx, he[1], he[2] + dz] as any); if (t.length) hits.push(`${dx},${dz}:${t.map((x: any) => x.id).join('+')}`) }
    console.log('s72', n, 'he', he.map((x: number) => x.toFixed(2)).join(' '), 'cover', JSON.stringify(c), hits.join(' '))
  }
})
