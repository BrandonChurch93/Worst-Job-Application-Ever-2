import { it } from 'vitest'
import fs from 'node:fs'
it('map', async () => {
  const CFG: any = await import('../src/config'), F: any = await import('../src/film/fight'), S: any = await import('../src/boss/fight/score'), Q: any = await import('../src/boss/film/cues')
  const total = Math.round(CFG.config.film.units.reduce((a: number, u: any) => a + u.seconds, 0) * CFG.config.film.fps)
  const rows: any[] = []
  for (let p = 0; p < total; p++) {
    const file = CFG.sourceFrame(p), own = CFG.ownFrame(p)
    if (file < Q.CUE.ROUND2 - 5 || file > Q.CUE.ARMS + 5) continue
    F.setPlayedFrame(p, own)
    let fight = -1
    try { fight = S.fightClock(file) } catch (e) { fight = -2 } finally { F.setPlayedFrame(null) }
    if (fight >= 11880 && fight <= 12160) rows.push([p, file, own, +fight.toFixed(2)])
  }
  fs.writeFileSync(process.env.OUTP ?? '/tmp/fx/o674/map.json', JSON.stringify({ total, CUE: Q.CUE, rows }))
})
