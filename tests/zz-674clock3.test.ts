import { test } from 'vitest'
import { CUE } from '../src/boss/film/cues'
import { HOLES } from '../src/arena/wounds/plan'
test('probe 3: which holes are born between the held file frame and the clock my line gives', () => {
  const inR = HOLES.filter((o) => o.born > 9557 && o.born <= 9614)
  console.log('CK3 holes in all', HOLES.length, 'born 9558 to 9614:', inR.length, inR.map((o) => `${o.kind} born ${o.born} page (${Math.round(o.x + 960)},${Math.round(540 - o.y)}) r ${Math.round(o.r)}`).join(' | '))
  const before = HOLES.filter((o) => o.born > 9557 - 90 && o.born <= 9557)
  console.log('CK3 holes born in the 90 frames before the hold (their dust still stands in the held frame):', before.length, before.map((o) => `${o.kind} born ${o.born} page (${Math.round(o.x + 960)},${Math.round(540 - o.y)}) r ${Math.round(o.r)}`).join(' | '))
  console.log('CK3 CUE.FALL', CUE.FALL, 'last hole born', HOLES[HOLES.length - 1]?.born)
})
