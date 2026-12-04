import { project, toWorld } from './src/stage/camera'
import * as tb from './src/scenes/pinball/s02/table'
import { lens } from './src/scenes/pinball/s02/lens'
const draw = (tb as any).draw ?? (tb as any).table
const seen: Record<string, { first: number; last: number; count: number; kind: string }> = {}
const f0 = tb.frame('land'), f1 = tb.frame('slam')
let kinds = new Set<string>()
for (let n = f0; n < f1; n++) {
  const out: any[] = []; draw({ n }, out)
  const pose = lens({ n } as never)!
  for (const s of out) {
    if (!s.words && s.kind !== 'text') continue
    kinds.add(s.kind)
    const cx = s.x + (s.w ?? 0) / 2, cy = s.y + (s.h ?? 0) / 2
    const q = project(pose, [...toWorld(cx, cy, s.z1 ?? s.z0 ?? 0)] as never, 16, 9)
    if (q.depth <= 0 || q.x < 0 || q.x > 16 || q.y < 0 || q.y > 9) continue
    const k = `${s.id} "${String(s.words).slice(0, 60)}"`
    const e = (seen[k] ??= { first: n, last: n, count: 0, kind: s.kind }); e.last = n; e.count++
  }
}
console.log('kinds', [...kinds].join(','), 'exports', Object.keys(tb).join(','))
for (const [k, e] of Object.entries(seen)) console.log(k, 'frames', e.first, 'to', e.last, 'count', e.count)
