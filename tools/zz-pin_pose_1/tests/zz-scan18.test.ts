import { test } from 'vitest'
import * as L from '../src/table/layout'
test('scan', () => {
  for (const nm of ['highway', 'spiral']) { const r: any = (L as any).railOf(nm); const p = r.points; console.log('s18', nm, p.length, p.filter((_: any, i: number) => i % Math.ceil(p.length / 24) === 0 || i === p.length - 1).map((q: number[]) => q.map((x) => x.toFixed(1)).join(',')).join(' | ')) }
})
