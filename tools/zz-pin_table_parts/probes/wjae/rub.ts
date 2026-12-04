// Scratch probe (never wired): the Street slingshots' shapes on the list on a named blow's frame of the lay in take.json, his place there and
// how he lies to each side of the slingshot that is struck (balls).
import { at, has } from '../clock'
import { partsAt, tableShapes } from '../kit/table-parts'
import { table } from '../../../table/layout'
import take from '../take.json'
for (const x of (take as any).names) {
  if (x.kind !== 'blow' || !x.id || !x.id.startsWith('street.sling.')) continue
  const n = at(x.name)
  const s = partsAt(n) as any
  const g = table.slings.find((q) => q.id === x.id)!
  const list = tableShapes(s)
  const mine = list.filter((q) => q.id.startsWith(`sling.${x.id}`)).map((q) => `${q.id} part ${q.part} v ${JSON.stringify(q.v)}`)
  console.log(x.name, n, x.id, mine.join(' | '))
  const he = (s as any).he ?? null
  console.log('   rubber', JSON.stringify(s.rubber), 'hardware anchor', list.filter((q) => q.kind === 'anchor' && /hardware|ramp|steel|tubeless|rubber/.test(q.part)).map((q) => q.part + ':' + q.id).join(' '))
}
import { ballAt } from '../kit/path'
for (const x of (take as any).names) {
  if (x.kind !== 'blow' || !x.id || !x.id.startsWith('street.sling.')) continue
  const g = table.slings.find((q) => q.id === x.id)!
  const row: string[] = []
  for (let f = at(x.name) - 2; f <= at(x.name) + 4; f++) {
    const he = (ballAt as any)(f)
    const len = Math.hypot(g.c[0] - g.a[0], g.c[1] - g.a[1])
    const d = [(g.c[0] - g.a[0]) / len, (g.c[1] - g.a[1]) / len]
    let nrm = [d[1], -d[0]]
    if ((g.b[0] - g.a[0]) * nrm[0] + (g.b[1] - g.a[1]) * nrm[1] > 0) nrm = [-nrm[0], -nrm[1]]
    const t = ((he.x - g.a[0]) * d[0] + (he.y - g.a[1]) * d[1]) / len
    const off = (he.x - g.a[0]) * nrm[0] + (he.y - g.a[1]) * nrm[1]
    row.push(`${f}: along ${t.toFixed(2)} off ${off.toFixed(2)}`)
  }
  console.log(x.name, x.id, row.join(' | '))
}
