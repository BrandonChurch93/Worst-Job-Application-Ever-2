// The Builder, 5:46 AM MT, December 2 ("two clocks"): with the fight's film-only length OFF my plan asks his place by the frame of the file, exactly as on join cb4be3a6;
// with it ON, from the wiring helper's pairing: the fight's own frame with the frame of the file on the screen, once for every played frame, never the fight past its end.
import { describe, expect, it, vi } from 'vitest'

// The wiring helper's switch for tests (tests/lib/film-lengths.ts); on a tree without it there is no length to turn on and the second half is skipped.
const LENGTHS = import.meta.glob<{ filmLengthsOn: () => Promise<void> }>('./lib/film-lengths.ts')
const lengthsOn = Object.values(LENGTHS)[0]

describe('the arrow\'s places with the fight\'s length off', () => {
  it('are asked by the frame of the file, one place a frame, and the feet one pair a frame of the fight', async () => {
    vi.resetModules()
    const { played } = await import('../src/arena/wounds/pairs')
    const { arrowsAt, arrowHalts } = await import('../src/arena/wounds/arrow')
    const { footfalls } = await import('../src/arena/wounds/feet')
    const { arrowAt } = await import('../src/boss/film/path')
    const { CUE, SCENE } = await import('../src/boss/film/cues')
    const { FIGHT, fightPoseAt } = await import('../src/boss/fight/choreo')
    expect(played()).toBeNull()
    for (let f = CUE.FORMED; f <= SCENE.last; f += 7) { const a = arrowAt(f); expect(arrowsAt(f)).toEqual(a ? [a] : []) }
    // (a rest of the file's own clock is never shorter than the least it is counted by)
    for (const a of arrowHalts().filter((q) => q.gap >= 60 && q.from >= CUE.FORMED && q.to <= SCENE.last + 1 && q.from < CUE.ARMS)) expect(a.to - a.from).toBeGreaterThanOrEqual(10)
    let n = 0
    for (let f = FIGHT.from; f < FIGHT.until; f++) if (fightPoseAt(f)) n += 2
    expect(footfalls().length).toBe(n)
    expect(footfalls()[0]!.frame).toBe(FIGHT.from)
  })
})

describe.skipIf(!lengthsOn)('the arrow\'s places with the fight\'s length on', () => {
  it('come from the pairs: every stand of his in a played frame is a rest, dated by the frame of the file on the screen, and nothing past the fight\'s end', async () => {
    await (await lengthsOn!()).filmLengthsOn()
    const { played } = await import('../src/arena/wounds/pairs')
    const { ARROW, arrowsAt, arrowHalts, finishPlace, wordPlaces } = await import('../src/arena/wounds/arrow')
    const { footfalls } = await import('../src/arena/wounds/feet')
    const on = played()
    expect(on).not.toBeNull()
    const pairs = on!.pairs, first = pairs[0]![1], last = pairs[pairs.length - 1]![1]
    expect(pairs.length).toBeGreaterThan(last - first + 1)
    for (let i = 1; i < pairs.length; i++) expect(pairs[i]![1]).toBeGreaterThanOrEqual(pairs[i - 1]![1])
    const rests = arrowHalts()
    // Every run of `least` or more played frames in which he moves no more than `slow` px a frame is covered: each of its moments lies inside the gap of a rest that stands
    // on that frame of the file (or ended no more than `least` frames before it: the short tail a long drift leaves, as with the length off).
    const at = pairs.map(([own]) => on!.placeIn(own))
    let runs = 0, held = 0
    for (let i = 1; i < at.length;) {
      let j = i
      while (j < at.length && at[j] && at[j - 1] && Math.hypot(at[j]![0] - at[j - 1]![0], at[j]![1] - at[j - 1]![1]) <= ARROW.slow) j++
      if (j - i >= ARROW.least) {
        runs++
        if (pairs[i - 1]![1] === pairs[j - 1]![1]) held++
        for (let k = i - 1; k < j; k++) {
          const p = at[k]!, f = pairs[k]![1]
          expect(rests.some((a) => a.from <= f && a.to + ARROW.least >= f && Math.hypot(p[0] - a.x, p[1] - a.y) < a.gap), `played frame ${k} of the fight (file ${f}) at (${p[0].toFixed(0)},${p[1].toFixed(0)})`).toBe(true)
        }
      }
      i = Math.max(j, i + 1)
    }
    expect(runs).toBeGreaterThan(10)
    // (the case the file's clock could not see: a whole stand inside one held frame of the file)
    expect(held).toBeGreaterThan(0)
    expect(rests.some((a) => a.from === a.to && a.from > first && a.from < last)).toBe(true)
    // Past the fight's end only the finish's own places: where he stands for the blast, and the row under the words.
    const after = rests.filter((a) => a.to > last)
    expect(after).toEqual([finishPlace(), ...wordPlaces()])
    // While one frame of the file is held he is in every place of the played frames that show it.
    const count = new Map<number, number>()
    pairs.forEach(([, file], i) => { if (at[i]) count.set(file, (count.get(file) ?? 0) + 1) })
    for (const [file, n] of count) expect(arrowsAt(file).length).toBe(n)
    expect(Math.max(...count.values())).toBeGreaterThan(1)
    // The feet: two for every played frame. (The Builder, 11:16 AM MT, December 2: the arena helper's patch dates them. Till then this file pinned "dated by the frame of the
    // file ... expect(feet[feet.length - 1]!.frame).toBeLessThanOrEqual(last)", last being the file's last frame of the fight; a foot dated so made everything trodden go flat
    // on a rest's first frame.) Dated by the fight's own count, rising, the first on the fight's first frame and none past the last played frame of the pairs; that none is
    // dated from the arms going up on is pinned in tests/c8s-arena-feet-file.test.ts.
    const feet = footfalls()
    expect(feet.length).toBe(2 * pairs.filter(([own]) => on!.poseIn(own)).length)
    for (let i = 1; i < feet.length; i++) expect(feet[i]!.frame).toBeGreaterThanOrEqual(feet[i - 1]!.frame)
    expect(feet[0]!.frame).toBe(first)
    expect(feet[feet.length - 1]!.frame).toBeLessThanOrEqual(pairs[pairs.length - 1]![0])
  })
})
