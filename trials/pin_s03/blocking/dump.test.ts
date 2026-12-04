// Writes the calls of sequence 3 for every frame, with the Street's layout, as JSON: the food of blocking.py. Run through tools/..., see README.
import fs from 'node:fs'
import { it } from 'vitest'
import { FLIP, TIER_Y, TH, table } from '../src/table/layout'
import { NAMES, at as takeAt } from '../src/scenes/pinball/clock'
import { EVENTS, at, ballAt, rateAt, timeAt, trackAt } from '../src/scenes/pinball/kit/s03-names'
import { cues } from '../src/scenes/pinball/s03/cues'
import { actAt } from '../src/scenes/pinball/s03/hero'
import { machineAt, roomAt } from '../src/scenes/pinball/s03/table'
import { fxAt } from '../src/scenes/pinball/s03/effects'

it('dumps the calls of sequence 3', () => {
  const first = at('slam'), until = at('out')
  const events = Object.fromEntries(Object.entries(EVENTS).map(([k, name]) => [k, { name, n: at(k as keyof typeof EVENTS) }]))
  const street = {
    top: TIER_Y[2]!, height: TH, flip: FLIP,
    models: table.models.filter((m) => m.tier === 2).map((m) => ({ id: m.id, box: m.box })),
    slings: table.slings.filter((s) => s.tier === 2), flippers: table.flippers.filter((f) => f.tier === 2),
    holds: table.holds.filter((h) => h.tier === 2), rails: table.rails.filter((r) => r.id === 'highway').map((r) => r.points)
  }
  const frames = []
  for (let n = first - 12; n < until; n++) frames.push({ n, ball: ballAt(n), rate: rateAt(n), t: timeAt(n), flipper: trackAt('flipper.5', n), act: n >= first ? actAt(n) : null, machine: machineAt(n), fx: fxAt(n), room: roomAt(n) })
  fs.writeFileSync(process.env.S03_DUMP ?? '/tmp/s03-calls.json', JSON.stringify({ first, until, events, cuts: NAMES.filter((x) => x.name.startsWith('shot')).map((x) => ({ name: x.name, n: x.frame })), cues: cues.map((c) => ({ name: c.name, frame: takeAt(c.at) })), street, frames }))
})
