// How a window in the floor answers a ball that rolls over it, in time. Where the ball is decides how far the window may rise (`near` of the levels); the count kept here decides how far it has come up since the ball came.

// `rise`: the seconds the brighter light of a window takes to come up, from the step the middle of the ball is over its glass. Four frames of the film.
// `shade`: how much of its own light the glass loses right under the middle of the ball; the loss falls away evenly to nothing at `far`. `far`: where the soft dark spot ends, in ball radii from the middle of the ball: one radius and the reach of the window's answer, so the glass changes only with a ball in reach.
// `show`: how much of its show of the window the ball holds back while it stands on the glass, so the glass seen through the ball is darker than the glass beside it. `wall`: how much of the window's light the wall of the ball holds back there, so its rim stays the darker of the two.
// `most`: the most of the way up a window may take in one frame of the film, just under two fifths.
export const OVER = { rise: 4 / 60, shade: 0.45, far: 2.1, show: 0.35, wall: 0.85, most: 0.39 }

// One step of a window's count. `was` is how far its light has come up, 0 to 1, or undefined with no ball in reach. `gap` is the gap between the rim of the ball and the rim of the glass in balls: at half a ball under zero the middle of the ball is over the rim. `reach` is the gap at which the window forgets the ball.
export function stepOver(was: number | undefined, gap: number, reach: number, dt: number): number | undefined {
  if (gap >= reach) return undefined
  const k = was ?? 0
  return gap <= -0.5 ? Math.min(1, k + dt / OVER.rise) : k
}

// How far the light is up for a count: 0 to 1, eased at both ends, so no frame takes more than a part of the way.
export const risen = (k: number): number => {
  const t = Math.max(0, Math.min(1, k))
  return t * t * (3 - 2 * t)
}

// The count that shows a level: `risen` read backwards.
export const unrisen = (level: number): number => 0.5 - Math.sin(Math.asin(1 - 2 * Math.max(0, Math.min(1, level))) / 3)

// How far a window may rise for a ball at `gap`, as the levels read it from the picture: 1 with the ball `deep` balls inside, 0 at `reach`.
export const placed = (gap: number, reach: number, deep: number): number => {
  const t = Math.max(0, Math.min(1, -gap / deep)) * 0.5 + Math.max(0, Math.min(1, 1 - gap / reach)) * 0.5
  return t * t * (3 - 2 * t)
}

// One step of the film's limiter on a window's rise. `was` is the count the window may show at most, then the level it showed on each of the last `frame` steps, oldest first; `want` is the level its count and the ball's place ask for, `place` the ball's place alone. The level shown is `want`, or the level of one frame ago and `OVER.most` if that is less. Nothing is kept for a window that has stood dark for a frame.
export function stepLit(was: number[] | undefined, want: number, place: number, frame: number): number[] | undefined {
  const shown = Math.min(want, (was?.[1] ?? 0) + OVER.most)
  const next = [shown < want ? unrisen(shown / place) : 1]
  for (let i = 2; i <= frame; i++) next.push(was?.[i] ?? 0)
  next.push(shown)
  return next.some((x, i) => i > 0 && x > 0) ? next : undefined
}
