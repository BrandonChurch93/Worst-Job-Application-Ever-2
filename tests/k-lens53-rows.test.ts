import { describe, expect, test } from 'vitest'
import { at as frameOf } from '../src/scenes/fight/clock/plan53'
import { bare53 } from '../src/scenes/fight/kit/lens53'

const OWED: readonly (readonly [string, string])[] = [['37.1', '42.1']]

describe('the frames of bars 29 to 41 that have no row of the lens', () => {
  test('they are the stretches typed here and no others', () => {
    expect(bare53()).toEqual(OWED.map(([a, b]) => [frameOf(a), frameOf(b) - 1]))
  })
})
