import { test } from 'vitest'
import { CUE } from '../src/boss/film/cues'
import { HOLES } from '../src/arena/wounds/plan'
import { playedFrom } from '../src/arena/wounds/feet'
import { FIGHT_BEFORE, FIGHT_ON, fightFilm, fileFilm } from '../src/film-clock'
import { FIGHT } from '../src/boss/fight/choreo'
test('probe n1: every hole, its kind, born, first count and how long its born frame is held', () => {
  console.log('N1 FIGHT_ON', FIGHT_ON, 'BEFORE', FIGHT_BEFORE, 'FIGHT', FIGHT.from, FIGHT.until, 'CUE', JSON.stringify(CUE).slice(0, 400))
  HOLES.forEach((o, i) => {
    const first = playedFrom(o.born), last = fightFilm(o.born) - FIGHT_BEFORE
    console.log('N1', i, o.kind, 'id', o.id, 'born', o.born, 'page', Math.round(o.x + 960), Math.round(540 - o.y), 'r', Math.round(o.r), 'slab', o.slab, 'first count', first, 'last count of that file frame', last, 'played', first - 391, 'file at first', fileFilm(first + FIGHT_BEFORE))
  })
})
