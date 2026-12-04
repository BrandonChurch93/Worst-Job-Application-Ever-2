// No hole of the film's caption reaches a letter: the box of the panel's words, the panel without its padding, stays whole,
// and a hole is cut only in the panel's margin and its shade. Read by the captions tool of the film only.
import { CAPTION } from './said'
import type { PanelBox } from './hole'

export const WORDS_WHOLE = 'no hole reaches a letter: the box of the panel\'s words, the panel without its padding, stays whole; spared is how many pixels of a frame\'s hole lay inside it and were left solid'

// The words' box of a panel, in whole pixels of a picture `scale` times the page, rounded outward so that no letter's edge is left out.
export const wordsBox = (panel: PanelBox, scale: number): PanelBox => {
  const x = Math.floor(panel.x + CAPTION.padX * scale)
  const y = Math.floor(panel.y + CAPTION.padY * scale)
  const right = Math.ceil(panel.x + panel.width - CAPTION.padX * scale)
  const low = Math.ceil(panel.y + panel.height - CAPTION.padY * scale)
  return { x, y, width: Math.max(0, right - x), height: Math.max(0, low - y) }
}

export const inWords = (x: number, y: number, words: PanelBox): boolean => x >= words.x && x < words.x + words.width && y >= words.y && y < words.y + words.height

// Above this many spared pixels on one frame, counted on a picture 960 wide, a caption is named as standing on the arrow: to be moved, not cut.
export const SPARED_BAR = 40
export interface Spared { key: string; phrase: number; frame: number; spared: number }
export interface SparedCaption { key: string; phrase: number; frames: number; first: number; last: number; most: number; mostOn: number; standsOnHim: boolean }

export const sparedCaptions = (seen: Spared[], wide: number): SparedCaption[] => {
  const bar = SPARED_BAR * (wide / 960) ** 2
  const by = new Map<string, Spared[]>()
  for (const s of seen) if (s.spared > 0) by.set(`${s.key} ${s.phrase}`, [...(by.get(`${s.key} ${s.phrase}`) ?? []), s])
  return [...by.values()].map((of) => {
    const top = of.reduce((p, q) => (q.spared > p.spared ? q : p))
    return { key: of[0].key, phrase: of[0].phrase, frames: of.length, first: of[0].frame, last: of[of.length - 1].frame, most: top.spared, mostOn: top.frame, standsOnHim: top.spared > bar }
  })
}
