// The hole in the caption's panel: where the arrow's solid parts stand in front of the panel, the panel is not drawn.
// This file is the part without a picture: where the panel is, when the arrow meets it, and how a hole is laid into the panel on the live site and in the film.

export interface PanelBox { x: number; y: number; width: number; height: number }

export const HOLE = {
  // How far round the panel's box the hole is looked for, in pixels of the 1920 by 1080 page: the reach of the panel's edge and of its shade (4 down and 14 soft).
  reach: 24,
  // The layer of the live site's arrow laid over the panel: one above the panel's own, which is 40 (said.ts).
  layer: 41,
  // The samples a pixel of the live site's matte: the picture's own.
  liveSamples: 4,
  // The least share of a pixel the arrow covers for the pixel to count as met, of 255.
  least: 1,
  // The look ahead over the film's frames, which draws no picture: the size of its target, the samples a frame,
  // and how much further round the panel the arrow's box counts as met, in pixels of the page, so that no frame with a hole is passed by.
  probe: { width: 96, height: 54, samples: 2, slack: 96 }
}

let box: PanelBox | null = null
let heard: (() => void) | null = null

// The panel as it stands on the page now, in pixels of the 1920 by 1080 page, or nothing while no words are shown.
export const panelBox = (): PanelBox | null => box

export const setPanelBox = (b: PanelBox | null): void => {
  const gone = b === null && box !== null
  box = b
  if (gone) heard?.()
}

// Who is told at once when the panel goes: the hole goes with it.
export const onPanelGone = (f: (() => void) | null): void => {
  heard = f
}

// A loud line, the shout, is a title laid over the picture on purpose: its panel gets no hole, on the live site or in the film.
export const holed = (line: { loud?: boolean }): boolean => line.loud !== true

export const meets = (a: PanelBox, b: PanelBox): boolean => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y

// The box the hole is looked for in: the panel's, `reach` wider on every side, in whole pixels of a picture `scale` times the page and no further than its edges.
export const holeRegion = (panel: PanelBox, scale: number, width: number, height: number, reach: number = HOLE.reach): PanelBox => {
  const x = Math.max(0, Math.floor((panel.x - reach) * scale))
  const y = Math.max(0, Math.floor((panel.y - reach) * scale))
  const right = Math.min(width, Math.ceil((panel.x + panel.width + reach) * scale))
  const low = Math.min(height, Math.ceil((panel.y + panel.height + reach) * scale))
  return { x, y, width: Math.max(0, right - x), height: Math.max(0, low - y) }
}

// One more sample of the arrow's cover taken into the mean of the `done` before it: the picture is the mean of its samples, and so is its hole.
export const holeMean = (mean: Float32Array, sample: Uint8Array | Uint8ClampedArray, done: number, channel = 3, stride = 4): void => {
  const share = 1 / (Math.max(0, done) + 1)
  for (let i = 0; i < mean.length; i++) mean[i] = mean[i]! + (sample[i * stride + channel]! - mean[i]!) * share
}

// How solid the panel stays on a pixel the arrow covers by `cover` of 255.
export const holeAlpha = (alpha: number, cover: number): number => Math.round((alpha * (255 - Math.min(255, Math.max(0, cover)))) / 255)

export const holeMet = (cover: ArrayLike<number>, least: number = HOLE.least): boolean => {
  for (let i = 0; i < cover.length; i++) if (cover[i]! >= least) return true
  return false
}

export interface FilmPhrase { first: number; last: number }
export interface FilmHole { phrase: number; frame: number }

const runs = (first: number, last: number, out: Set<number>): [number, number][] => {
  const got: [number, number][] = []
  let from = -1
  for (let f = first; f <= last + 1; f++) {
    const on = f <= last && !out.has(f)
    if (on && from < 0) from = f
    if (!on && from >= 0) {
      got.push([from, f - 1])
      from = -1
    }
  }
  return got
}

// The filter that lays the film's captions: one picture a phrase over its frames, and on a frame with a hole the picture made for that frame in its place.
// The pictures are given in the order of the phrases, then the holes in the order given. With no hole it is the filter the film had before there were holes.
export const holeFilter = (phrases: readonly FilmPhrase[], holes: readonly FilmHole[]): string => {
  const link = (i: number): string => (i === 0 ? '0:v' : `v${i}`)
  const parts = phrases.map((x, i) => {
    const out = new Set(holes.filter((h) => h.phrase === i).map((h) => h.frame))
    const on = out.size ? runs(x.first, x.last, out).map(([a, b]) => `between(n,${a},${b})`).join('+') || '0' : `between(n,${x.first},${x.last})`
    return `[${link(i)}][${i + 1}:v]overlay=0:0:enable='${on}'[v${i + 1}]`
  })
  holes.forEach((h, k) => {
    const i = phrases.length + k
    parts.push(`[${link(i)}][${i + 1}:v]overlay=0:0:enable='eq(n,${h.frame})'[v${i + 1}]`)
  })
  return parts.join(';')
}
