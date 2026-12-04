import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import type { ScreenFile } from '../src/ui/shown'
import { CAPTIONS, GRID, SEQUENCES, at } from '../src/scenes/fight/clock'
import { PANEL_LOW, captionsOf, panelAt, panelRows } from '../src/scenes/fight/kit/words'
import { captionAt, captionLow } from '../src/ui/said'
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

// A row of the scene that follows the approved voice text letter for letter where Thursday's film shows another mark, and Thursday's form of it
// (the lead's ruling of 2:47 AM MT, December 4, as the fight director sent it at 2:49 AM: the approved text of line B1 ends in an exclamation mark).
// The row stands in either form until the clock is rebuilt from the sheet.
const RULED: Record<string, string> = { 'Two-factor authentication engages!': 'Two-factor authentication engages.' }

// A row with no frame: only a row whose every bar the cut drops can have none. A dropped bar keeps its number and takes no time.
const none = (c: { in: string; out: string }): boolean => at(c.out) === at(c.in)
const barGone = (b: number): boolean => at(`${b}.1`) === at(`${b + 1}.1`)
const allGone = (c: { in: string; out: string }): boolean => {
  const last = c.out.endsWith('.1') ? parseInt(c.out, 10) - 1 : parseInt(c.out, 10)
  for (let b = parseInt(c.in, 10); b <= last; b++) if (!barGone(b)) return false
  return true
}

describe('the fight scene: the words on screen', () => {
  const shown = scene.captions()
  it('only a row whose every bar the cut drops is left without a frame', () => {
    for (const c of CAPTIONS) expect(none(c), c.in).toBe(allGone(c))
  })
  it('every caption row of the cue sheet stands word for word in the approved words of Thursday\'s film, but a row ruled to follow the approved voice text', () => {
    const known = approved(screen)
    const stands = (text: string): boolean => known.has(text) || (RULED[text] !== undefined && known.has(RULED[text]!))
    expect(CAPTIONS.length).toBe(9)
    for (const c of CAPTIONS) expect(stands(c.text), c.text).toBe(true)
    for (const c of shown) expect(stands(c.text), c.text).toBe(true)
    for (const [row, thursday] of Object.entries(RULED)) expect(row.slice(0, -1)).toBe(thursday.slice(0, -1))
  })
  it('the scene shows the seven rows from running 5.1 on, each at the sheet\'s place, in order and never two at once', () => {
    const rows = CAPTIONS.filter((c) => c.seq !== 's0')
    expect(shown.map((c) => [c.from, c.to, c.text])).toEqual(rows.map((c) => [at(c.in), at(c.out), c.text]))
    expect(shown.length).toBe(7)
    shown.forEach((c, k) => {
      expect(c.from).toBeGreaterThanOrEqual(0)
      if (none(rows[k]!)) expect(c.to).toBe(c.from)
      else expect(c.to).toBeGreaterThan(c.from)
      if (k > 0) expect(c.from).toBeGreaterThanOrEqual(shown[k - 1]!.to)
    })
  })
  it('the two rows under the form page are left to the film as it stands', () => {
    expect(s0).toEqual([])
    expect(CAPTIONS.filter((c) => c.seq === 's0').every((c) => at(c.out) <= 0)).toBe(true)
  })
  it('a sequence gives its own rows and no other', () => {
    for (const s of SEQUENCES) for (const c of captionsOf(s.id)) expect(at(c.in) >= s.frame && (at(c.in) < s.frame + s.frames || none(c)), `${s.id} ${c.in}`).toBe(true)
    expect(s3.map((c) => c.in)).toEqual(['17.2', '19.2', '21.2', '23.1'])
  })
  it('the line of the loans completes where its first part ends', () => {
    expect(at(s3[3]!.in)).toBe(at(s3[2]!.out))
    expect(s3[3]!.text.startsWith(s3[2]!.text)).toBe(true)
  })
  it('the panel reads every row of the table on the frames it stands on and nothing between rows', () => {
    const rows = panelRows()
    expect(rows.map((r) => r.line.words)).toEqual(CAPTIONS.map((c) => c.text))
    for (const [i, r] of rows.entries()) {
      expect(r.first).toBe(at(CAPTIONS[i]!.in))
      expect(r.until).toBe(at(CAPTIONS[i]!.out))
      expect(r.line.start).toBe(r.first / GRID.fps)
      if (none(CAPTIONS[i]!)) { expect(captionAt(panelAt(r.first))?.words).not.toBe(r.line.words); continue }
      expect(captionAt(panelAt(r.first))?.words).toBe(r.line.words)
      expect(captionAt(panelAt(r.until - 1))?.words).toBe(r.line.words)
      expect(captionAt(panelAt(r.first - 1))?.words).not.toBe(r.line.words)
    }
    expect(captionAt(panelAt(at('10.1')))).toBeNull()
  })
  it('the panel lies at the site\'s own place for the boss page', () => {
    expect(PANEL_LOW).toBe(captionLow('step4'))
  })
})
