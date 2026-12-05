import { captionLow, type CaptionLine, type CaptionSource } from '../../../ui/said'
import type { SeqId } from '../clock'
import { clock, cut55, plan53, PLAN } from '../clock/now'
import type { SeqId as SeqId53 } from '../clock/plan53'
import type { Caption } from '../contract'

const { at, GRID } = clock
// The rows of the cut that plays (the clock's switch): the 55-bar cut as committed.
const CAPTIONS: readonly { seq: string; in: string; out: string; text: string }[] = clock.CAPTIONS

// The scene frame a place of the words stands on. In the 55-bar cut it is the clock's own frame. In the cut of 53 bars a place inside bars carried from
// the 55-bar cut stands where that cut has the same place of the music, moved by the run's whole shift, so a carried line begins and ends on the frames it
// has there; the clock's own rounding can lie one frame beside it. A place in bars only the new cut plays keeps the clock's frame.
export const lineFrame = (name: string): number => {
  const n = at(name)
  const t = PLAN === 'plan53' ? plan53.today(n) : null
  return t ? cut55.at(cut55.nameAt(t.frame).name) + t.run.shift : n
}

// The words on screen of a sequence: the caption rows the cue sheet has for it, as the clock's table holds them. No place and no word is typed here.
export const captionsOf = (seq: SeqId | SeqId53): readonly Caption[] => CAPTIONS.filter((c) => c.seq === seq).map((c) => ({ in: c.in, out: c.out, text: c.text }))

// A row as a line of the site's own caption panel (makeCaption of src/ui/said.ts): its seconds are the scene's, 0 on the scene's first frame.
// A row whose bars the cut drops has no frame and gives a line of no length, which the panel never shows.
export const panelLine = (row: Caption): CaptionLine => ({ id: `fight.${row.in}`, words: row.text, start: lineFrame(row.in) / GRID.fps, end: lineFrame(row.out) / GRID.fps })

// Every row of the scene, the two under the form page too, with the scene's frames it stands on: from `first` up to, not with, `until`.
export const panelRows = (): { first: number; until: number; line: CaptionLine }[] => CAPTIONS.map((c) => ({ first: lineFrame(c.in), until: lineFrame(c.out), line: panelLine(c) }))

// What the panel reads on a frame of the scene: makeCaption(() => panelAt(n)) shows the row of that frame and nothing between rows.
export const panelAt = (n: number): CaptionSource => ({ now: n / GRID.fps, lines: panelRows().map((r) => r.line) })

// The lower edge of the panel on the fight's page, in pixels of the 1920 by 1080 page: the site's own place for the boss page.
export const PANEL_LOW: number = captionLow('step4')
