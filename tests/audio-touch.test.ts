import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { encodeWav, type Sound } from '../src/audio/dsp'
import { mixFilm, type MixInput } from '../src/audio/mix'
import { TOUCH, touchId, touchLevelDb, touchOf, touchPlan, touchSounds, touchTakes } from '../src/audio/touch'

const sr = 48000
const burst = (seed: number): Sound => {
  const x = new Float32Array(sr / 2)
  let s = seed
  for (let i = 0; i < x.length; i++) {
    s = (s * 1664525 + 1013904223) % 4294967296
    x[i] = (s / 2147483648 - 1) * Math.exp(-i / 2000) * 0.5
  }
  return { sampleRate: sr, channels: [x] }
}
const kept = (): Map<string, Sound> => {
  const m = new Map<string, Sound>()
  let n = 1
  for (const takes of Object.values(touchTakes)) for (const parts of takes) for (const p of parts) if (!m.has(p.from)) m.set(p.from, burst(n++))
  return m
}
const all = () => true

describe('the touches of the pinball balls', () => {
  it('reads the kind, the ball and the speed from the name of the event', () => {
    expect(touchOf('touch:wall:office.top:0:11.32')).toEqual({ kind: 'wall', thing: 'office.top', ball: 0, speed: 11.32 })
    expect(touchOf('touch:ball:steel.4:1:48.13')?.kind).toBe('steel')
    expect(touchOf('touch:ball:steel.2:0:20')?.kind).toBe('clear')
    expect(touchOf('touch:sling:street.sling.left.face:3:9')?.kind).toBe('post')
    expect(touchOf('touch:glass:x:0:9')).toBeNull()
    expect(touchOf('flasher')).toBeNull()
  })

  it('sets the level by the speed into the thing, between the floor and full', () => {
    expect(touchLevelDb({ kind: 'wall', thing: 'a', ball: 0, speed: 40 })).toBe(0)
    expect(touchLevelDb({ kind: 'wall', thing: 'a', ball: 0, speed: 80 })).toBe(0)
    expect(touchLevelDb({ kind: 'wall', thing: 'a', ball: 0, speed: 20 })).toBeCloseTo(-6.02, 2)
    expect(touchLevelDb({ kind: 'steel', thing: 'steel.2', ball: 1, speed: 30 })).toBeCloseTo(-6.02, 2)
    expect(touchLevelDb({ kind: 'wall', thing: 'a', ball: 0, speed: 0.06 })).toBe(TOUCH.floorDb)
  })

  it('cuts every take from kept sounds, short and at one peak', () => {
    const made = touchSounds(kept(), sr)
    for (const [kind, takes] of Object.entries(touchTakes)) takes.forEach((parts, k) => {
      const x = made.get(touchId(kind, k))!
      expect(x.length).toBeLessThanOrEqual(Math.round((Math.max(...parts.map((p) => p.ms)) / 1000) * sr))
      expect(Math.max(...x.map(Math.abs))).toBeCloseTo(TOUCH.peak, 4)
      expect(x[x.length - 1]).toBeCloseTo(0, 4)
    })
    const fewer = kept()
    fewer.delete('doors-slam')
    expect(touchSounds(fewer, sr).has(touchId('door', 0))).toBe(false)
  })

  it('gives every touch a sound, both of a corner too, and no pitch offset', () => {
    const events = [
      { name: 'touch:wall:a:1:30', frame: 10, x: 900 },
      { name: 'touch:guide:b:1:10', frame: 10, x: 900 },
      { name: 'touch:wall:a:2:20', frame: 10, x: 900 },
      { name: 'flasher', frame: 10, x: 900 }
    ]
    const plan = touchPlan(events, [], all)
    expect(plan.laid.map((l) => l.event)).toEqual(['touch:wall:a:1:30', 'touch:guide:b:1:10', 'touch:wall:a:2:20'])
    expect(plan.laid.map((l) => l.id)).toEqual(['touch-wall.1', 'touch-guide.1', 'touch-wall.2'])
    expect(plan.silent).toHaveLength(0)
    const none = touchPlan(events, [], (id) => !id.startsWith('touch-guide'))
    expect(none.silent.map((s) => s.event)).toEqual(['touch:guide:b:1:10'])
  })

  it('lowers what is past the ceiling and what falls beside a standing hit', () => {
    const crowd = Array.from({ length: 6 }, (_, k) => ({ name: `touch:wall:a:${k}:${40 - k}`, frame: 100 + (k % 2), x: 900 }))
    const lower = touchPlan(crowd, [], all)
    expect(lower.laid).toHaveLength(6)
    expect(lower.laid.filter((l) => l.lowered.includes('crowd')).map((l) => l.event)).toEqual(['touch:wall:a:4:36', 'touch:wall:a:5:35'])
    expect(lower.laid[4]!.gainDb).toBeCloseTo(20 * Math.log10(36 / 40) + TOUCH.crowdDb, 6)
    expect(lower.silent).toHaveLength(0)
    const beside = touchPlan([{ name: 'touch:post:p:0:40', frame: 203, x: 900 }, { name: 'touch:post:p:0:40', frame: 204, x: 900 }], [200], all)
    expect(beside.laid.map((l) => l.gainDb)).toEqual([TOUCH.besideDb, 0])
  })

  it('reads a seen knock as its own sort, with the kind and speed of a true hit', () => {
    expect(touchOf('seen:wall:street.top:0:37.16:5993')).toEqual({ kind: 'wall', thing: 'street.top', ball: 0, speed: 37.16, seen: true })
    expect(touchOf('seen:ball:steel.4:1:29.11:8106')?.kind).toBe('steel')
    expect(touchOf('seen:glass:x:0:9:1')).toBeNull()
    expect(touchOf('touch:wall:street.top:0:37.16')?.seen).toBeUndefined()
  })

  it('lays a seen knock on its throw, before the event reaches the stage, with a take of its kind and no pitch offset', () => {
    const plan = touchPlan([
      { name: 'touch:wall:a:1:30', frame: 100, x: 900 },
      { name: 'seen:wall:a:2:30:400', frame: 160, x: 700 }
    ], [], all)
    expect(plan.silent).toEqual([])
    expect(plan.laid.map((t) => [t.frame, t.seen, t.kind])).toEqual([[100, false, 'wall'], [160 - TOUCH.seenLeadFrames, true, 'wall']])
    expect(plan.laid[1]!.id.startsWith('touch-wall.')).toBe(true)
    expect(plan.laid[1]!.gainDb).toBeCloseTo(plan.laid[0]!.gainDb, 6)
    expect(plan.laid[1]!.x).toBe(700)
  })

  it('counts a seen knock under the ceiling by the frame of its throw', () => {
    const four = [1, 2, 3, 4].map((b) => ({ name: `touch:wall:a:${b}:40`, frame: 100, x: 900 }))
    const near = touchPlan([...four, { name: 'seen:post:p:5:20:1', frame: 100 + TOUCH.seenLeadFrames, x: 900 }], [], all)
    expect(near.laid[4]!.lowered).toEqual(['crowd'])
    const far = touchPlan([...four, { name: 'seen:post:p:5:20:1', frame: 100 + TOUCH.seenLeadFrames + TOUCH.windowFrames, x: 900 }], [], all)
    expect(far.laid[4]!.lowered).toEqual([])
  })

  it('moves no true hit for a seen knock: the seen knock takes a free place or plays lower', () => {
    const three = [1, 2, 3].map((b) => ({ name: `touch:wall:a:${b}:40`, frame: 100, x: 900 }))
    const seen = (speed: number, ball: number) => ({ name: `seen:wall:a:${ball}:${speed}:1`, frame: 100 + TOUCH.seenLeadFrames, x: 900 })
    const lowered = (events: { name: string; frame: number; x: number }[]) => touchPlan(events, [], all).laid.map((t) => t.lowered.join())
    expect(lowered([...three, { name: 'touch:wall:b:5:20', frame: 101, x: 900 }, seen(39, 4)])).toEqual(['', '', '', '', 'crowd'])
    expect(lowered([...three, seen(10, 4), seen(30, 5)])).toEqual(['', '', '', 'crowd', ''])
    const hits = [...three, { name: 'touch:wall:b:5:20', frame: 101, x: 900 }, { name: 'touch:ball:steel.2:1:5', frame: 102, x: 900 }]
    const alone = touchPlan(hits, [], all).laid
    const withSeen = touchPlan([{ ...seen(39, 4), frame: 90 }, ...hits, seen(38, 5)], [], all).laid
    expect(withSeen.filter((t) => !t.seen)).toEqual(alone)
  })
})

describe('the switches of the touches and the seen knocks in the mix', () => {
  const cfg: any = JSON.parse(readFileSync(path.join(process.cwd(), 'config', 'showcase.json'), 'utf8'))
  const own = { name: 'page-turn', frame: 30, x: 960 }
  const hits = [{ name: 'touch:wall:a:1:30', frame: 60, x: 400 }, { name: 'touch:ball:steel.2:1:25', frame: 90, x: 1200 }]
  const seen = [{ name: 'seen:wall:a:2:35:240', frame: 66, x: 700 }, { name: 'seen:post:p:3:20:400', frame: 120, x: 900 }]
  const film = (events: MixInput['events'], over: Partial<MixInput> = {}): MixInput => ({
    sampleRate: sr, fps: 60, seconds: 4, events, lines: [], sounds: kept().set('page-turn', burst(99)), sfx: cfg.audio.sfx,
    duckDb: cfg.audio.duckDb, holdMusicSeconds: cfg.audio.holdMusicSeconds, targetLufs: cfg.audio.filmLoudnessLufs, truePeakDb: cfg.audio.truePeakDb, ...over
  })
  const bytes = (m: MixInput) => Buffer.from(encodeWav(mixFilm(m).sound, 24)).toString('base64')
  const laid = (m: MixInput, sort: string) => mixFilm(m).placed.filter((p) => p.cue.startsWith(sort))

  it('lays neither with both switches off: the mix is the same bytes as without their events', () => {
    expect(mixFilm(film([own])).placed.map((p) => p.cue)).toContain('page-turn')
    expect(bytes(film([own, ...hits, ...seen]))).toBe(bytes(film([own])))
  })

  it('lays no seen knock with its switch off: the mix is the same bytes as with the touches alone', () => {
    expect(laid(film([own, ...hits, ...seen], { touches: true }), 'seen-')).toEqual([])
    expect(bytes(film([own, ...hits, ...seen], { touches: true }))).toBe(bytes(film([own, ...hits], { touches: true })))
    expect(laid(film([own, ...hits, ...seen], { seen: true }), 'seen-')).toEqual([])
  })

  it('lays the seen knocks under their own label on the throw, and leaves the true hits as they were', () => {
    const on = film([own, ...hits, ...seen], { touches: true, seen: true })
    expect(laid(on, 'seen-').map((p) => [p.cue, p.frame])).toEqual([['seen-wall', 66 - TOUCH.seenLeadFrames], ['seen-post', 120 - TOUCH.seenLeadFrames]])
    expect(laid(on, 'touch-')).toEqual(laid(film([own, ...hits], { touches: true }), 'touch-'))
    expect(bytes(on)).not.toBe(bytes(film([own, ...hits], { touches: true })))
  })
})

