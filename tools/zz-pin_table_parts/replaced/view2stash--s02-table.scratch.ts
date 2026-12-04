// SCRATCH, UNREAD (order 715), imported by nothing: it would replace src/scenes/pinball/s02/table.ts, whose md5 at the base wip/scene-pinball-2 6ce7219d is e6c1bd816f98fd0e732630b32613434a. From a stash on my scratch view view2 (stash WIP on view-scratch-2: bd301aa8f); this file's md5 before this line was laid over it: d157f73e07717ac74a82c8c89e745291.
// SCRATCH (never pushed)
import type { Draw } from '../contract'
import { all } from '../kit/table-lights'
import { drawTable } from '../kit/table-parts'
export const draw: Draw = (a, out) => { drawTable(a.n, out); all(out, a.n) }
