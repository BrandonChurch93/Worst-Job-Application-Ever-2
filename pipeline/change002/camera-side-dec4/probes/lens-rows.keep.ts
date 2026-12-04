import { it } from 'vitest'
import { writeFileSync } from 'node:fs'
import { at, nameAt, GRID } from '../src/scenes/fight/clock'
import { atOf, FOLDERS } from '../src/scenes/fight/contract'
import type { LensRow } from '../src/scenes/fight/kit/lens'

const CELLS = import.meta.glob<{ rows: readonly LensRow[]; lens: (a: ReturnType<typeof atOf>) => any; fades: (a: ReturnType<typeof atOf>) => readonly string[] }>('../src/scenes/fight/s*/lens.ts', { eager: true })
it('rows', () => {
  const out: string[] = []
  const rowOf = (n: number): { r: LensRow; i: string } | null => {
    const s = atOf(n), c = CELLS[`../src/scenes/fight/${FOLDERS[s.seq]}/lens.ts`]
    if (!c?.rows) return null
    const i = c.rows.findIndex((r) => n >= at(r.from) && n < at(r.until))
    return i < 0 ? null : { r: c.rows[i]!, i: `${s.seq}:${i}` }
  }
  let prev: { list: string; eye: number[]; target: number[]; row: string; id: string } | null = null
  for (let n = 0; n < GRID.frames; n++) {
    const s = atOf(n), c = CELLS[`../src/scenes/fight/${FOLDERS[s.seq]}/lens.ts`]!
    const pose = c.lens(s), list = [...c.fades(s)].join(' ') || 'none', q = rowOf(n)!
    const now = { list, eye: pose.eye as number[], target: pose.target as number[], row: q.i, id: q.r.id }
    if (!prev || prev.row !== now.row) {
      const jump = prev ? Math.hypot(now.eye[0]! - prev.eye[0]!, now.eye[1]! - prev.eye[1]!, now.eye[2]! - prev.eye[2]!) : 0
      const dir = (p: { eye: number[]; target: number[] }): number[] => { const d = [p.target[0]! - p.eye[0]!, p.target[1]! - p.eye[1]!, p.target[2]! - p.eye[2]!], l = Math.hypot(d[0]!, d[1]!, d[2]!); return [d[0]! / l, d[1]! / l, d[2]! / l] }
      const turn = prev ? (Math.acos(Math.min(1, dir(now)[0]! * dir(prev)[0]! + dir(now)[1]! * dir(prev)[1]! + dir(now)[2]! * dir(prev)[2]!)) * 180) / Math.PI : 0
      out.push(`ROW ${q.r.id} ${q.r.from} to ${q.r.until} film ${n + 7004} | typed ${(q.r.out ?? []).join(' ') || '-'} | keep ${(q.r.keep ?? []).join(' ') || '-'} | list ${list} | eyejump ${jump.toFixed(0)} turn ${turn.toFixed(1)}`)
    } else if (prev.list !== now.list) out.push(`INSIDE ${q.r.id} film ${n + 7004} ${nameAt(n).name} | was ${prev.list} | is ${list}`)
    prev = now
  }
  writeFileSync('/tmp/k1/zz-lens-rows.txt', out.join('\n') + '\n')
})
