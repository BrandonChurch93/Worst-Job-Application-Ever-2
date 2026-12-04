import { FILM_BREAKS } from '/home/user/workspace/wja-scratch/c8/fight-join/src/boss/film/breaks'
for (const b of FILM_BREAKS as any[]) if (b.cue === 'VOLLEY' || (b.cue === 'ROCKETS' && b.frame >= 9060)) console.log(b.cue, b.arena, b.frame, Math.round(b.x), Math.round(b.y), b.thing)
