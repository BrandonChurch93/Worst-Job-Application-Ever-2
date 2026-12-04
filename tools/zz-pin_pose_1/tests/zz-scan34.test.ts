import { test } from 'vitest'
import * as L from '../src/table/layout'
test('scan', () => {
  const t: any = L.table
  console.log('s34 keys', Object.keys(t).join(' '))
  console.log('s34 layout exports', Object.keys(L).join(' '))
  for (const k of Object.keys(t)) { const v = t[k]; if (Array.isArray(v)) { const c = v.filter((e: any) => JSON.stringify(e).toLowerCase().includes('corporate') || JSON.stringify(e).toLowerCase().includes('drain')); console.log('s34', k, v.length, JSON.stringify(c).slice(0, 2500)) } else console.log('s34', k, JSON.stringify(v).slice(0, 600)) }
})
