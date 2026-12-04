await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { expect, it, vi } from 'vitest'
import { fightCalls } from '../src/boss/fight/calls'
import { CUES, frameAt } from '../src/boss/fight/score'
it('calls', () => {
  const c = fightCalls()
  console.log(c.filter((k) => k.frame > 9700).map((k) => ['C', k.bar, k.frame, k.call, k.answer, k.kind, k.force, k.from.join(','), k.hit.join(','), k.at.join(',')].join(' | ')).join('\n'))
  console.log(CUES.filter((k) => frameAt(k.at) > 9700).map((k: any) => ['Q', k.at, frameAt(k.at), k.blow ?? '', k.strike ?? '', k.answer ?? '', k.taken ?? '', k.arrow.join(','), k.boss.join(',')].join(' | ')).join('\n'))
  expect(c.length).toBeGreaterThan(0)
})
