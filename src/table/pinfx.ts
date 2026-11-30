// The effects of the pinball scene in the film: the burning ball and what goes with it. The live site draws none of it. Lengths are in balls, times in seconds, speeds in balls a second.
// Every effect hangs on the kinds and ids of `src/pages/step3/film-events.json`, never on a frame number.

// The way a ball went: the page keeps where every ball was at each of the last `points` film frames (`hz` a second), so a flame can lie along the way the ball really came. `gone` marks a ball that was not on the table.
export const TRACK = { hz: 60, points: 56, gone: -9999 }

// The fire. A ball is set alight by the event `light` (the kick under the sign "You're Fired") and burns until `out`; a steel ball launched after that burns from its launch until it is gone. `rise` is how long the fire takes to reach its size, `burst` how long the flash of catching fire lasts, `die` how long it takes to go out.
// `flames`: tongues a ball, each living `life` seconds (longer or shorter by `lifeVary`), born on the ball's shell `shell` from its middle, `wide` across at birth and at death (half widths), climbing `climb` a second, leaning back along the way the ball came by `lean` seconds of its speed against its climb, swaying `sway` to the side `swayHz` times a second. A tongue's tip stands `tall` above its root on a ball at rest and up to `stretch` times more on a fast one. A ball slower than `fast` balls a second keeps its tongues for only `slowLife` of their life at rest, so its fire is short and upright; a fast ball's is a long tail. A share `crown` of the tongues stays on the ball and stands up (they live `crownLife` of a life, are dragged back by only `crownDrag` of the way and lean `crownLean` as much); the rest is the tail, of which up to `torn` are torn out toward its end. `heat` is how strong the soft glow of heat round the fire is (added light: it shows where the picture is dark). `pool` is how far the pool of warm light reaches that the fire throws on the floor of the table, `poolLevel` how strong it is.
// `smoke`: puffs a ball, each living `smokeLife`, born `smokeFrom` seconds behind the ball, `smokeWide` across at birth and death, climbing `smokeClimb` a second, as dark as `smokeDark` of what lies behind it.
// `embers`: sparks a ball, each living `emberLife`, thrown `emberOut` sideways and `emberUp` upward, falling at `emberFall`, `emberWide` across and drawn `emberLong` seconds of their speed long.
// `light`: the true light a burning ball throws, how strong, how far, how high over the ball's middle, and how much it flickers, `flickerHz` times a second.
// `hero`: within this many ball radii of the clear ball's middle, as the camera sees it, no flame is drawn (first number) and from the second on all of it, so the arrow is seen. Fire that lies behind the ball is seen through its glass at `heroBehind` of its strength.
export const FIRE = {
  light: 'firehouse-kick',
  out: ['drain', 'ball-open'],
  rise: 0.1,
  burst: 0.22,
  die: 0.25,
  flames: 170,
  life: 0.75,
  lifeVary: 0.5,
  shell: 0.34,
  wide: [0.44, 0.16],
  climb: 1.9,
  lean: 0.3,
  sway: 0.3,
  swayHz: 5,
  tall: 0.95,
  stretch: 0.7,
  crown: 0.3,
  crownLife: 0.45,
  crownDrag: 0.12,
  crownLean: 0.2,
  torn: 0.8,
  fast: 12,
  slowLife: 0.36,
  heat: 0.05,
  pool: 3.4,
  poolLevel: 0.85,
  smoke: 36,
  smokeLife: 0.9,
  smokeFrom: 0.1,
  smokeWide: [0.3, 0.95],
  smokeClimb: 2.2,
  smokeDark: 0.8,
  embers: 30,
  emberLife: 0.6,
  emberOut: [1.5, 7],
  emberUp: [2, 9],
  emberFall: 30,
  emberWide: 0.045,
  emberLong: 0.022,
  lightPower: 3.2,
  lightReach: 6,
  lightHigh: 0.7,
  flicker: 0.35,
  flickerHz: 17,
  hero: [0.86, 1.3],
  heroBehind: 0.6
}

// Before it is set alight the ball only smoulders in a frenzy: smoke and a glow of heat, no flame. From the events of these kinds, `rise` and `die` seconds in and out, and it grows by `more` with every frenzy.
export const SMOULDER = { from: 'frenzy-start', to: 'frenzy-end', rise: 0.4, die: 0.5, first: 0.6, more: 0.4 }

// The scorch a burning ball leaves where it strikes: a ragged black mark `scorch` across (least and most), darkening the floor by `dark`, lying `lift` page pixels over it, with cinders that glow for `glow` seconds. `skip`: things struck in the air, which leave no mark on the floor. The page keeps the `marks` newest. They lie until the event `until` (the scene leaves the table there and the film hands the page back as the live site has it, with a clean table) and fade over the `fade` seconds before it.
export const SCORCH = { scorch: [1.5, 2.3], dark: 0.82, lift: 2, glow: 2, marks: 64, skip: ['street.highway', 'street.garage'], until: 'ball-open', fade: 0.4 }

// The colours of the fire in linear light, from its edge to its heart: the clear ball burns white and gold with a blue root, a steel ball burns orange.
export const FLAME_CLEAR: [number, number, number][] = [[0.2, 0.04, 0.0], [1.2, 0.4, 0.03], [1.45, 0.95, 0.2], [1.5, 1.4, 1.0]]
export const FLAME_STEEL: [number, number, number][] = [[0.13, 0.016, 0.0], [1.1, 0.17, 0.01], [1.4, 0.5, 0.04], [1.5, 1.1, 0.35]]
export const ROOT_CLEAR: [number, number, number] = [0.15, 1.1, 2.2]
export const LIGHT_CLEAR: [number, number, number] = [1, 0.74, 0.38]
export const LIGHT_STEEL: [number, number, number] = [1, 0.46, 0.13]

// One number from 0 to 1 for two whole numbers: the same in every run and on every machine.
export function chance(a: number, b: number): number {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}
