// The words on screen of a film line, kept apart from the text for the voice. A film line of content/narration.json may carry "screen":
// its phrases as shown, each with the word of the voice text it begins on, counted from 0 with the pause mark left out.
// A phrase begins when the take says that word: at the take's word time where the sound index has one (wordStarts), else at the seconds
// measured for it and written beside it, else at the start of the take's phrase the word opens, else at the word's share of that phrase,
// which is a stand-in and is said so (exact false).
export interface ScreenPhrase { words: string; fromWord: number; seconds?: number }
export interface Shown { words: string; from: number; exact: boolean }
interface Timed { from: number; to: number }
interface Caption { id: string; key: string; phrase: number; words: string; first: number; last: number; draft: boolean; loud: boolean; step?: { k: number; n: number }; whole?: string }

const counts = (text: string, pauseMark: string): number[] => text.split(pauseMark).map((part) => part.trim().split(/\s+/).filter((w) => w.length > 0).length).filter((n) => n > 0)

export function shownPhrases(screen: ScreenPhrase[], text: string, pauseMark: string, phrases: Timed[], wordStarts?: number[]): Shown[] {
  const n = counts(text, pauseMark)
  return screen.map((s) => {
    const known = wordStarts?.[s.fromWord] ?? s.seconds
    if (known !== undefined) return { words: s.words, from: known, exact: true }
    let before = 0
    let p = 0
    while (p < n.length - 1 && before + n[p]! <= s.fromWord) before += n[p++]!
    const part = phrases[p]
    const j = s.fromWord - before
    if (!part || j < 0 || j >= n[p]!) throw new Error(`The voice text "${text}" has no word ${s.fromWord} for "${s.words}" to begin on`)
    return { words: s.words, from: part.from + ((part.to - part.from) * j) / n[p]!, exact: j === 0 }
  })
}

// The captions of the film with the lines that have words on screen of their own shown by those: from the line's frame to the last frame it had.
export function screenCaptions<C extends Caption>(caps: C[], lines: { id: string; frame: number }[], fps: number, shownOf: (key: string) => Shown[] | null): C[] {
  const out: C[] = []
  const done = new Set<string>()
  for (const cap of caps) {
    const shown = cap.step ? null : shownOf(cap.key)
    const at = lines.find((l) => l.id === cap.id)
    if (!shown || !shown.length || !at) {
      out.push(cap)
      continue
    }
    if (done.has(cap.id)) continue
    done.add(cap.id)
    const end = Math.max(...caps.filter((c) => c.id === cap.id).map((c) => c.last))
    const firsts = shown.map((s) => at.frame + Math.round(s.from * fps))
    shown.forEach((s, k) => {
      const last = (firsts[k + 1] ?? end + 1) - 1
      if (last >= firsts[k]!) out.push({ ...cap, phrase: k, words: s.words, first: firsts[k]!, last })
    })
  }
  return out
}
