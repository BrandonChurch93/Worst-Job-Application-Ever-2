// Writes what sequence 5's layers give at every frame of the span, as JSON, for the blocking diagram and the speed check. A working tool: nothing of the film reads it.
import fs from 'node:fs'
import { EV } from '../../../src/scenes/pinball/kit/s05-shape'
import { standInTake as take } from '../../../src/scenes/pinball/kit/s05-standin-take'
import { hero } from '../../../src/scenes/pinball/kit/s05-hero'
import { machine } from '../../../src/scenes/pinball/kit/s05-machine'
import { fx } from '../../../src/scenes/pinball/kit/s05-fx'
import { room } from '../../../src/scenes/pinball/kit/s05-room'
import { cuesOf } from '../../../src/scenes/pinball/kit/s05-cues'
import { MID, OUTLET, TIER_Y, TH, W, APRON_Y, LAST_Y, floorZ, railOf, table } from '../../../src/table/layout'

const events = Object.fromEntries(Object.values(EV).map((name) => [name, take.frameOf(name)]))
const frames = []
for (let n = take.frameOf(EV.in); n < take.frameOf(EV.cutPage); n++) frames.push({ n, ball: take.ballAt(n), hero: hero(n, take), machine: machine(n, take), fx: fx(n, take), room: room(n, take) })
const layout = { MID, OUTLET, TIER_Y, TH, W, APRON_Y, LAST_Y, floors: [floorZ(0), floorZ(1), floorZ(2)], highway: railOf('highway').points, spiral: railOf('spiral').points, models: table.models.map((m) => ({ id: m.id, box: m.box, h: m.h })), flats: table.flats.map((m) => ({ id: m.id, box: m.box })), flippers: table.flippers.map((m) => ({ id: m.id, pivot: m.pivot, side: m.side })) }
fs.writeFileSync(process.argv[2] ?? '/tmp/s05-dump.json', JSON.stringify({ events, frames, cues: cuesOf(take), layout }))
console.log('frames', frames.length)
