import { afterEach, describe, expect, it } from 'vitest'
import { arrowSample } from '../src/film-sharp'
import '../src/pages/step1/index'
import { soloForce } from '../src/pages/step1/solo'

// Change note 012, the film's one-field step 1: the page hands its answer in to the arrow's one sample (src/film-sharp.ts). Before this nothing handed it in,
// so the hit and the dash were drawn with the open shutter. The frames are of the file's count (step 1 from 1140): the film hands in sourceFrame(played, true),
// which is that count whatever the film's order does to the units before step 1.
describe('step 1 with one field: the hand-in of the one sample', () => {
  afterEach(() => soloForce(null))

  it('names the dodge, the hit and the dash while the trial is on, the frames he is thrown from the last sample, and no frame while it is off', () => {
    soloForce('one')
    expect([1499, 1522, 1669, 1875, 2214].map(arrowSample)).toEqual([null, null, null, null, null])
    expect([1500, 1521, 1670, 1671, 1698, 1744, 1874].map(arrowSample)).toEqual(['first', 'first', 'first', 'first', 'first', 'first', 'first'])
    expect([1672, 1677, 1697].map(arrowSample)).toEqual(['last', 'last', 'last'])
    soloForce('was')
    for (let f = 1140; f < 3264; f++) expect(arrowSample(f)).toBeNull()
    soloForce(null)
    for (let f = 1140; f < 3264; f++) expect(arrowSample(f)).toBeNull()
  })
})
