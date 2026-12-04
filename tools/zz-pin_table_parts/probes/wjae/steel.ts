// Scratch probe (never wired): the steel ball's shapes in sequence 4's table list on a run of frames: part, zone, height, and the kit's state beside it.
import { draw } from '../s04/table'
import { takeFrame, whole } from '../kit/standin-s04-take'
import { partsAt } from '../kit/table-parts'
import { zoneAt } from '../../../table/draw'
import { BALL } from '../../../table/layout'
const a = Number(process.argv[2]), b = Number(process.argv[3])
console.log('whole', whole())
for (let n = a; n <= b; n++) {
  const out: any[] = []
  draw({ n } as never, out as never)
  const balls = out.filter((s) => s.kind === 'ball')
  const p = partsAt(takeFrame(n)) as any
  const anchors = out.filter((s) => s.kind === 'anchor' && (s.part === 'pinball-steel' || s.part === 'table-hardware' || s.part === 'pinball-ramp')).map((s) => `${s.part}:${s.id.slice(s.id.lastIndexOf('.') + 1)}`)
  console.log(n, 'take', takeFrame(n), 'ramp', p.ramp, 'balls', balls.map((s) => `${s.id} part ${s.part} zone ${zoneAt(s.y + s.h / 2)} at ${((s.x + s.w / 2) / BALL).toFixed(2)},${((s.y + s.h / 2) / BALL).toFixed(2)} z0 ${(s.z0 / BALL).toFixed(2)}`).join(' | '), '| anchors', anchors.join(' '))
}
