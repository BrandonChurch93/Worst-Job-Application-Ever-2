// Scratch probe (never wired): the table's models and lamps by place, and where the steel ball is on a run of frames of sequence 4.
import { table } from '../../../table/layout'
import { draw } from '../s04/table'
import { BALL } from '../../../table/layout'
console.log(Object.keys(table))
for (const m of table.models) console.log('model', m.id, m.box.map((v: number) => v.toFixed(2)).join(','), 'h', (m as any).h)
for (const k of ['lamps', 'bumpers', 'lights', 'inserts'] as const) { const v = (table as any)[k]; if (v) console.log(k, v.length, JSON.stringify(v.slice(0, 40)).slice(0, 1500)) }
for (let n = Number(process.argv[2]); n <= Number(process.argv[3]); n += 2) {
  const out: any[] = []
  draw({ n } as never, out as never)
  console.log(n, out.filter((s) => s.kind === 'ball').map((s) => `${s.id} ${((s.x + s.w / 2) / BALL).toFixed(2)},${((s.y + s.h / 2) / BALL).toFixed(2)} z0 ${(s.z0 / BALL).toFixed(2)}`).join(' | '))
}
