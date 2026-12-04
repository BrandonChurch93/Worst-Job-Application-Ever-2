import { fightPoseAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
import { slabCarry } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/arena/lava/slabs'
import { BLOWS } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/cursor/film/blows'
import { bossPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/act'
const rows: string[] = []
let last = ''
for (let f = 8868; f <= 9666; f++) {
  const p: any = fightPoseAt(f)
  const low = Math.min(...p.feet.map((t: number[]) => t[1] * p.scale)) + p.ground
  const hs = p.feet.map((t: number[]) => slabCarry(p.x + t[0] * p.scale, p.y, f).z)
  const h = Math.max(...hs)
  const planted = low <= 2
  const tag = `${planted ? 'P' : low < 60 ? 'n' : 'a'} h ${Math.round(h / 4) * 4}`
  if (tag !== last && (planted || low < 60) && h > 2) rows.push(`${f} (${Math.round(p.x)},${Math.round(p.y)}) low ${Math.round(low)} h ${hs.map((v: number) => v.toFixed(0)).join('/')} ${planted ? 'PLANTED' : ''}`)
  last = tag
}
console.log(rows.join('\n'))
console.log('boss floor:', [8868, 8944, 9000, 9200, 9300, 9450, 9540].map((f) => { const b = bossPlaceAt(f); return f + ':' + slabCarry(b.x, b.y, f).z.toFixed(0) }).join(' '))
console.log('blows planted:', BLOWS.filter((b) => { const p: any = fightPoseAt(b.frame); return Math.min(...p.feet.map((t: number[]) => t[1] * p.scale)) + p.ground <= 2 }).map((b) => { const p: any = fightPoseAt(b.frame); return `${b.frame}:${slabCarry(p.x, p.y, b.frame).z.toFixed(0)}` }).join(' '))
