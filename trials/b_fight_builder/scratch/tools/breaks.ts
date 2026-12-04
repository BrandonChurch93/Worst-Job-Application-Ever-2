import * as B from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/breaks'
import { fightPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
const fn = (B as any).FILM_BREAKS
const list = typeof fn === 'function' ? fn() : fn
for (const b of list) if (b.frame >= 8868 && b.frame < 9667) {
  const near = [-4, -3, -2, -1, 0, 1, 2].map((d) => { const p = fightPlaceAt(b.frame + d)!; return Math.round(Math.hypot(p[0] - b.x, p[1] - b.y)) })
  console.log(b.frame, b.arena, b.thing, Math.round(b.x), Math.round(b.y), 'r', b.r, 'his distance at -4..+2:', near.join(' '))
}
