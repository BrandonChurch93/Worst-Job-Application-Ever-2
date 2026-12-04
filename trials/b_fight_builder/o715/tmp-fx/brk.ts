import * as B from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/breaks'
import { fightPlaceAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/fight/choreo'
const rows = (B as any).FILM_BREAKS as any[]
console.log(Object.keys(rows[0]))
for (const b of rows) { if (b.frame < 8868 || b.frame >= 9667) continue
  const p = fightPlaceAt(b.frame)!; let near = 1e9, at = 0
  for (let f = b.frame - 10; f < b.frame; f++) { const q = fightPlaceAt(f); if (!q) continue; const d = Math.hypot(q[0] - b.x, q[1] - b.y); if (d < near) { near = d; at = f } }
  console.log(b.frame, b.name ?? b.id, Math.round(b.x), Math.round(b.y), 'r', b.r, 'now', Math.round(Math.hypot(p[0] - b.x, p[1] - b.y)), 'nearest before', Math.round(near), 'at', at) }
