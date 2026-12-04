import { it } from 'vitest'
import fs from 'node:fs'
it('ht', async () => {
  const A: any = await import('../src/arena/wounds/arrow'), C: any = await import('../src/boss/fight/choreo'), Pr: any = await import('../src/arena/wounds/pairs')
  const halts = A.arrowHalts().map((h: any) => ({ x: +h.x.toFixed(3), y: +h.y.toFixed(3), from: h.from, to: h.to, gap: h.gap }))
  const place: Record<number, number[] | null> = {}
  for (let o = 9380; o <= 9480; o++) { const q = C.fightPlaceIn(o); place[o] = q ? q.map((v: number) => +v.toFixed(2)) : null }
  const on = Pr.played(); const pairs = on ? on.pairs.filter(([own]: [number, number]) => own >= 9380 && own <= 9480) : null
  fs.writeFileSync(process.env.OUTP!, JSON.stringify({ asJoin: A.restsAsJoin(), halts, place, pairs }))
})
