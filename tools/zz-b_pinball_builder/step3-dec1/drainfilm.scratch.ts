// scratch, unread, imported by nothing. Would be the new file src/pages/step3/drainfilm.ts on feb6a5e63 (replaces none). No switch of its own. Below this line: my machine's copy, md5 0fe0b3434f8e3d15dc50ada3de8f9262.
import type { Shape } from '../../stage/types'

// The ball's way out through the tube, in the film. `gear`: radians the arrow turns for each ball's width travelled down the drain, in place of the tumble's own; 0 leaves the tumble as it is. `edge`: how dark the glass's own rim is drawn while the ball is in the tube, 0 not at all, 1 at most. `fresh`: 1 keeps the arrow whole in the tube and lets it tire at the outlet, 0 leaves it tired from the drain on.
export const DRAIN_FILM = { gear: 0, edge: 0, fresh: 0 }

// The rim's darkness for the ball, at the ball's middle.
export const glassEdge = (x: number, y: number, z: number): Shape => ({ id: 'show.glass', part: 'table-lights', kind: 'box', x, y, w: 0, h: 0, z0: z, z1: z, tone: 'light', v: [DRAIN_FILM.edge] })
