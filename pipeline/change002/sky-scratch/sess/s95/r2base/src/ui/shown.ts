// The words on screen of a film line, kept apart from the text for the voice. A film line of content/narration.json may carry "screen":
// its phrases as shown, each with the word of the voice text it begins on, counted from 0 with the pause mark left out; an empty list shows nothing of the line.
// A phrase begins on the frame of its mark of the cut list where it names one, else at its own seconds from the line's first frame,
// else when the take says its word (wordStarts of the sound index, the start of the take's phrase the word opens, or the word's share of that phrase, a stand-in said so by exact false).
// It ends after its own frames, or at its own until, or where the next begins, or on the last frame the line had.
export interface ScreenPhrase { words: string; fromWord: number; seconds?: number; until?: number; mark?: string; frames?: number; note?: string }
export interface Shown { words: string; from: number; exact: boolean; until?: number; mark?: string; frames?: number }
interface Timed { from: number; to: number }
interface Caption { id: string; key: string; phrase: number; words: string; first: number; last: number; draft: boolean; loud: boolean; step?: { k: number; n: number }; whole?: string }

// How far past a frame's first instant, in frames, a mark may lie and still be taken as that frame: the cut list writes seconds to four places.
export const MARK_SLACK = 0.01
// The first frame that begins at or after a mark of the cut list.
export const markFrame = (seconds: number, fps: number): number => Math.ceil(seconds * fps - MARK_SLACK)

const counts = (text: string, pauseMark: string): number[] => text.split(pauseMark).map((part) => part.trim().split(/\s+/).filter((w) => w.length > 0).length).filter((n) => n > 0)

export function shownPhrases(screen: ScreenPhrase[], text: string, pauseMark: string, phrases: Timed[], wordStarts?: number[]): Shown[] {
  const n = counts(text, pauseMark)
  return screen.map((s) => {
    const ends = { ...(s.until !== undefined ? { until: s.until } : {}), ...(s.frames !== undefined ? { frames: s.frames } : {}) }
    if (s.mark !== undefined) return { words: s.words, from: 0, exact: true, mark: s.mark, ...ends }
    const known = s.seconds ?? wordStarts?.[s.fromWord]
    if (known !== undefined) return { words: s.words, from: known, exact: true, ...ends }
    let before = 0
    let p = 0
    while (p < n.length - 1 && before + n[p]! <= s.fromWord) before += n[p++]!
    const part = phrases[p]
    const j = s.fromWord - before
    if (!part || j < 0 || j >= n[p]!) throw new Error(`The voice text "${text}" has no word ${s.fromWord} for "${s.words}" to begin on`)
    return { words: s.words, from: part.from + ((part.to - part.from) * j) / n[p]!, exact: j === 0, ...ends }
  })
}

// The captions of the film with the lines that have words on screen of their own shown by those. `marks`: the cut list's, each with the frame it falls on.
// A phrase whose mark the film does not have is not shown and is given back in `missing`.
export function screenCaptions<C extends Caption>(caps: C[], lines: { id: string; frame: number }[], fps: number, shownOf: (key: string) => Shown[] | null, marks: { name: string; frame: number }[] = [], missing: { key: string; words: string; mark: string }[] = []): C[] {
  const out: C[] = []
  const done = new Set<string>()
  for (const cap of caps) {
    const shown = cap.step ? null : shownOf(cap.key)
    const at = lines.find((l) => l.id === cap.id)
    if (!shown || !at) {
      out.push(cap)
      continue
    }
    if (done.has(cap.id)) continue
    done.add(cap.id)
    const end = Math.max(...caps.filter((c) => c.id === cap.id).map((c) => c.last))
    const firsts = shown.map((s) => (s.mark === undefined ? at.frame + Math.round(s.from * fps) : marks.find((m) => m.name === s.mark && m.frame >= at.frame)?.frame ?? null))
    shown.forEach((s, k) => {
      const first = firsts[k]
      if (first === null || first === undefined) {
        missing.push({ key: cap.key, words: s.words, mark: s.mark ?? '' })
        return
      }
      const next = firsts.slice(k + 1).find((f) => f !== null)
      const own = s.frames !== undefined ? first + s.frames : s.until !== undefined ? at.frame + Math.round(s.until * fps) : end + 1
      const last = Math.min(own, next ?? Infinity) - 1
      if (last >= first) out.push({ ...cap, phrase: k, words: s.words, first, last })
    })
  }
  return out
}
