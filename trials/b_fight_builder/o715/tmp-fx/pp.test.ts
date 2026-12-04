import { it } from 'vitest'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
it('pp', async () => {
  const C: any = await import('../src/boss/fight/choreo'), S: any = await import('../src/boss/fight/score'), F: any = await import('../src/film/fight'), CFG: any = await import('../src/config'), Q: any = await import('../src/boss/film/cues')
  const h = (v: unknown): string => createHash('md5').update(JSON.stringify(v) ?? 'u').digest('hex').slice(0, 10)
  const P = Number(process.env.PLAYED ?? 12462), own = CFG.ownFrame(P), src = CFG.sourceFrame(P)
  F.setPlayedFrame(P, own); const fight = S.fightClock(src), room = C.fightRoom(src); F.setPlayedFrame(null)
  const until = C.FIGHT.until, rows: Record<string, string[]> = {}, full: Record<string, unknown> = {}
  for (let f = C.FIGHT.from - 5; f <= until + 900; f++) {
    const parts = [C.fightPoseIn(f), C.fightPlaceIn(f), C.fightLiftIn(f), C.fightSpanIn(f), C.fightFxIn(f), C.fightCarryAt(f)]
    rows[f] = parts.map(h)
    if (Math.abs(f - fight) <= 2 || [9040, 9041, 9042, 9043, 9118, 9439, 9450, 9461].includes(f)) full[f] = parts
  }
  const once = { skids: h(C.fightSkids()), tail: h(C.fightTail()), contacts: h(C.fightContacts()), keys: C.fightKeys().length, asks: h(C.fightAsks()), blasts: h(C.BLASTS), cues: h(S.CUES), score: h(S.SCORE), CUE: Q.CUE }
  fs.writeFileSync(process.env.OUTP!, JSON.stringify({ played: P, ownAsFile: own, source: src, fight, room, from: C.FIGHT.from, until, before: F.FIGHT_BEFORE, extra: F.FIGHT_EXTRA, on: F.FIGHT_ON, once, rows, full, skids: C.fightSkids(), keyFrames: C.fightKeys().map((k: any) => k.f) }))
})
