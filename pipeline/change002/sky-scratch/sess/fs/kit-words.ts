import type { CaptionSource } from '../../ui/said'
import type { ScreenFile } from '../../ui/shown'

export interface SheetCaption { in: string; out: string; text: string }
export interface Sheet { fps: number; scenes: { captions?: SheetCaption[] }[] }
export interface WordRow { id: string; key: string; words: string; in: string; out: string; first: number; end: number }

const built = (ws: string[]): boolean => ws.some((w, k) => k > 0 && w.startsWith(ws[k - 1]!))

export function approvedWords(file: ScreenFile): Map<string, string> {
  const out = new Map<string, string>()
  const put = (words: string, key: string): void => { if (!out.has(words)) out.set(words, key) }
  for (const [key, l] of Object.entries(file.lines)) {
    for (const w of l.unvoiced ?? []) put(w, key)
    const ws = (l.phrases ?? []).map((p) => p.words)
    for (const w of ws) put(w, key)
    if (ws.length > 1 && !built(ws)) put(ws.join(' '), key)
  }
  for (const m of file.marked ?? []) for (const p of m.phrases) put(p.words, m.key)
  return out
}

export function wordRows(sheet: Sheet, file: ScreenFile, frameAt: (at: string) => number): WordRow[] {
  const known = approvedWords(file)
  const rows: WordRow[] = []
  for (const s of sheet.scenes) for (const c of s.captions ?? []) {
    const hit = [...known.entries()].find(([words]) => words === c.text)
    if (!hit) throw new Error(`words on screen that stand in no approved text: ${c.text}`)
    const first = frameAt(c.in), end = frameAt(c.out)
    if (first < 0) continue
    if (!(end > first)) throw new Error(`a caption row that ends before it begins: ${c.in} to ${c.out}`)
    rows.push({ id: `line.${hit[1]}`, key: hit[1], words: hit[0], in: c.in, out: c.out, first, end })
  }
  return rows.sort((a, b) => a.first - b.first)
}

export const wordsAt = (rows: readonly WordRow[], frame: number, fps: number): CaptionSource => ({ now: frame / fps, lines: rows.map((r) => ({ id: r.id, words: r.words, start: r.first / fps, end: r.end / fps })) })

export const rowAt = (rows: readonly WordRow[], frame: number): WordRow | null => rows.find((r) => r.first <= frame && frame < r.end) ?? null
