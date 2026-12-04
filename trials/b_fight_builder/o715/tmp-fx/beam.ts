import { fightPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { bossPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/act'
const row = (f: number, name: string, ox: number, oy: number, h: number, z0: number) => {
  const p = fightPlaceAt(f)!
  const dx = p[0] - ox, dy = p[1] - oy
  const along = dx * Math.cos(h) + dy * Math.sin(h), side = -dx * Math.sin(h) + dy * Math.cos(h)
  const bz = name === 'nose' ? 123 - (along - 275) * (77 / 875) : z0
  console.log(f, name, 'him', p.map((v) => Math.round(v)).join(' '), 'along', along.toFixed(0), 'side', side.toFixed(0), 'beam up', bz.toFixed(0), along > 0 && Math.abs(side) < 62 && Math.abs(p[2] + 45 - bz) < 90 ? '<<< NEAR' : '')
}
for (const [a, b] of [[9339, 9348], [9361, 9370], [9383, 9392]] as const) for (let f = a; f <= b; f++) { const B = bossPlaceAt(f) as any; row(f, 'nose', B.x, B.y, B.heading ?? B.h, 0) }
for (let f = 9354; f <= 9370; f += 2) { const B = bossPlaceAt(f) as any; row(f, 'breech', B.x, B.y, Math.atan2(322 - B.y, 165 - B.x), 100) }
console.log(Object.keys(bossPlaceAt(9360) as any))
