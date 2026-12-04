// The words on screen of the film, kept apart from the text for the voice: content/film-screen.json, read by the film's captions tool alone.
// The live site does not read it: there a line is shown by the phrases of its voice text.
// A film line with an entry is shown by the phrases of that entry and not by its voice text; an empty list shows nothing of the line.
// A phrase begins in the frame its `seconds` after the line's first frame fall in, or on the frame of its mark of the cut list where it names one.
// It ends after its own frames, or with the frame its `until` falls in, or where the next begins, or on the last frame the line had.
// A line with `laid` is not counted from the frame the film's list gives it: its take ends on the frame before that mark, so it begins the take's length before it.
// A line that builds on marks (the shout) keeps its steps: each phrase of its entry holds all the words said up to that step.
// A line under `marked` is one no take is laid for: it is no line of the film's list and is shown on a mark of the cut list, see markedCaptions.
export interface ScreenPhrase { words: string; seconds?: number; until?: number; mark?: string; frames?: number; voice: string; cut?: string; note?: string }
export interface ScreenLine { line: string; laid?: { before: string; seconds: number }; phrases: ScreenPhrase[]; unvoiced?: string[]; note?: string }
export interface MarkedLine { line: string; key: string; begins?: string; ends?: string; early?: number; place?: string; held?: string; phrases: ScreenPhrase[]; note?: string }
export interface ScreenFile { lines: Record<string, ScreenLine>; marked?: MarkedLine[]; places?: { what?: string; lowerEdge: Record<string, number>; asideWhat?: string; aside?: AsidePhrase[] } }
export interface AsidePhrase { key: string; phrase: number; frames: [number, number]; right: number; down?: number; counted: string }
export interface Mark { name: string; frame: number; listFrame?: number; beat?: string }
export interface MarkedCaption { id: string; key: string; phrase: number; words: string; first: number; last: number; draft: boolean; loud: boolean; voice: string; place?: string }
interface Caption { id: string; key: string; phrase: number; words: string; first: number; last: number; draft: boolean; loud: boolean; step?: { k: number; n: number }; whole?: string; voice?: string }

// How far past a frame's first instant, in frames, a time may lie and still be taken as that frame: the cut list and the screen file write seconds to four places.
export const MARK_SLACK = 0.01
// The first frame that begins at or after a mark of the cut list.
export const markFrame = (seconds: number, fps: number): number => Math.ceil(seconds * fps - MARK_SLACK)
// The frame a time falls in.
export const frameOf = (seconds: number, fps: number): number => Math.floor(seconds * fps + MARK_SLACK)

const asideOf = (file: ScreenFile, cap: { key: string; phrase: number; first: number; last: number }): AsidePhrase | undefined =>
  file.places?.aside?.find((p) => p.key === cap.key && p.phrase === cap.phrase && p.frames[0] === cap.first && p.frames[1] === cap.last)

// How far right of the middle a phrase stands, in pixels of the 1920 by 1080 page: what the screen file gives it on exactly the frames named there, else 0.
export const asideRight = (file: ScreenFile, cap: { key: string; phrase: number; first: number; last: number }): number => asideOf(file, cap)?.right ?? 0

// How far below its row the same phrase stands, in the same pixels and on the same frames, else 0.
export const asideDown = (file: ScreenFile, cap: { key: string; phrase: number; first: number; last: number }): number => asideOf(file, cap)?.down ?? 0

// The captions of the film with every line that has an entry in the screen file shown by that entry. `marks`: the cut list's, each with the first frame at or after it
// and the frame the list itself gives it. A phrase whose mark the film does not have is not shown and is given back in `missing`.
export function screenCaptions<C extends Caption>(caps: C[], lines: { id: string; frame: number }[], fps: number, file: ScreenFile, marks: Mark[] = [], missing: { key: string; words: string; mark: string }[] = []): C[] {
  const out: C[] = []
  const done = new Set<string>()
  for (const cap of caps) {
    const entry = file.lines[cap.key]
    const at = lines.find((l) => l.id === cap.id)
    if (!entry || !at) {
      out.push(cap)
      continue
    }
    if (done.has(cap.id)) continue
    done.add(cap.id)
    const end = Math.max(...caps.filter((c) => c.id === cap.id).map((c) => c.last))
    const before = entry.laid ? marks.find((m) => m.name === entry.laid!.before && m.frame >= at.frame) : undefined
    const base = entry.laid ? (before ? (before.listFrame ?? before.frame) - markFrame(entry.laid.seconds, fps) : null) : at.frame
    const firsts = entry.phrases.map((p) => {
      if (base === null) return null
      if (p.mark !== undefined) return marks.find((m) => m.name === p.mark && m.frame >= base)?.frame ?? null
      if (p.seconds === undefined) throw new Error(`"${p.words}" of ${cap.key} has neither seconds nor a mark to begin on`)
      return base + frameOf(p.seconds, fps)
    })
    entry.phrases.forEach((p, k) => {
      const first = firsts[k]
      if (first === null || first === undefined || base === null) {
        missing.push({ key: cap.key, words: p.words, mark: p.mark ?? entry.laid?.before ?? '' })
        return
      }
      const next = firsts.slice(k + 1).find((f) => f !== null)
      const own = p.frames !== undefined ? first + p.frames : p.until !== undefined ? base + markFrame(p.until, fps) : end + 1
      const last = Math.min(own, next ?? Infinity) - 1
      if (last < first) return
      const built = cap.step ? { step: { k, n: entry.phrases.length }, whole: entry.phrases[entry.phrases.length - 1]!.words } : {}
      out.push({ ...cap, phrase: k, words: p.words, first, last, voice: p.voice, ...built })
    })
  }
  return out
}

// The lines of the screen file that no take is laid for stand on a mark of the cut list, the one of that name inside the beat their key begins with:
// a line that `begins` on it counts its seconds from the mark's frame, a line that `ends` on it has its last phrase end on the frame before the mark,
// or `early` seconds before that.
// A line whose mark the film does not have, or that would begin before the film, is not shown and is given back in `missing`;
// so is one that would stand on a frame a phrase of `spoken` stands on, with the key of that line in `over`, and one the file holds back, with its `held` saying why.
export function markedCaptions(file: ScreenFile, fps: number, marks: Mark[], missing: { key: string; words: string; mark: string; over?: string; held?: string }[] = [], spoken: { key: string; first: number; last: number }[] = []): MarkedCaption[] {
  const out: MarkedCaption[] = []
  for (const l of file.marked ?? []) {
    const name = l.begins ?? l.ends ?? ''
    if (l.held !== undefined) {
      for (const p of l.phrases) missing.push({ key: l.key, words: p.words, mark: name, held: l.held })
      continue
    }
    const mark = marks.find((m) => m.name === name && m.beat === l.key.slice(0, l.key.lastIndexOf('.')))
    const until = l.phrases[l.phrases.length - 1]?.until
    const base = !mark || until === undefined ? null : l.ends !== undefined ? mark.frame - Math.round((l.early ?? 0) * fps) - markFrame(until, fps) : mark.frame
    if (base === null || base < 0 || l.phrases.some((p) => p.seconds === undefined || p.until === undefined)) {
      for (const p of l.phrases) missing.push({ key: l.key, words: p.words, mark: name })
      continue
    }
    const caps = l.phrases.map((p, k) => ({ id: `line.${l.key}`, key: l.key, phrase: k, words: p.words, first: base + frameOf(p.seconds!, fps), last: base + markFrame(p.until!, fps) - 1, draft: false, loud: false, voice: p.voice, ...(l.place !== undefined ? { place: l.place } : {}) }))
    const over = spoken.find((s) => caps.some((c) => c.first <= s.last && s.first <= c.last))
    if (over) for (const p of l.phrases) missing.push({ key: l.key, words: p.words, mark: name, over: over.key })
    else out.push(...caps)
  }
  return out
}
