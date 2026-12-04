// Scratch probe (never wired): the flipper and the globe post named by the lay's two late blows: which they are in the layout and what the
// take's track gives the flipper round its blow.
import { at, has } from '../clock'
import take from '../take.json'
import { flipperDeg } from '../kit/table-parts'
import { table } from '../../../table/layout'
for (const name of ['flipperThud', 'globeKnock']) {
  if (!has(name)) { console.log(name, 'not in this lay'); continue }
  const id = (take.names as { name: string; id?: string }[]).find((x) => x.name === name)?.id
  console.log(name, 'on', id, 'frame', at(name))
  const f = table.flippers.find((x) => x.id === id)
  if (f) { console.log(JSON.stringify(f)); for (let k = -3; k <= 8; k++) console.log('  ', k, flipperDeg(f.index, at(name) + k).toFixed(2)) }
  for (const [k, list] of Object.entries(table as unknown as Record<string, unknown>)) if (Array.isArray(list)) for (const x of list as { id?: string }[]) if (x?.id === id && !f) console.log(k, JSON.stringify(x))
}
