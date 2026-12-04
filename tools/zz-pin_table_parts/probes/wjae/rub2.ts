import { at, has } from '../clock'
import { RUBBER, partsAt, slingRubber, tableShapes } from '../kit/table-parts'
for (const base of RUBBER.names) for (const k of ['', '.2']) {
  const name = base + k
  if (!has(name)) continue
  for (let d = -1; d <= 4; d++) {
    const n = at(name) + d
    const r = slingRubber(n)
    const list = tableShapes(partsAt(n))
    const hard = [...new Set(list.filter((s) => s.kind === 'anchor' && /hardware|ramp|steel/.test(s.part)).map((s) => s.part))]
    const sh = list.filter((s) => s.id.startsWith('sling.') && (s.v?.length ?? 0) > 1).map((s) => `${s.id} ${s.part} [${s.v!.map((x) => x.toFixed(2))}]`)
    console.log(name, d, r ? r.map((x) => +x.toFixed(2)) : '-', hard.join(','), sh.join(' '))
  }
}
