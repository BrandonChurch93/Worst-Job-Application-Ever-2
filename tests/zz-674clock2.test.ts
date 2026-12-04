import { test } from 'vitest'
import { deathFile } from '../src/boss/film/act'
import { fileFilm, FIGHT_BEFORE as BEFORE } from '../src/film-clock'
test('probe 2: where the file frame is held and where the machine\'s own clock leaves it', () => {
  let was = -1, wasD = 0, held = false
  for (let own = 11000; own <= 12400; own++) {
    const f = fileFilm(own + BEFORE), d = deathFile(f) - f
    if (Math.abs(d - wasD) > 0.01) console.log('CK2 own', own, 'played', own - 391, 'file', f.toFixed(2), 'deathFile', deathFile(f).toFixed(2), 'ahead by', d.toFixed(2), '(before:', wasD.toFixed(2) + ')')
    const h = Math.abs(f - was) < 0.001
    if (h !== held) console.log('CK2 own', own, 'played', own - 391, h ? 'file frame HELD at' : 'file frame runs again from', f.toFixed(2))
    held = h; was = f; wasD = d
  }
})
