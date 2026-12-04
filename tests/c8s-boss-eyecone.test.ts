import { describe, expect, it } from 'vitest'
import { EYE, eyeCone } from '../src/boss/look1/dread'

describe('the red wedge of the eye is out of the film', () => {
  it('is out in the film and whole on the live site', () => {
    expect(EYE.film).toBe(false)
    expect(eyeCone(true)).toBe(0)
    expect(eyeCone(false)).toBe(1)
  })
})
