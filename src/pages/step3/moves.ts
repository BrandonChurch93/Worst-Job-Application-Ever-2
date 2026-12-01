// The film's shots that move where the shot list names a standing view: one eased move over the whole shot, from the view's own place to the place given here. `shot` is the view's name in the shot list and `nth` which of its shots in turn, from 0. `tier` is the floor the place is measured on, and `eye` and `at` are where the lens is and where it looks when the shot ends, as `[across from the middle, down the tier, up]` in balls.
export interface Move { shot: string; nth: number; tier: number; eye: [number, number, number]; at: [number, number, number] }
export const MOVES: Move[] = [
  { shot: 'table-replyall', nth: 0, tier: 1, eye: [0.5, 13.5, 8.2], at: [0.6, 5.5, -2] },
  { shot: 'street-gate', nth: 0, tier: 2, eye: [-0.8, 4.5, 1.2], at: [0, 0.6, -2.6] }
]

export const moveAt = (film: readonly (readonly [number, string, number])[], i: number, time: number): { move: Move; k: number } | null => {
  const name = film[i]![1]
  let nth = 0
  for (let j = 0; j < i; j++) if (film[j]![1] === name) nth++
  const move = MOVES.find((m) => m.shot === name && m.nth === nth)
  if (!move) return null
  const u = Math.max(0, Math.min(1, (time - film[i]![0]) / Math.max(1e-6, film[Math.min(i + 1, film.length - 1)]![0] - film[i]![0])))
  return { move, k: u * u * (3 - 2 * u) }
}

export const partWay = (a: readonly number[], b: readonly number[], k: number): [number, number, number] => [a[0]! + (b[0]! - a[0]!) * k, a[1]! + (b[1]! - a[1]!) * k, a[2]! + (b[2]! - a[2]!) * k]
