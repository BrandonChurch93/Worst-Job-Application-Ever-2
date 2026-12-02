import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const drawn = vi.hoisted(() => ({ frame: null as number | null }))
vi.mock('../src/boss/film/cues', async (original) => ({ ...(await original<typeof import('../src/boss/film/cues')>()), filmFrameNow: (): number | null => drawn.frame }))

import { beat, config, unitStart } from '../src/config'
import { CursorBody } from '../src/cursor/body'
import { restLook } from '../src/cursor/contract'
import { FEEL } from '../src/cursor/act/feel'

let TYPING: typeof import('../src/cursor/film/typing').TYPING
let typingNow: typeof import('../src/cursor/film/typing').typingNow
let actingLook: typeof import('../src/cursor/act/acting').actingLook

const fps = config.film.fps
const scared = (): number => {
  const b = new CursorBody()
  b.reset(600, 500)
  const p = b.pose()
  p.feel = { ...FEEL.scared }
  const out = restLook(1.5)
  actingLook!(p, out)
  return out.body.pale
}

describe('the film\'s typing part of step 1', () => {
  beforeAll(async () => {
    vi.resetModules()
    ;({ TYPING, typingNow } = await import('../src/cursor/film/typing'))
    ;({ actingLook } = await import('../src/cursor/act/acting'))
  })
  beforeEach(() => { drawn.frame = null })

  it('runs from the first frame of step 1 to the end of the address, inside the unit', () => {
    const first = Math.round(unitStart('step1') * fps)
    const unit = config.film.units.find((u) => u.id === 'step1')!
    expect(TYPING.first).toBe(first)
    expect(TYPING.until).toBe(first + Math.round(beat('step1.email').to * fps))
    expect(TYPING.until).toBeGreaterThan(TYPING.first)
    expect(TYPING.until).toBeLessThanOrEqual(first + Math.round(unit.seconds * fps))
  })

  it('is never on where no film frame is drawn', () => {
    expect(typingNow()).toBe(false)
    expect(scared()).toBe(FEEL.scared.pale)
  })

  it('is on for its own frames and the shutter\'s samples of them, and off before and after', () => {
    for (const [frame, on] of [[TYPING.first - 1, false], [TYPING.first, true], [TYPING.first + 0.5, true], [TYPING.until - 0.25, true], [TYPING.until, false], [TYPING.until + 600, false]] as const) {
      drawn.frame = frame
      expect(typingNow()).toBe(on)
    }
  })

  it('keeps the scared arrow white on its frames and pale off them', () => {
    drawn.frame = TYPING.first + 600
    expect(scared()).toBe(0)
    drawn.frame = TYPING.until + 10
    expect(scared()).toBe(FEEL.scared.pale)
  })
})
