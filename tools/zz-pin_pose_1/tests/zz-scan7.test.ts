import { test } from 'vitest'
import { table } from '../src/table/layout'
test('scan', () => {
  const t: any = table
  for (const k of Object.keys(t)) { const v = t[k]; if (!Array.isArray(v)) { console.log('w7 key', k, typeof v); continue }
    for (const it of v) { const s = JSON.stringify(it); const m = s.match(/-?\d+(\.\d+)?/g); console.log('w7', k, s.slice(0, 230)) } }
})
