import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { EFFECT_MIN_SECONDS, WORST, addRow, allow, capsOf, effectSeconds, emptyLedger, estimate, holdAt, limits, sheetOf, spentUnder, totalOf } from '../tools/credits.mjs'

const cfg: any = JSON.parse(readFileSync(path.join(process.cwd(), 'config', 'showcase.json'), 'utf8'))
const spent = (n: number): any => {
  const l: any = emptyLedger()
  addRow(l, { time: 't', endpoint: 'e', what: 'w', asked: 'a', answer: 'HTTP 200', cost: n, how: 'h' })
  return l
}

describe('the cap on sound credits', () => {
  it('reads the cap, the reserve and the extras line from the config', () => {
    const L = limits(cfg, emptyLedger())
    expect(L.cap).toBe(cfg.audio.creditCap)
    expect(L.limit).toBe(cfg.audio.creditCap - cfg.audio.creditReserveAfterReview)
    expect(L.extrasStop).toBe(cfg.audio.creditCap * cfg.audio.creditExtrasStopFraction)
    const after: any = emptyLedger()
    after.reviewReached = true
    expect(limits(cfg, after).limit).toBe(cfg.audio.creditCap)
  })

  it('never allows a sound effect without a length', () => {
    const l = emptyLedger()
    expect(allow({ kind: 'effect', what: 'x', prompt: 'a knock' }, l, cfg).ok).toBe(false)
    expect(allow({ kind: 'effect', what: 'x', prompt: 'a knock', seconds: Number.NaN }, l, cfg).ok).toBe(false)
    expect(allow({ kind: 'effect', what: 'x', prompt: 'a knock', seconds: 0 }, l, cfg).ok).toBe(false)
    expect(allow({ kind: 'effect', what: 'x', prompt: 'a knock', seconds: 0.4 }, l, cfg).ok).toBe(true)
  })

  it('asks for a short cue at the shortest length the endpoint makes', () => {
    expect(effectSeconds(0.15)).toBe(EFFECT_MIN_SECONDS)
    expect(effectSeconds(4)).toBe(4)
    expect(estimate({ kind: 'effect', seconds: 0.15 }, emptyLedger())).toBe(Math.ceil(EFFECT_MIN_SECONDS * WORST.effect))
  })

  it('checks a call at the dearest known rate until the rate is measured', () => {
    const l: any = emptyLedger()
    expect(estimate({ kind: 'speech', text: 'x'.repeat(40) }, l)).toBe(40 * WORST.speech)
    l.rates.speech = { perCharacter: 0.5, how: 'measured' }
    expect(estimate({ kind: 'speech', text: 'x'.repeat(40) }, l)).toBe(20)
    l.rates.effect = { perSecond: 20, how: 'measured' }
    expect(estimate({ kind: 'effect', seconds: 2 }, l)).toBe(40)
  })

  it('makes no call that would pass the cap less the reserve', () => {
    const limit = cfg.audio.creditCap - cfg.audio.creditReserveAfterReview
    const near = spent(limit - 10)
    expect(allow({ kind: 'speech', what: 'x', text: 'ten chars.' }, near, cfg).ok).toBe(true)
    expect(allow({ kind: 'speech', what: 'x', text: 'eleven char' }, near, cfg).ok).toBe(false)
    expect(allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 0.5 }, near, cfg).ok).toBe(false)
    near.reviewReached = true
    expect(allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 0.5 }, near, cfg).ok).toBe(true)
    expect(allow({ kind: 'speech', what: 'x', text: 'y' }, spent(cfg.audio.creditCap), cfg).ok).toBe(false)
  })

  it('makes no call that would pass a hard limit Brandon has set under the cap', () => {
    const l: any = spent(4660)
    l.rates.effect = { perSecond: 12, how: 'measured' }
    l.hardLimits = [{ limit: 4677, from: 'Brandon, by Partner', words: '"the ledger does not pass 4,677 without his word".' }]
    expect(limits(cfg, l).limit).toBe(4677)
    expect(allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 1 }, l, cfg).ok).toBe(true)
    const no = allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 2 }, l, cfg)
    expect(no.ok).toBe(false)
    expect(no.why).toContain('4677')
    expect(sheetOf(l, cfg)).toContain('Hard limit: 4677')
    l.hardLimits[0].lifted = 'his word'
    expect(allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 2 }, l, cfg).ok).toBe(true)
  })

  it('makes no paid call of any kind while a hold stands, and leaves the limit above it standing (Brandon, by Partner, November 29)', () => {
    const l: any = spent(4214)
    l.rates.effect = { perSecond: 12, how: 'measured' }
    l.hardLimits = [{ limit: 4677, from: 'Brandon, by Partner', words: '"the ledger does not pass 4,677 without his word".' }]
    expect(allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 1 }, l, cfg).ok).toBe(true)
    const rows = l.rows.length
    expect(holdAt(l, 'Brandon, by Partner, November 29', '"Let\'s hold off on spending more audio tokens now."', '2026-11-29T19:50:00Z')).toBe(4214)
    expect(l.rows.length).toBe(rows + 1)
    expect(totalOf(l)).toBe(4214)
    expect(limits(cfg, l).limit).toBe(4214)
    for (const call of [{ kind: 'effect', what: 'x', prompt: 'p', seconds: 0.5 }, { kind: 'speech', what: 'x', text: 'a' }]) {
      const no = allow(call as any, l, cfg)
      expect(no.ok).toBe(false)
      expect(no.why).toContain('4214')
      expect(no.why).toContain('hold off')
    }
    const sheet = sheetOf(l, cfg)
    expect(sheet).toContain('Hard limit: 4214')
    expect(sheet).toContain('Left before it: 0')
    expect(sheet).toContain('Also standing, above it: 4677')
    l.hardLimits[1].lifted = 'his word'
    expect(limits(cfg, l).limit).toBe(4677)
    expect(allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 1 }, l, cfg).ok).toBe(true)
  })

  it('counts each paid call under a cap Brandon has set for its kind of work, and makes none that would pass it (change note 004 item 7)', () => {
    const l: any = spent(3166)
    l.rates.effect = { perSecond: 12, how: 'measured' }
    l.hardLimits = [{ limit: 4677, from: 'Brandon, by Partner', words: 'w' }]
    l.caps = [{ name: 'narration', limit: 650, from: 'Brandon, by Partner, change note 004 item 7', words: 'w' }, { name: 'effects', limit: 24, from: 'the same', words: 'w' }]
    const none = allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 1 }, l, cfg)
    expect(none.ok).toBe(false)
    expect(none.why).toContain('--cap')
    expect(allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 1, cap: 'no such cap' }, l, cfg).ok).toBe(false)
    expect(allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 1, cap: 'effects' }, l, cfg).ok).toBe(true)
    addRow(l, { time: 't', endpoint: 'e', what: 'w', asked: 'a', answer: 'HTTP 200', cost: 12, how: 'h', cap: 'effects' })
    expect(spentUnder(l, 'effects')).toBe(12)
    expect(spentUnder(l, 'narration')).toBe(0)
    expect(allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 1, cap: 'effects' }, l, cfg).ok).toBe(true)
    const over = allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 1.5, cap: 'effects' }, l, cfg)
    expect(over.ok).toBe(false)
    expect(over.capped).toBe('effects')
    expect(over.why).toContain('24')
    // A statement before a spend is a row that costs nothing and moves no total.
    addRow(l, { time: 't', endpoint: 'none: a statement before a spend', what: 'w', asked: 'nothing, no call', answer: 'about 549', cost: 0, how: 'a statement costs nothing', cap: 'narration' })
    expect(totalOf(l)).toBe(3178)
    expect(spentUnder(l, 'narration')).toBe(0)
    const sheet = sheetOf(l, cfg)
    expect(sheet).toContain('## Caps')
    expect(sheet).toContain('- effects: 12 of 24 used, 12 left.')
    expect(sheet).toContain('- narration: 0 of 650 used, 650 left.')
    expect(capsOf(l).length).toBe(2)
    l.caps[1].lifted = 'his word'
    expect(capsOf(l).length).toBe(1)
  })

  it('checks a model that has no measured rate at the dearest known rate', () => {
    const l: any = emptyLedger()
    l.rates.speech = { perCharacter: 0.439, how: 'measured' }
    expect(estimate({ kind: 'speech', text: 'x'.repeat(40) }, l)).toBe(18)
    expect(estimate({ kind: 'speech', text: 'x'.repeat(40), model: 'other' }, l)).toBe(40 * WORST.speech)
    l.rates.speechByModel = { other: { perCharacter: 0.6, how: 'measured' } }
    expect(estimate({ kind: 'speech', text: 'x'.repeat(40), model: 'other' }, l)).toBe(24)
  })

  it('makes nothing extra once the extras line is passed', () => {
    const past: any = spent(cfg.audio.creditCap * cfg.audio.creditExtrasStopFraction + 1)
    past.reviewReached = true
    expect(allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 0.5, extra: true }, past, cfg).ok).toBe(false)
    expect(allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 0.5 }, past, cfg).ok).toBe(true)
    expect(allow({ kind: 'effect', what: 'x', prompt: 'p', seconds: 0.5, extra: true }, spent(100), cfg).ok).toBe(true)
  })

  it('keeps a running total and writes a row for every call', () => {
    const l: any = emptyLedger()
    addRow(l, { time: 't1', endpoint: 'GET /v1/user/subscription', what: 'quota', asked: 'a read', answer: 'ok', cost: 0, how: 'free' })
    addRow(l, { time: 't2', endpoint: 'POST /v1/text-to-speech', what: 'a line | take 1', asked: '40 characters', answer: 'HTTP 200', cost: 20, how: 'reported' })
    addRow(l, { time: 't3', endpoint: 'POST /v1/sound-generation', what: 'cue step', asked: '0.5 s', answer: 'HTTP 200', cost: 6, how: 'reported' })
    expect(totalOf(l)).toBe(26)
    const sheet = sheetOf(l, cfg)
    expect(sheet).toContain(`Running total: 26 of ${cfg.audio.creditCap}. Calls: 3.`)
    expect(sheet.split('\n').filter((x: string) => /^\| \d+ \|/.test(x)).length).toBe(3)
    expect(sheet).toContain('| 3 | t3 | POST /v1/sound-generation | cue step | 0.5 s | HTTP 200 | 6 | reported | 26 |')
    expect(sheet).toContain('a line / take 1')
    expect(sheet).not.toMatch(/\u2014/)
  })
})
