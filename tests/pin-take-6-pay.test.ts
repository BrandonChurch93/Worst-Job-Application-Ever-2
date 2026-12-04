import { describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

// The pay-out's steps as one list of frames behind the first, tried in the take's own tool by tools/zz-pin_take_6/trial.mjs (no file of the tool is
// changed) on the eleventh lay: once without the word, once with it.
type Name = { name: string; n: number; t: number; kind: string; id?: string }
type Take = { length: number; names: Name[]; frames: Record<string, number> } & Record<string, unknown>

const dir = mkdtempSync(path.join(tmpdir(), 'pay-'))
const run = (steps: string | null): string => {
  const out = path.join(dir, steps === null ? 'off.json' : 'on.json')
  const env = { ...process.env }
  delete env.TAKE_STRIKER
  delete env.TAKE_END
  delete env.TAKE_PAY_STEPS
  if (steps !== null) env.TAKE_PAY_STEPS = steps
  const r = spawnSync('node', ['tools/zz-pin_take_6/trial.mjs', 'eleventh', 'pipe', out], { env, encoding: 'utf8' })
  if (r.status !== 0) throw new Error(r.stderr)
  return readFileSync(out, 'utf8')
}
const md5 = (s: string): string => createHash('md5').update(s).digest('hex')
const steps = [0, 2, 4, 4, 6, 6]
const offText = run(null)
const off = JSON.parse(offText) as Take
const take = JSON.parse(run(JSON.stringify(steps))) as Take
const at = (name: string, of: Take = take): number => of.names.find((x) => x.name === name)!.n
const pay = (x: { name: string }): boolean => x.name.startsWith('window')

describe('the pay-out\'s steps, behind their word, on the eleventh lay', () => {
  it('without the word gives the lay that stands, bit for bit', () => {
    expect(md5(offText)).toBe(md5(readFileSync('src/scenes/pinball/take-eleventh-pipe.json', 'utf8')))
  })
  it('keeps the first step on its frame and lays each step the list\'s frames behind it', () => {
    const first = at('window.1', off)
    expect(at('window.1')).toBe(first)
    expect(at('windowFirst')).toBe(first)
    steps.forEach((s, i) => expect(at('window.' + (i + 1))).toBe(first + s))
  })
  it('bursts the roof alone, after the last step, four frames sooner than before, and before the flipper\'s thud', () => {
    const roof = at('windowsRoof')
    expect(roof).toBe(at('window.6') + 2)
    expect(roof).toBe(at('windowsRoof', off) - 4)
    expect(take.names.filter((x) => x.n === roof).map((x) => x.name)).toEqual(['windowsRoof'])
    expect(roof).toBeLessThan(at('flipperThud'))
    expect(roof % 2).toBe(0)
  })
  it('moves nothing else: every other name, every leg and the length are the lay\'s own', () => {
    expect(take.names.filter((x) => !pay(x))).toEqual(off.names.filter((x) => !pay(x)))
    expect(take.length).toBe(off.length)
    for (const k of Object.keys(off)) if (k !== 'names' && k !== 'frames') expect(take[k]).toEqual(off[k])
    const rest = (t: Take) => Object.entries(t.frames).filter(([k]) => !k.startsWith('window'))
    expect(rest(take)).toEqual(rest(off))
  })
})
