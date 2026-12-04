import { test } from 'vitest'
import { CUE } from '../src/boss/film/cues'
import { deathFile } from '../src/boss/film/act'
import { playedNow } from '../src/arena/wounds/feet'
import { fileFilm, FIGHT_BEFORE as BEFORE } from '../src/film-clock'
test('probe: the wounds\' clock on the file and on the machine\'s own', () => {
  console.log('CUE', JSON.stringify({ VOLLEY: CUE.VOLLEY, FALL: CUE.FALL, DOWN: CUE.DOWN, ARMS: CUE.ARMS, FIRE: CUE.FIRE, BREAKS: CUE.BREAKS, GONE: CUE.GONE, WALK: CUE.WALK }))
  let last = 0
  for (let own = 11990; own <= 12100; own++) { const f = fileFilm(own + BEFORE), d = deathFile(f) - f; if (own % 10 === 0 || Math.abs(d - last) > 0.5 || [11997, 12007, 12013, 12021, 12029, 12059, 12060, 12061, 12075, 12078, 12096, 12097].includes(own)) console.log('CLK own', own, 'played', own - 391, 'file', f.toFixed(2), 'back to own', playedNow(f).toFixed(1), 'deathFile', deathFile(f).toFixed(2), 'ahead by', d.toFixed(2)); last = d }
})
