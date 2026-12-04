import { ARENA, PILLARS, PANES, MIDDLE, SEAMS, SLABS } from '/home/user/workspace/wja-scratch/c8/fight-join/src/arena/layout'
console.log(JSON.stringify({ arena: ARENA, pillars: PILLARS, panes: PANES, middle: MIDDLE, seams: SEAMS.map((s: any) => ({ id: s.id, points: s.points })), slabs: SLABS.map((s: any) => ({ id: s.id, outline: s.outline })) }))
