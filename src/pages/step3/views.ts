// The film's views of the long table, in balls: across the table from its left edge, down the page, up from the top floor. `low` looks up the length of the Street tier from behind the bats: where the eye is and where it looks, as `[across from the middle, down the tier, up]`. `side` travels down the tier with the ball: the eye and the look as `[across from the middle, down from the ball, up]`, and `span` the nearest and farthest down the tier the look may stand.
export const VIEWS = {
  low: { eye: [0, 15.2, 1.2], at: [0, 3.5, -2.0] },
  side: { eye: [-8.6, 3.2, 4.4], at: [0.6, -0.4, -2.2], span: [2.5, 8.5] }
}
