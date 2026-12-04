import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { seen, aim, mix, type V3, type View } from '../src/scenes/pinball/kit/lens/math'
import { table } from '../src/table/layout'
test('scan', () => {
  const land = t.frameOf('winLand'), dr = t.frameOf('drainIn'), pipe = t.frameOf('pipeIn')
  const fl = table.flippers.filter((f: any) => f.id.startsWith('corporate'))
  const A = 25 * Math.PI / 180
  const px = (v: View, p: V3) => { const s = seen(v, p); return { x: s.x * 960, y: s.y * 540, b: s.ball * 540, a: s.ahead } }
  const f0 = (o: { x: number; y: number; a?: boolean }) => (o.a === false ? 'BEHIND' : o.x.toFixed(0) + ',' + o.y.toFixed(0))
  const run = (name: string, lens: (n: number, c: V3, k: number) => View) => {
    console.log('s35 ==== ' + name)
    for (let n = land - 1; n <= pipe - 1; n++) {
      const q = t.ballAt(n) as any, c: V3 = [q.x, q.y, q.z + 0.5]
      const k = (n - land) / (dr - land)
      const v = lens(n, c, Math.max(0, Math.min(1, k)))
      const he = px(v, c)
      const parts = fl.map((f: any) => {
        const dir = f.pivot[0] < 10 ? 1 : -1
        const pv = px(v, [f.pivot[0], f.pivot[1], -0.8]), tp = px(v, [f.pivot[0] + dir * 3 * Math.cos(A), f.pivot[1] + 3 * Math.sin(A), -0.8])
        return f.side[0] + ' pivot ' + f0(pv) + ' tip ' + f0(tp) + ' thick ' + (0.8 * pv.b).toFixed(0) + '/' + (0.52 * tp.b).toFixed(0)
      }).join(' ; ')
      const hqL = px(v, [8.3, 19.75, -1]), hqR = px(v, [11.7, 19.75, 3])
      const mouthL = px(v, [8.8, 26.3, -1]), mouthR = px(v, [11.2, 26.3, -1])
      const carpet = px(v, [10, 22.55, -1])
      console.log('s35', n, n % 2 ? '(not film)' : 'FILM', 'he at', q.x.toFixed(2), q.y.toFixed(2), q.z.toFixed(2), '| eye', v.eye.map((x) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(0), '| he', f0(he), 'ball', he.b.toFixed(0), (he.b / 540).toFixed(3), 'top', (he.y - he.b / 2).toFixed(0), 'bottom', (he.y + he.b / 2).toFixed(0),
        '| HQ front x', hqL.x.toFixed(0), 'to', hqR.x.toFixed(0), 'roof y', hqR.y.toFixed(0), 'foot y', hqL.y.toFixed(0), '| carpet end', f0(carpet), '| mouth walls', f0(mouthL), f0(mouthR), '|', parts)
    }
  }
  for (let n = t.frameOf('windowsRoof') - 1; n <= land; n++) { const q = t.ballAt(n) as any; console.log('s35 path', n, q.x.toFixed(2), q.y.toFixed(2), q.z.toFixed(2)) }
  const flat = (c: V3): V3 => [c[0], c[1], -0.5]
  run('E1 at the mouth, low (x 10, y 27.9 to 28.6, 0.45 over the carpet, glass 54, the lens does not follow his drop)', (n, c, k) => {
    const eye: V3 = [10, mix(27.9, 28.6, k), -1 + 0.45]; const fov = 54
    return { eye, at: aim(eye, flat(c), 0.5, mix(0.66, 0.56, k), fov), fov }
  })
  run('E4 at the mouth, 0.9 over the carpet (x 10, y 28.0 to 28.7, glass 54)', (n, c, k) => {
    const eye: V3 = [10, mix(28.0, 28.7, k), -1 + 0.9]; const fov = 54
    return { eye, at: aim(eye, flat(c), 0.5, mix(0.68, 0.58, k), fov), fov }
  })
  run('E5 at the mouth, low, narrower glass further (x 10, y 28.5 to 28.9, 0.45 over, glass 46)', (n, c, k) => {
    const eye: V3 = [10, mix(28.5, 28.9, k), -1 + 0.45]; const fov = 46
    return { eye, at: aim(eye, flat(c), 0.5, mix(0.66, 0.56, k), fov), fov }
  })
  run('A across his path from the right (eye 12.6, 25.3, 1.3 over the floor, glass 50, turning with him)', (n, c, k) => {
    const eye: V3 = [mix(12.6, 12.9, k), 25.3, 0.3]; const fov = 50
    return { eye, at: aim(eye, c, mix(0.42, 0.55, k), 0.6, fov), fov }
  })
})
