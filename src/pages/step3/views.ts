// The film's views of the long table, in balls: across the table from its left edge, down the page, up from the top floor. `low` looks up the length of the Street tier from behind the bats: where the eye is and where it looks, as `[across from the middle, down the tier, up]`. The same view stands behind the bats of the two tiers above. `storm` is low among the Office tier's cups for the storm of four balls, given as `low` is. `side` travels down the tier with the ball: the eye and the look as `[across from the middle, down from the ball, up]`, and `runs` gives for each shot from the side in turn how far down the tier the look stands when the shot starts and when it ends: one eased move a shot, never back. `save` is the film's view of the last save through the save camera: nearer and lower than the live site's, so that the apron below the bats stays out of the picture.
export const VIEWS = {
  low: { eye: [0, 15.2, 1.2], at: [0, 3.5, -2.0] },
  storm: { eye: [0.4, 9.4, 0.9], at: [-0.2, 5.8, -0.95] },
  save: { eye: [-0.15, 16.6, 3.0], at: [0, 6.5, -2.2] },
  side: { eye: [-8.6, 1.2, 4.4], at: [0.6, -0.4, -2.2], runs: [[4.0, 5.5], [5.0, 2.5], [2.5, 8.0]] }
}
