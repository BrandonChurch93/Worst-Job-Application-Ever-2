// Scratch probe (never wired): the working kit against a second kit laid beside this file, on every frame of the take that lies as take.json:
// the spans of frames whose draw lists differ, and the ids of the shapes that differ on the first frame of each span.
import { at } from '../clock'
import * as now from '../kit/table-parts'
import * as head from './table-parts.head'
const spans: [number, number][] = []
const ids = (a: any[], b: any[]): string => {
  const m = new Map(b.map((s) => [s.id, JSON.stringify(s)]))
  const out = new Set<string>()
  for (const s of a) { if (m.get(s.id) !== JSON.stringify(s)) out.add(s.part + ':' + s.id); m.delete(s.id) }
  for (const k of m.keys()) out.add('only in the second:' + k)
  return [...out].slice(0, 8).join(', ') + (out.size > 8 ? ` and ${out.size - 8} more` : '')
}
let bad = 0
for (let n = 0; n <= at('out'); n++) {
  const a = now.tableShapes(now.partsAt(n)) as any[], b = head.tableShapes(head.partsAt(n)) as any[]
  const same = JSON.stringify(a) === JSON.stringify(b) && JSON.stringify([now.houseDoor(n), now.leafGive(n)]) === JSON.stringify([head.houseDoor(n), head.leafGive(n)])
  if (same) continue
  bad++
  const last = spans[spans.length - 1]
  if (last && last[1] === n - 1) last[1] = n
  else { spans.push([n, n]); console.log('from', n, ':', ids(a, b)) }
}
console.log('frames 0 to', at('out'), 'that differ:', bad, '| spans:', spans.map((s) => s[0] + ' to ' + s[1]).join('; '))
