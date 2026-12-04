import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import type { ScreenFile } from '../src/ui/shown'
import { CAPTIONS, SEQUENCES, at } from '../src/scenes/fight/clock'
import { captionsOf } from '../src/scenes/fight/kit/words'
import { scene } from '../src/scenes/fight'
import { captions as s0 } from '../src/scenes/fight/s0-bars-001-004/words'
import { captions as s3 } from '../src/scenes/fight/s3-bars-017-024/words'

const screen = JSON.parse(readFileSync(path.resolve(__dirname, '../content/film-screen.json'), 'utf8')) as ScreenFile

// The words Thursday's film may show: every phrase, every line shown without a voice, every marked phrase, and a line of several phrases as one whole.
function approved(file: ScreenFile): Set<string> {
  const out = new Set<string>()
  for (const l of Object.values(file.lines)) {
    for (const w of l.unvoiced ?? []) out.add(w)
    const ws = (l.phrases ?? []).map((p) => p.words)
    for (const w of ws) out.add(w)
    if (ws.length > 1 && !ws.some((w, k) => k > 0 && w.startsWith(ws[k - 1]!))) out.add(ws.join(' '))
  }
  for (const m of file.marked ?? []) for (const p of m.phrases) out.add(p.words)
  return out
}

describe('the fight scene: the words on screen', () => {
  const shown = scene.captions()
  it('every caption row of the cue sheet stands word for word in the approved words of Thursday\'s film', () => {
    const known = approved(screen)
    expect(CAPTIONS.length).toBe(9)
    for (const c of CAPTIONS) expect(known.has(c.text), c.text).toBe(true)
    for (const c of shown) expect(known.has(c.text), c.text).toBe(true)
  })
  it('the scene shows the seven rows from running 5.1 on, each at the sheet\'s place, in order and never two at once', () => {
    const rows = CAPTIONS.filter((c) => c.seq !== 's0')
    expect(shown.map((c) => [c.from, c.to, c.text])).toEqual(rows.map((c) => [at(c.in), at(c.out), c.text]))
    expect(shown.length).toBe(7)
    shown.forEach((c, k) => {
      expect(c.from).toBeGreaterThanOrEqual(0)
      expect(c.to).toBeGreaterThan(c.from)
      if (k > 0) expect(c.from).toBeGreaterThanOrEqual(shown[k - 1]!.to)
    })
  })
  it('the two rows under the form page are left to the film as it stands', () => {
    expect(s0).toEqual([])
    expect(CAPTIONS.filter((c) => c.seq === 's0').every((c) => at(c.out) < 0)).toBe(true)
  })
  it('a sequence gives its own rows and no other', () => {
    for (const s of SEQUENCES) for (const c of captionsOf(s.id)) expect(at(c.in) >= s.frame && at(c.in) < s.frame + s.frames, `${s.id} ${c.in}`).toBe(true)
    expect(s3.map((c) => c.in)).toEqual(['17.2', '19.2', '21.2', '23.1'])
  })
  it('the line of the loans completes where its first part ends', () => {
    expect(at(s3[3]!.in)).toBe(at(s3[2]!.out))
    expect(s3[3]!.text.startsWith(s3[2]!.text)).toBe(true)
  })
})
