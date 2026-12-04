// TRIAL CELL (pin_table_lights's trial tree only; never pushed): the old table with every lamp on, then the light kit.
import { drawTable } from '../kit/s01-table'
import { all } from '../kit/table-lights'
import type { Draw } from '../contract'
export const draw: Draw = (a, out) => { drawTable({ levels: [1, 1, 1], website: 0.05, pull: 0, since: {}, flippers: [25, 25, 25, 25, 25, 25], door: 0 }, out); all(out, a.n) }
