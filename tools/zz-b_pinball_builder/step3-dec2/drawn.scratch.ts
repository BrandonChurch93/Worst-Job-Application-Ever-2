// scratch, unread, imported by nothing. Would be the new file src/pages/step3/drawn.ts on wip/b_pinball_builder 6ba62627 (replaces none). No switch of its own. Below this line: my machine's copy, md5 74cc4ccbb6bddd1f74cf1a34f40ab875.
// Parts the machine draws that the run has no body for, beside which the film's page throws a ball: the eye reads a knock there. The page names a seen knock for such a throw (seen.ts); the run and every frame stay as they are.
// ball: the ball whose throws are read, the clear ball; the steel balls' turns are not chased, by the Builder's ruling of December 2. near: ball widths between the ball's skin and the part's, at or under which the throw is a knock on the part.
// list: for each part the kind and the name its knock is told by, in the words of the layout's bodies, the radius of one of its uprights and the middles of its uprights at the height of a ball's middle, in balls on the page. The one part is the trestle of the wire ramp whose two legs the clear ball passes on film frames 6370 to 6373.
export const DRAWN = { ball: 0, near: 0.3, list: [{ kind: 'post', id: 'street.highway.trestle', r: 0.047, at: [[8.792, 42.001], [8.544, 41.066]] }] }

// The listed part a ball's middle is beside, and the gap between their skins in ball widths: none, when no part is that near.
export const partAt = (ball: number, x: number, y: number, half: number): { part: number; gap: number } => {
  let part = -1
  let gap = DRAWN.near
  if (ball !== DRAWN.ball) return { part, gap }
  DRAWN.list.forEach((p, n) => {
    for (const u of p.at) {
      const d = Math.hypot(x - u[0]!, y - u[1]!) - half - p.r
      if (d > gap) continue
      gap = d
      part = n
    }
  })
  return { part, gap }
}
