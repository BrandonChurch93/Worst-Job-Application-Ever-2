// The machine's light show: numbers and rules that the page of step 3 and the table's lights both read. Lengths are in balls, times in seconds.

// A strike sends a wave of light out through the lamps: `speed` is how fast its front runs, `band` half its width, and by how hard the strike was (1 to 3): `seconds` how long it lives, `reach` how far it gets, `level` how bright a lamp under the front is.
export const WAVE = { speed: 30, band: 1.6, seconds: [0, 0.3, 0.4, 0.75], reach: [0, 6, 9, 80], level: [0, 0.6, 0.85, 1] }
// The trail behind the clear ball in a frenzy: `long` is its length, `seconds` the oldest strike it still bends at, `wide` its width at the ball, `points` the most bends it keeps.
export const TRAIL = { long: 4.2, seconds: 0.3, wide: 0.8, points: 6 }
// The same trail in the film, where the lens is low and close: `wide`, its width as a share of the live site's; `white`, how far its light at the ball goes from the tail's blue toward white; `light`, its light as a share of the live site's.
export const TRAIL_FILM = { wide: 0.5, white: 0.3, light: 0.6 }
// The trail behind a steel ball in the film: straight back against its way, `seconds` of its speed long and at most `long`, cut short at the place the ball was last struck if that lies within `near` of the line. No trail under `least` balls a second or shorter than `short`. `wide`: its width at the ball. `pieces`: how many pieces one is drawn in, `most`: how many steel balls have one. `tail`, `white`: its light at its end and at the ball.
export const TAILS = { long: 1.5, seconds: 0.0375, near: 0.8, least: 6, short: 0.4, wide: 0.6, pieces: 8, most: 5, tail: [0.5, 0.75, 1.3], white: [1.5, 1.6, 1.7] }
// In a frenzy every `every`-th strike sets the tier's other cups off one after another, `gap` seconds apart, while the strike is younger than `seconds`.
export const CHAIN = { every: 2, gap: 0.05, seconds: 0.4 }
// Strikes that follow each other inside `run` are a run and build a heat from 0 to 1, full at the strike that has `full` strikes of its run before it; the heat does not fall while the run goes on, and after its last strike it falls evenly to nothing at `seconds`; a full heat draws the sparks `sparks` times as long, the ring `ring` times as wide and the flash at the strike `core` times as big, and takes their colour `tint` of the way from gold to an electric blue.
export const HEAT = { seconds: 0.5, full: 11, run: 0.25, sparks: 1.3, ring: 1.4, core: 1.3, tint: 0.6 }
// The ring of the held instant on the hardest strike of a frenzy, a ring of added light round the ball: its radius runs evenly from the first to the second `ring` over `seconds`, and its light falls evenly to nothing on the way. It is a soft band, uneven round its turn (`SHOW` in `real/lights/show.ts`), `wide` across and never more than `most` pixels of the `picture`; where the picture's edge is nearer than the second radius, the light is gone by the edge. `level` is how bright its strongest place is at birth, against white.
export const HELD = { ring: [0.75, 1.75], seconds: 0.1, wide: 0.12, most: 24, picture: [1920, 1080], level: 3 }

// How bright a lamp `far` balls from a strike of the age `age` is, 0 to 1.
export function waveLevel(far: number, age: number, hard: number): number {
  const h = Math.max(1, Math.min(3, Math.round(hard)))
  if (age < 0 || age >= WAVE.seconds[h]! || far > WAVE.reach[h]!) return 0
  const u = (far - WAVE.speed * age) / WAVE.band
  if (u <= -1 || u >= 1) return 0
  return WAVE.level[h]! * (0.5 + 0.5 * Math.cos(Math.PI * u)) * (1 - age / WAVE.seconds[h]!)
}

// The brightest any of the strikes makes a lamp at `x`, `y`. A strike is four numbers in a row: x, y, age, hard.
export function waveAt(strikes: number[], x: number, y: number): number {
  let best = 0
  for (let i = 0; i + 4 <= strikes.length; i += 4) best = Math.max(best, waveLevel(Math.hypot(x - strikes[i]!, y - strikes[i + 1]!), strikes[i + 2]!, strikes[i + 3]!))
  return best
}

// The chase up the launch lane in the film: `lead` seconds before the plunger strikes, a front of light leaves the plunger and runs up the lane at `speed` balls a second, and another follows every `gap` seconds until `till` seconds after the strike. A lamp of the lane within `band` balls of a front is lit, the most `level` under the front itself; a front goes out at `reach` balls. `lane`: a lamp is one of the lane's if it stands within this many balls of the plunger's line. Each front carries a lamp of its own that lights the lane's walls as it passes: `light` its power, `lightReach` its reach in balls, `high` how far over the floor it hangs, in balls, `glow` its colour.
export const CHASE = { lead: 0.1, speed: 72, gap: 0.1, band: 1.4, level: 1, till: 0.3, reach: 40, lane: 0.5, light: 1.2, lightReach: 5, high: 0.9, glow: [1, 0.78, 0.45] }

// How far up the lane from the plunger each front of the chase is, in balls, `since` seconds after the plunger's strike (before it, under nothing).
export function chaseFronts(since: number): number[] {
  const out: number[] = []
  for (let i = 0; -CHASE.lead + i * CHASE.gap <= CHASE.till + 1e-9 && -CHASE.lead + i * CHASE.gap <= since; i++) {
    const far = CHASE.speed * (since + CHASE.lead - i * CHASE.gap)
    if (far <= CHASE.reach) out.push(far)
  }
  return out
}

// How bright the chase makes a lamp `far` balls up the lane from the plunger at that time, 0 to `level`.
export function chaseLevel(far: number, since: number): number {
  let best = 0
  for (const front of chaseFronts(since)) {
    const u = (far - front) / CHASE.band
    if (far >= 0 && u > -1 && u < 1) best = Math.max(best, CHASE.level * (0.5 + 0.5 * Math.cos(Math.PI * u)))
  }
  return best
}
