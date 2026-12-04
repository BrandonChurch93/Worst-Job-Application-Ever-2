// A probe of piece 4's effects layer on takes that lack names or lay two names on one frame (T127 dd 2). It is copied into tests/ to be run and is
// no test of the film. The reader of the take is stood in for: a name in `gone` is not in the take (asking its frame throws, as the take does);
// a name in `moved` falls on the frame of another name. Each frame of the sequence, whole and half, is drawn by the effects layer alone; no throw
// and no number that is not finite may come out.
import { expect, test, vi } from 'vitest'
const S = vi.hoisted(() => ({ gone: new Set<string>(), moved: {} as Record<string, string> }))
vi.mock('../src/scenes/pinball/kit/standin-s04-take', async (orig) => {
  const m = (await orig()) as typeof import('../src/scenes/pinball/kit/standin-s04-take')
  const frameOf = (name: string): number => { if (S.gone.has(name)) throw new Error(`take: no frame called ${name}`); return m.frameOf(S.moved[name] ?? name) }
  return { ...m, hasFrame: (name: string) => !S.gone.has(name) && m.hasFrame(S.moved[name] ?? name), frameOf }
})
import { draw } from '../src/scenes/pinball/s04/effects'
import { frameOf } from '../src/scenes/pinball/kit/standin-s04-take'

const finite = (x: unknown, path: string, bad: string[]): void => {
  if (typeof x === 'number') { if (!Number.isFinite(x)) bad.push(path) }
  else if (Array.isArray(x)) x.forEach((y, i) => finite(y, `${path}.${i}`, bad))
  else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) finite(y, `${path}.${k}`, bad)
}
const run = (gone: string[], moved: Record<string, string> = {}): { thrown: string[]; bad: string[]; shapes: number } => {
  S.gone = new Set(); S.moved = {}
  const first = frameOf('s04'), last = frameOf('s05') + 6
  S.gone = new Set(gone); S.moved = moved
  const thrown: string[] = [], bad: string[] = []
  let shapes = 0
  for (let n = first; n <= last; n += 0.5) {
    const out: unknown[] = []
    try { draw({ n } as never, out as never) } catch (e) { thrown.push(`${n}: ${(e as Error).message} @ ${((e as Error).stack ?? "").split("\n").slice(1, 5).map((x) => x.trim().replace(/^at /, "").replace(/\(.*\/src\//, "(")).join(" < ")}`); continue }
    shapes += out.length
    out.forEach((s, i) => finite(s, `${n}#${i}`, bad))
  }
  return { thrown, bad, shapes }
}
const CASES: [string, string[], Record<string, string>][] = [
  ['the take as it is', [], {}],
  ['no wind-up, no door, no lamps out', ['windUp', 'doorLit', 'lampsOut', 'catchHeld', 'steelHome'], {}],
  ['no clicks', ['click2', 'click3', 'windUp', 'doorLit'], {}],
  ['no click3', ['click3'], {}],
  ['no steel blow, no kick back', ['steelHit', 'steelOut', 'kickBack'], {}],
  ['no sign, no bank, no click1', ['signHit', 'bank.2', 'bank.1', 'click1'], {}],
  ['not lit by name', ['houseKick'], {}],
  ['door, wind-up and click3 on one frame', [], { doorLit: 'click3', windUp: 'click3' }],
  ['a double click: all four on click2', [], { doorLit: 'click2', windUp: 'click2', click3: 'click2', lampsOut: 'click2' }],
  ['lamps out after click2', [], { lampsOut: 'windUp' }],
  ['every name of the sequence gone', ['click1', 'bank.1', 'bank.2', 'signHit', 'kickBack', 'steelOut', 'steelHit', 'lampsOut', 'steelHome', 'click2', 'catchHeld', 'doorLit', 'windUp', 'click3', 'houseKick', 'houseDoors', 'flipperOn', 'heRolls'], {}]
]
test('piece 4 effects on takes that lack names', () => {
  const lines: string[] = []
  let faults = 0
  for (const [label, gone, moved] of CASES) {
    const r = run(gone, moved)
    faults += r.thrown.length + r.bad.length
    lines.push(`GONE ${label}: thrown ${r.thrown.length}${r.thrown[0] ? ' (' + r.thrown[0] + ')' : ''}; not finite ${r.bad.length}${r.bad[0] ? ' (' + r.bad[0] + ')' : ''}; shapes ${r.shapes}`)
  }
  console.log(lines.join('\n'))
  expect(faults).toBe(0)
})
