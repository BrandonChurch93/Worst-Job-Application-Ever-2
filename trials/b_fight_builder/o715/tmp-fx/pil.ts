import { FILM_BREAKS } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/breaks'
for (const b of FILM_BREAKS as any[]) if ((b.x < 760 || b.y < 420) || b.thing === 'pillar') console.log(b.thing, b.arena, b.frame, Math.round(b.x), Math.round(b.y), b.r, b.how)
