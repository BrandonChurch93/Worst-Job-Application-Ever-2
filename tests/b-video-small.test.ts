import { describe, expect, it } from 'vitest'
import { BUFFER_PX, fitPicture } from '../src/core/levelFit'
import manifest from '../src/pages/step3/video/manifest.json'
import { pickFile, VIDEO } from '../src/pages/step3/video/plan'

// What the player picks from: the files of the manifest, and a browser that plays each of them.
const files = manifest.files as { file: string; parts: string[]; mime: string; width: number; height: number; bytes: number; against: { frames: number } }[]
const probably = (): string => 'probably'
const widthFor = (buffer: number, list = files, plays: (mime: string) => string = probably): number | undefined => pickFile(list, buffer, plays)?.width

describe('the video has a small file for a narrow stage', () => {
  const small = files.filter((f) => f.width <= VIDEO.smallUpTo)
  const large = files.filter((f) => f.width > VIDEO.smallUpTo)

  it('is made in two sizes from the same frames: the large one, and one as wide as the widest stage it serves, in one part', () => {
    expect(small.map((f) => [f.width, f.height, f.parts.length])).toEqual([[VIDEO.smallUpTo, (VIDEO.smallUpTo * 9) / 16, 1]])
    expect(large.map((f) => f.width)).toEqual([BUFFER_PX.max])
    for (const f of files) expect(f.against.frames).toBe(manifest.frames)
    expect(small[0]!.bytes).toBeLessThanOrEqual(6_000_000)
  })

  it('picks the small file for a drawing buffer at most 960 pixels wide and the large one for a wider', () => {
    expect(VIDEO.smallUpTo).toBe(960)
    expect([390, 780, 844, 960, 961, 1280, 1387, 1920].map((w) => [w, widthFor(w)])).toEqual([[390, 960], [780, 960], [844, 960], [960, 960], [961, 1920], [1280, 1920], [1387, 1920], [1920, 1920]])
  })

  it('picks by the buffer the stage is drawn in, not by the window: a phone held upright at three pixel ratios, the same phone on its side, two desktop windows', () => {
    const cap = 2
    const buffer = (w: number, h: number, ratio: number): number => fitPicture(w, h, ratio, cap, false).width
    expect([[390, 844, 1], [390, 844, 2], [390, 844, 3], [844, 390, 1], [844, 390, 2], [844, 390, 3], [1280, 720, 1], [1920, 1080, 1]].map(([w, h, r]) => [buffer(w!, h!, r!), widthFor(buffer(w!, h!, r!))]))
      .toEqual([[390, 960], [780, 960], [780, 960], [693, 960], [1387, 1920], [1387, 1920], [1280, 1920], [1920, 1920]])
  })

  it('takes a file of the other size where the one it wants is not there or cannot be played, and none where nothing can', () => {
    expect(widthFor(390, large)).toBe(large[0]!.width)
    expect(widthFor(1920, small)).toBe(small[0]!.width)
    expect(widthFor(390, files, (mime) => (mime === small[0]!.mime ? '' : 'probably'))).toBe(large[0]!.width)
    expect(widthFor(1920, files, (mime) => (mime === large[0]!.mime ? '' : 'maybe'))).toBe(small[0]!.width)
    expect(widthFor(390, files, () => '')).toBeUndefined()
    expect(widthFor(390, [])).toBeUndefined()
  })

  it('takes, of two files of the wanted size, the one the browser is surer of', () => {
    const two = [{ width: 1920, mime: 'a' }, { width: 1920, mime: 'b' }, { width: 960, mime: 'c' }]
    expect(pickFile(two, 1920, (mime) => (mime === 'b' ? 'probably' : 'maybe'))?.mime).toBe('b')
    expect(pickFile(two, 1920, () => 'maybe')?.mime).toBe('a')
  })
})
