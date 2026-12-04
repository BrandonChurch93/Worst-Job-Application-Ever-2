import { test, expect } from 'vitest'
import { CUE } from '../src/boss/film/cues'
import { HOLES } from '../src/arena/wounds/plan'
import { playedFrom } from '../src/arena/wounds/feet'
import { FIGHT_BEFORE, fileFilm, fightFilm, setPlayedFrame } from '../src/film-clock'
import { lateWounds, leadOf, lateLead, craterDust, lateKey } from '../src/arena/wounds/late'
import { woundLights } from '../src/arena/wounds/lights'
test('probe n2: the lead of the two wounds born early, count by count', () => {
  lateKey(true, true)
  const ws = lateWounds()
  console.log('N2 wounds', JSON.stringify(ws))
  const holdEnd = fightFilm(CUE.ARMS - 1) - FIGHT_BEFORE
  console.log('N2 file', CUE.ARMS - 1, 'last count', holdEnd, 'FIRE', CUE.FIRE, 'first count of FIRE', playedFrom(CUE.FIRE))
  let was = -1
  for (const own of [11730, 12029, 12030, 12031, 12059, 12060, 12061, 12067, 12068, 12096, 12097, 12114, 12117, 12176, 12177, 12180, 12210, 12211, 12400, holdEnd, holdEnd + 1, holdEnd + 50, holdEnd + 84, holdEnd + 88, holdEnd + 89, holdEnd + 91, holdEnd + 92, holdEnd + 200]) {
    const asFile = own + FIGHT_BEFORE, file = fileFilm(asFile)
    setPlayedFrame(own - 391, asFile)
    const leads = ws.map((w) => leadOf(w, file))
    console.log('N2 own', own, 'played', own - 391, 'file', file, 'leads', leads.join(' '), 'wound clocks', ws.map((w, i) => file + leads[i]!).join(' '), 'ages', ws.map((w, i) => file + leads[i]! - w.born).join(' '), 'lights from the two holes', woundLights(file).length)
    was = file
  }
  setPlayedFrame(null)
  for (const w of ws) expect(HOLES[w.hole]!.born).toBe(w.born)
  console.log('N2 no film frame: leads at file 9557', ws.map((w) => leadOf(w, 9557)).join(' '), 'at 9700', ws.map((w) => leadOf(w, 9700)).join(' '), 'at 9760', ws.map((w) => leadOf(w, 9760)).join(' '))
  console.log('N2 dust counts', HOLES.map((o, n) => [n, craterDust(o, n).count]).filter((x) => x[1] !== undefined).map((x) => x.join(':')).join(' '))
  console.log('N2 lead of hole 0', lateLead(HOLES[0]!, 9557))
})
