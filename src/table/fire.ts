// The fire the clear ball catches when a run of strikes is at full heat. Lengths are in balls, times in seconds.
// `heat`: the heat of a strike from which it sets the ball alight. `seconds`: how long the ball burns after the last such strike, and `fall` the last part of that in which the fire dies.
// The flame is drawn in `tongues` soft lights from the ball back along its way, `long` in all; a tongue is `wide[0]` across at the ball and `wide[1]` at the far end, climbs up to `rise` over the floor, sways `lick` to the side, and changes `hz` times a second.
// A strike in the fire throws `embers` embers that live `emberSeconds`, fly up to `emberFar`, climb up to `emberRise` and are `emberSize` across.
// It leaves a scorch ring on the floor that stays: from `scorch[0]` to `scorch[1]` from the strike, taking `dark` of the floor's light away, lying `lift` page pixels over the floor; its rim glows for `glow` seconds. The page keeps `marks` rings.
export const FIRE = { heat: 1, seconds: 0.5, fall: 0.2, tongues: 26, long: 4.8, wide: [1.1, 0.35], rise: 1.5, lick: 0.45, hz: 20, embers: 16, emberSeconds: 0.6, emberFar: 2.8, emberRise: 1.5, emberSize: 0.14, scorch: [0.9, 1.8], dark: 0.8, lift: 2, glow: 0.8, marks: 40, each: 4 }

// A number from 0 to 1 that is always the same for the same two numbers.
export function chance(a: number, b: number): number {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return s - Math.floor(s)
}
