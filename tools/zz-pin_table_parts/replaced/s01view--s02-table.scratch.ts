// SCRATCH, UNREAD (order 715), imported by nothing: it would replace src/scenes/pinball/s02/table.ts, whose md5 at the base wip/scene-pinball-2 6ce7219d is e6c1bd816f98fd0e732630b32613434a. From my first scratch view s01; this file's md5 before this line was laid over it: fcacc453077f5ee738d2ed8443869ade.
// SCRATCH (never pushed): the table by the table-parts kit, full day.
import type { Draw } from '../contract'
import { drawTable } from '../kit/table-parts'
export const draw: Draw = (a, out) => drawTable(a.n, out)
