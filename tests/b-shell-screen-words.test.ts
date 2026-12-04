import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { narration } from '../src/copy'
import { standIns } from '../src/audio/standin'
import { CAPTION } from '../src/ui/said'
import { MARK_SLACK, asideRight, frameOf, markFrame, markedCaptions, screenCaptions, type ScreenFile, type ScreenLine } from '../src/ui/shown'

// The thirteen approved texts as shown on the film's screen: the text for the voice without its bracketed tags;
// lines 2 and B1 keep the full stop where the voice text has an exclamation mark, line 7 keeps one exclamation mark.
const APPROVED: Record<string, string> = {
  '1': 'Ahh. Here we have another job applicant, desperately hoping to pay their rent. Poor fool. They must have forgotten it is 2026.',
  N1: 'The position is only entry level, but requires at least five years of experience.',
  '2': 'The application has sensed a candidate. ATS systems activate.',
  N3: 'Attention to detail was listed under required skills.',
  N4: 'The applicant is fighting for a document that no human will ever read.',
  '3': 'No need to worry about the shredded resume. It will need to be completely retyped anyway.',
  '5': 'The applicant must perform an assessment before continuing.',
  '6': 'Still foggy from the assessment, the applicant carries on. They declare themselves human. Security flags this as unusual activity.',
  B1: 'Two-factor authentication engages.',
  '7': 'The applicant has nothing left. They consider closing the Chrome tab. But then they remember their... STUDENT LOANS!',
  '8': 'After careful consideration, the company has decided to move forward with other candidates.',
  '9': 'On to the next application.',
  S: 'I have ten years of experience',
}
// The film lines that are not one of the thirteen and show nothing.
const NOT_OF_THE_THIRTEEN = ['step2.crank.0', 'step2.crank.1', 'boss.unfold.0', 'boss.unfold.2']
// Line 7 on the film's own lay: the heard words end this many seconds after the line's first frame, and STUDENT LOANS! stands this many frames from the first frame of the power-up.
const HEARD_UNTIL = 1.793
const LOANS = { mark: 'power-up', frames: 64 }
// The shout's take ends on the frame before this mark and is this long.
const SHOUT = { before: 'finish-fire', seconds: 4.015 }
const VOICES = ['approved words', 'older words', 'no voice']
// A break of the voice is this long or longer (the sound helper's measure); a shorter gap parts two phrases only at a second cut.
const BREAK_SECONDS = 0.15
// The second cuts of the film as laid on December 2, by line and phrase: line 1 after "applicant,", line 8 after "decided" and after "forward".
// Line 8 also keeps its cuts after "consideration," and after "company" from before: joined, its first panel hid words of the Decision page on frames 13540 and 13567 while the lens pushed in under it.
// The four approved texts no take is laid for are shown with no voice, for the review film of December 3 alone: each on its mark of the cut list, in the beat its key begins with.
// N1 ends 32 frames before the press on Apply, so that the arrow on its way to the button does not pass under its panel; the other three begin on their mark.
// By the Builder's word of December 2, 9:03 PM MT. N3 lies in the band of step 1 between the heading and the field, a place of the film's own (his word of 10:56 PM MT): over the keyboard the arrow stood under it.
const MARKED: Record<string, { key: string; begins?: string; ends?: string; early?: number; place?: string }> = {
  N1: { key: 'marketing.apply.N1', ends: 'button-press', early: 0.5333 },
  N3: { key: 'step1.email.N3', begins: 'slab-drop', place: 'step1.band' },
  N4: { key: 'step1.tug.N4', begins: 'arms-out' },
  B1: { key: 'boss.unfold.B1', begins: 'arena-split' },
}
// A marked line the screen file holds back is not shown; none is (the Builder's word of December 2, 9:03 PM MT: a placement fault is named and keeps no line out).
const HELD: string[] = []
// N1's second phrase is ended early for the arrow and so stands off the pace, at 20.1 characters a second: the second its last phrase ends on (the Builder, December 2, 9:03 PM MT).
const OFF_PACE: Record<string, number> = { 'N1 1': 4.4333 }
// With no recording they are timed at the narrator's pace on the laid takes that say the approved words: this many characters a second, spaces counted, and the screen clear this long between two phrases of one sentence.
const PACE = { charactersASecond: 16.45, clauseGapSeconds: 0.1 }
// The seven heard stretches the pace is of, as the sound helper measured them on the lay of December 2: the words and the frames from first to last sound.
const PACED: [string, number, number][] = [
  ['Ahh. Here we have another job applicant, desperately hoping to pay their rent.', 9.9, 270.6],
  ['Poor fool.', 282.4, 325.9],
  ['They must have forgotten it is 2026.', 338.4, 462.1],
  ['The application has sensed a candidate.', 1238.3, 1398.2],
  ['They declare themselves human.', 6550.2, 6656.4],
  ['After careful consideration, the company has decided to move forward with other candidates.', 13357.4, 13718.9],
  ['On to the next application.', 13738.2, 13817.0],
]
const SECOND_CUTS = ['marketing.stroll.0 0', 'decision.letter.0 0', 'decision.letter.0 1', 'decision.letter.0 2', 'decision.letter.0 3']

const src = path.resolve(__dirname, '../src')
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith('.ts') ? [path.join(dir, e.name)] : []))
const kept = <T>(file: string): T => JSON.parse(readFileSync(path.resolve(__dirname, '..', file), 'utf8')) as T
const screen = kept<ScreenFile & { pace: { charactersASecond: number; clauseGapSeconds: number } }>('content/film-screen.json')
const marked = screen.marked ?? []
const film = narration.film as unknown as Record<string, { text: string; screen?: unknown }[]>
const cap = (id: string, phrase: number, first: number, last: number, step?: { k: number; n: number }) => ({ id: `line.${id}`, key: id, phrase, words: `${id} ${phrase}`, first, last, draft: false, loud: false, ...(step ? { step, whole: `${id} whole` } : {}) })
const fileOf = (lines: Record<string, Partial<ScreenLine>>): ScreenFile => ({ lines: Object.fromEntries(Object.entries(lines).map(([key, l]) => [key, { line: key, phrases: [], ...l }])) })
const rows = (caps: { key: string; phrase: number; words: string; first: number; last: number }[]) => caps.map((c) => [c.key, c.phrase, c.words, c.first, c.last])

describe('the words on screen of the film, kept apart from the text for the voice', () => {
  it('takes a mark of the cut list as the first frame that begins at or after it, and a time as the frame it falls in', () => {
    expect(markFrame(135.0917, 60)).toBe(8106)
    expect(markFrame(145.775, 60)).toBe(8747)
    expect(markFrame(100, 60)).toBe(6000)
    expect(markFrame(100 + 0.00005, 60)).toBe(6000)
    expect(markFrame(100 + 2 * MARK_SLACK / 60, 60)).toBe(6001)
    expect(frameOf(0.165, 60)).toBe(9)
    expect(frameOf(2.9, 60)).toBe(174)
    expect(frameOf(4.7067, 60)).toBe(282)
    expect(frameOf(0, 60)).toBe(0)
  })

  it('shows a line with an entry by its phrases, each from the frame its seconds fall in to the frame its until falls in, one with no end of its own to the last frame the line had, and leaves every other line as it was', () => {
    const caps = [cap('a.0', 0, 10, 19), cap('b.0', 0, 102, 129), cap('b.0', 1, 130, 173), cap('b.0', 2, 174, 248), cap('c.0', 0, 300, 320)]
    const lines = [{ id: 'line.a.0', frame: 10 }, { id: 'line.b.0', frame: 100 }, { id: 'line.c.0', frame: 300 }]
    const file = fileOf({ 'b.0': { phrases: [{ words: 'one', seconds: 0.165, until: 4.51, voice: VOICES[0]! }, { words: 'two', seconds: 4.7067, voice: VOICES[1]! }] } })
    const got = screenCaptions(caps, lines, 60, file)
    expect(rows(got)).toEqual([['a.0', 0, 'a.0 0', 10, 19], ['b.0', 0, 'one', 109, 370], ['c.0', 0, 'c.0 0', 300, 320]])
    expect((got.find((c) => c.words === 'one') as { voice?: string }).voice).toBe(VOICES[0])
    const long = screenCaptions([cap('b.0', 0, 102, 500)], lines, 60, file)
    expect(rows(long)).toEqual([['b.0', 0, 'one', 109, 370], ['b.0', 1, 'two', 382, 500]])
    expect(() => screenCaptions(caps, lines, 60, fileOf({ 'b.0': { phrases: [{ words: 'x', voice: VOICES[0]! }] } }))).toThrow()
  })

  it('ends a phrase after its own frames, begins one on its mark at or after the line, shows nothing of a line with an empty list, and gives back a phrase whose mark is not there', () => {
    const caps = [cap('a.0', 0, 10, 19), cap('b.0', 0, 102, 129), cap('b.0', 1, 130, 248), cap('d.0', 0, 260, 290)]
    const lines = [{ id: 'line.a.0', frame: 10 }, { id: 'line.b.0', frame: 100 }, { id: 'line.d.0', frame: 258 }]
    const file = fileOf({ 'a.0': {}, 'b.0': { phrases: [{ words: 'heard', seconds: 0, until: HEARD_UNTIL, voice: VOICES[0]! }, { words: 'LOUD', ...LOANS, voice: VOICES[2]! }] } })
    const marks = [{ name: 'power-up', frame: 40 }, { name: 'power-up', frame: 342 }, { name: 'power-up', frame: 900 }]
    expect(rows(screenCaptions(caps, lines, 60, file, marks))).toEqual([['b.0', 0, 'heard', 100, 207], ['b.0', 1, 'LOUD', 342, 405], ['d.0', 0, 'd.0 0', 260, 290]])
    const missing: { key: string; words: string; mark: string }[] = []
    expect(screenCaptions(caps, lines, 60, file, [], missing).map((c) => c.words)).toEqual(['heard', 'd.0 0'])
    expect(missing).toEqual([{ key: 'b.0', words: 'LOUD', mark: 'power-up' }])
    expect(screenCaptions(caps, lines, 60, file, [{ name: 'power-up', frame: 150 }]).map((c) => [c.words, c.first, c.last])).toEqual([['heard', 100, 149], ['LOUD', 150, 213], ['d.0 0', 260, 290]])
  })

  it('counts a line whose take ends before a mark from the take\'s length before that mark\'s frame of the list, and keeps the steps of a line that builds on marks', () => {
    const caps = [cap('s.0', 0, 1006, 1039, { k: 0, n: 3 }), cap('s.0', 1, 1040, 1077, { k: 1, n: 3 }), cap('s.0', 2, 1078, 1175, { k: 2, n: 3 })]
    const lines = [{ id: 'line.s.0', frame: 1000 }]
    const file = fileOf({ 's.0': { laid: SHOUT, phrases: [{ words: 'I', seconds: 0.0667, voice: VOICES[0]! }, { words: 'I am', seconds: 0.66, voice: VOICES[1]! }, { words: 'I am here', seconds: 1.3, voice: VOICES[0]! }] } })
    const marks = [{ name: 'finish-fire', frame: 1111, listFrame: 1110 }]
    const got = screenCaptions(caps, lines, 60, file, marks)
    expect(rows(got)).toEqual([['s.0', 0, 'I', 873, 907], ['s.0', 1, 'I am', 908, 946], ['s.0', 2, 'I am here', 947, 1175]])
    expect(got.map((c) => [c.step, c.whole])).toEqual([[{ k: 0, n: 3 }, 'I am here'], [{ k: 1, n: 3 }, 'I am here'], [{ k: 2, n: 3 }, 'I am here']])
    const missing: { key: string; words: string; mark: string }[] = []
    expect(screenCaptions(caps, lines, 60, file, [], missing)).toEqual([])
    expect(missing.map((m) => m.mark)).toEqual(['finish-fire', 'finish-fire', 'finish-fire'])
  })

  it('holds the thirteen approved texts as shown: every sentence is a phrase, or is named as not spoken by the laid take, or belongs to a text with no take laid that stands on a mark', () => {
    const of = new Map<string, string>()
    for (const l of Object.values(screen.lines)) {
      if (!(l.line in APPROVED)) continue
      const said = l.phrases.length && l.laid ? [l.phrases[l.phrases.length - 1]!.words] : l.phrases.map((p) => p.words)
      of.set(l.line, [...(l.unvoiced ?? []), ...said].join(' '))
    }
    for (const m of marked) {
      expect(of.has(m.line), m.line).toBe(false)
      of.set(m.line, m.phrases.map((p) => p.words).join(' '))
    }
    expect(Object.fromEntries(of)).toEqual(APPROVED)
    expect(Object.keys(screen.lines).filter((key) => !(screen.lines[key]!.line in APPROVED)).sort()).toEqual([...NOT_OF_THE_THIRTEEN].sort())
    for (const key of NOT_OF_THE_THIRTEEN) expect(screen.lines[key]!.phrases, key).toEqual([])
    for (const text of Object.values(APPROVED)) expect(/[[\]/]/.test(text), text).toBe(false)
    expect(Object.values(APPROVED).join(' ').split('!').length - 1).toBe(1)
  })

  it('gives every film line of the script an entry, each phrase a voice of the three kinds and times in order, and a phrase with no voice a mark', () => {
    const keys = Object.entries(film).flatMap(([beat, ls]) => ls.map((_, i) => `${beat}.${i}`))
    for (const key of keys) expect(screen.lines[key], key).toBeDefined()
    for (const [key, l] of Object.entries(screen.lines)) {
      let at = -1
      l.phrases.forEach((p, k) => {
        const name = `${key} phrase ${k}`
        expect(VOICES, name).toContain(p.voice)
        expect(p.mark !== undefined, name).toBe(p.voice === 'no voice')
        if (p.seconds === undefined) return
        expect(p.seconds, name).toBeGreaterThan(at)
        if (p.until !== undefined) expect(p.until, name).toBeGreaterThan(p.seconds)
        at = p.until ?? p.seconds
      })
    }
    expect(screen.lines['boss.unfold.1']!.phrases.map(({ note, voice, ...p }) => p)).toEqual([{ words: 'But then they remember their...', seconds: 0, until: HEARD_UNTIL }, { words: 'STUDENT LOANS!', ...LOANS }])
    expect(screen.lines['boss.finish.0']!.laid).toEqual(SHOUT)
  })

  it('breaks a line only where the voice breaks, but for the second cut: a phrase that would stand in two rows ends at the longest gap between its words and says so, and every phrase of the kept lists stands in one row', () => {
    const second: string[] = []
    for (const [key, l] of Object.entries(screen.lines)) {
      l.phrases.forEach((p, k) => {
        const next = l.phrases[k + 1]
        if (p.until === undefined || next?.seconds === undefined) return expect(p.cut, `${key} phrase ${k}`).toBeUndefined()
        const gap = next.seconds - p.until
        expect(gap < BREAK_SECONDS, `${key} phrase ${k} ends ${gap.toFixed(4)} s before the next`).toBe(p.cut !== undefined)
        if (p.cut !== undefined) second.push(`${key} ${k}`)
      })
    }
    expect(second).toEqual(SECOND_CUTS)
    for (const file of ['pipeline/change002/shell-film-captions.json', 'pipeline/change002/shell-film-captions-960x540.json']) {
      const plain = kept<{ captions: { key: string; phrase: number; step?: unknown; panel: { box: number[] } }[] }>(file).captions.filter((x) => !x.step)
      const row = Math.min(...plain.map((x) => x.panel.box[3]!))
      for (const x of plain) expect(x.panel.box[3], `${file} ${x.key} phrase ${x.phrase}`).toBe(row)
    }
  })

  // By the Builder's word of December 2, 11:59 PM MT: line 3 stands 105 px right of the middle at 960 on the frames the arrow was counted clear of that place, and in the middle on any others.
  it('moves a phrase aside on exactly the frames its place was counted on, by the same step in both kept lists, and leaves every other phrase in the middle', () => {
    expect(Object.fromEntries((screen.places?.aside ?? []).map((p) => [`${p.key} ${p.phrase}`, [...p.frames, p.right]]))).toEqual({ 'step1.shredded.0 0': [2821, 3003, 210] })
    for (const p of screen.places?.aside ?? []) {
      expect(asideRight(screen, { key: p.key, phrase: p.phrase, first: p.frames[0], last: p.frames[1] })).toBe(p.right)
      expect(asideRight(screen, { key: p.key, phrase: p.phrase, first: p.frames[0] + 1, last: p.frames[1] + 1 })).toBe(0)
      expect(asideRight(screen, { key: p.key, phrase: p.phrase + 2, first: p.frames[0], last: p.frames[1] })).toBe(0)
    }
    for (const [file, width] of [['pipeline/change002/shell-film-captions.json', 1920], ['pipeline/change002/shell-film-captions-960x540.json', 960]] as const) {
      for (const x of kept<{ captions: { key: string; phrase: number; first: number; last: number; right?: number; panel: { box: number[] } }[] }>(file).captions) {
        const right = asideRight(screen, x)
        expect(x.right ?? 0, `${file} ${x.key} phrase ${x.phrase}`).toBe(right)
        expect(Math.abs(x.panel.box[0]! + x.panel.box[2]! / 2 - width / 2 - (right * width) / 1920), `${file} ${x.key} phrase ${x.phrase}`).toBeLessThan(1)
      }
    }
  })

  it('shows the texts no take is laid for with no voice, each on its mark unless the file holds it back: timed at the pace measured on the laid takes, the last phrase of one that ends on a mark up to the frame before it, and none where a phrase of a spoken line stands', () => {
    expect(Object.fromEntries(marked.map(({ line, key, begins, ends, early, place }) => [line, { key, ...(begins !== undefined ? { begins } : {}), ...(ends !== undefined ? { ends } : {}), ...(early !== undefined ? { early } : {}), ...(place !== undefined ? { place } : {}) }]))).toEqual(MARKED)
    expect(marked.filter((m) => m.held !== undefined).map((m) => m.line)).toEqual(HELD)
    expect(screen.places?.lowerEdge).toEqual({ 'step1.band': 371 })
    expect(Object.keys(CAPTION.lowOn)).not.toContain('step1.band')
    expect({ charactersASecond: screen.pace.charactersASecond, clauseGapSeconds: screen.pace.clauseGapSeconds }).toEqual(PACE)
    const characters = PACED.reduce((n, [words]) => n + words.length, 0)
    const frames = PACED.reduce((n, [, first, last]) => n + last - first, 0)
    expect(Math.abs(characters / (frames / 60) - PACE.charactersASecond)).toBeLessThan(0.005)
    for (const [words] of PACED) expect(Object.values(APPROVED).some((text) => text.includes(words)), words).toBe(true)
    for (const m of marked) {
      let at = 0
      m.phrases.forEach((p, k) => {
        const name = `${m.line} phrase ${k}`
        expect(p.voice, name).toBe('no voice')
        expect(p.seconds!, name).toBeCloseTo(at, 4)
        if (OFF_PACE[`${m.line} ${k}`] !== undefined) {
          expect(p.until!, name).toBe(OFF_PACE[`${m.line} ${k}`])
          expect(p.until!, name).toBeLessThan(at + p.words.length / PACE.charactersASecond)
        } else expect(p.until!, name).toBeCloseTo(at + p.words.length / PACE.charactersASecond, 3)
        at = p.until! + PACE.clauseGapSeconds
      })
    }
    const file: ScreenFile = { lines: {}, marked: [{ line: 'a', key: 'x.y.a', ends: 'press', phrases: [{ words: 'one', seconds: 0, until: 2.0061, voice: VOICES[2]! }, { words: 'two', seconds: 2.1061, until: 4.9632, voice: VOICES[2]! }] }, { line: 'b', key: 'x.z.b', begins: 'drop', phrases: [{ words: 'three', seconds: 0, until: 3.2219, voice: VOICES[2]! }] }] }
    const marks = [{ name: 'press', beat: 'x.w', frame: 500 }, { name: 'press', beat: 'x.y', frame: 996 }, { name: 'drop', beat: 'x.z', frame: 2028 }]
    expect(rows(markedCaptions(file, 60, marks))).toEqual([['x.y.a', 0, 'one', 698, 818], ['x.y.a', 1, 'two', 824, 995], ['x.z.b', 0, 'three', 2028, 2221]])
    const missing: { key: string; words: string; mark: string; over?: string; held?: string }[] = []
    expect(rows(markedCaptions(file, 60, [{ name: 'press', beat: 'x.y', frame: 200 }], missing))).toEqual([])
    expect(missing.map((x) => [x.key, x.mark, x.over])).toEqual([['x.y.a', 'press', undefined], ['x.y.a', 'press', undefined], ['x.z.b', 'drop', undefined]])
    const stood: typeof missing = []
    expect(rows(markedCaptions(file, 60, marks, stood, [{ key: 'said.0', first: 819, last: 823 }, { key: 'said.1', first: 2221, last: 2300 }]))).toEqual([['x.y.a', 0, 'one', 698, 818], ['x.y.a', 1, 'two', 824, 995]])
    expect(stood).toEqual([{ key: 'x.z.b', words: 'three', mark: 'drop', over: 'said.1' }])
    const back: typeof missing = []
    expect(rows(markedCaptions({ lines: {}, marked: [{ ...file.marked![0]!, held: 'why' }, file.marked![1]!] }, 60, marks, back))).toEqual([['x.z.b', 0, 'three', 2028, 2221]])
    expect(back.map((x) => [x.key, x.words, x.held])).toEqual([['x.y.a', 'one', 'why'], ['x.y.a', 'two', 'why']])
    expect(rows(markedCaptions({ lines: {}, marked: [{ ...file.marked![0]!, early: 0.5333, phrases: [file.marked![0]!.phrases[0]!, { ...file.marked![0]!.phrases[1]!, until: 4.4333 }] }] }, 60, marks))).toEqual([['x.y.a', 0, 'one', 698, 818], ['x.y.a', 1, 'two', 824, 963]])
  })

  it('changes no word of the text for the voice or of the phrases the sound and the live site read', () => {
    for (const lines of Object.values(film)) for (const line of lines) expect(line.screen).toBeUndefined()
    expect(film['boss.unfold']![1]!.text).toBe('But then / they remember / their student loans.')
    expect(standIns().get('boss.unfold.1')!.phrases.map((p) => p.words)).toEqual(['But then', 'they remember', 'their student loans.'])
    expect(standIns().get('boss.unfold.0')!.phrases.length).toBe(8)
    expect(standIns().get('boss.unfold.2')!.phrases.map((p) => p.words)).toEqual(['They turn back.', 'One more round.'])
    expect(standIns().get('marketing.stroll.0')!.phrases.length).toBe(8)
  })

  it('lies so in the kept list of the 960 by 540 film: every phrase on the frames its times give on the kept cut list, the shout counted back from the fire mark and kept to the rise', () => {
    const cut = kept<{ fps: number; lines: { id: string; first: number }[]; events: { name: string; beat: string; frame: number; seconds: number }[] }>('cut/CUTLIST.json')
    const list = kept<{ fps: number; captions: { key: string; phrase: number; words: string; first: number; last: number; voice?: string; step?: { k: number; n: number } }[]; screen: { source: string; none: string[]; marked: { line: string; key: string; mark: string; shown: boolean }[]; notShown: unknown[] } }>('pipeline/change002/shell-film-captions-960x540.json')
    const fps = list.fps
    const want: (string | number)[][] = []
    for (const l of cut.lines) {
      const key = l.id.replace(/^line\./, '')
      const entry = screen.lines[key]!
      const firsts = entry.phrases.map((p) => (p.mark !== undefined ? markFrame(cut.events.find((e) => e.name === p.mark && e.seconds * cut.fps >= l.first)!.seconds, fps) : l.first + frameOf(p.seconds!, fps)))
      entry.phrases.forEach((p, k) => want.push([key, k, p.words, firsts[k]!, p.frames !== undefined ? firsts[k]! + p.frames - 1 : Math.min(l.first + markFrame(p.until!, fps), firsts[k + 1] ?? Infinity) - 1]))
    }
    const marks = cut.events.map((e) => ({ name: e.name, beat: e.beat, frame: markFrame(e.seconds, fps) }))
    const spoken = list.captions.filter((x) => !marked.some((m) => m.key === x.key))
    const over: { key: string; words: string; mark: string; over?: string; held?: string }[] = []
    const silent = markedCaptions(screen, fps, marks, over, spoken)
    expect(silent.length + over.length).toBe(marked.reduce((n, m) => n + m.phrases.length, 0))
    for (const x of over) expect(x.over ?? x.held, x.key).toBeDefined()
    want.push(...rows(silent))
    const plain = list.captions.filter((x) => !x.step)
    expect(rows(plain)).toEqual(want.sort((p, q) => (p[3] as number) - (q[3] as number)))
    for (const x of silent) for (const y of list.captions) if (y.key !== x.key) expect(y.last < x.first || y.first > x.last, `${x.key} phrase ${x.phrase} against ${y.key} phrase ${y.phrase}`).toBe(true)
    const fire = cut.events.find((e) => e.name === SHOUT.before)!.frame
    const shout = list.captions.filter((x) => x.step)
    const entry = screen.lines['boss.finish.0']!
    expect(shout.map((x) => [x.key, x.words, x.first])).toEqual(entry.phrases.map((p) => ['boss.finish.0', p.words, fire - markFrame(SHOUT.seconds, fps) + frameOf(p.seconds!, fps)]))
    expect(shout[shout.length - 1]!.last).toBeGreaterThan(fire)
    for (const x of list.captions) expect(VOICES, `${x.key} phrase ${x.phrase}`).toContain(x.voice)
    expect(list.screen.source).toBe('content/film-screen.json')
    expect(list.screen.none).toEqual(cut.lines.map((l) => l.id.replace(/^line\./, '')).filter((key) => screen.lines[key]!.phrases.length === 0))
    expect(list.screen.notShown).toEqual(over)
    expect(list.screen.marked).toEqual(marked.map((m) => ({ line: m.line, key: m.key, mark: (m.begins ?? m.ends)!, shown: silent.some((x) => x.key === m.key) })))
  })

  it('is read by the captions tool of the film only: no file of the site imports it or the screen file', () => {
    for (const file of files(src)) {
      if (file.endsWith(path.join('ui', 'shown.ts'))) continue
      const text = readFileSync(file, 'utf8')
      expect(/from '[^']*\/shown'/.test(text), file).toBe(false)
      expect(text.includes('film-screen'), file).toBe(false)
    }
  })
})
