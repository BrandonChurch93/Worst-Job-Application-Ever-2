import * as THREE from 'three'

// The thin band of light the ball wears in the frenzy, uneven round its turn. `wide`: its width at its thinnest and its widest place, as shares of the even width; `turns`: how many thin and wide places lie round it; `arcs`: how many brighter arcs lie round it; `sway`: how unequal those arcs are in length; `low`: its light between two arcs, as a share of an arc's; `turn`: how far the whole pattern turns in a second, in turns; `lag`: where the widths start against the arcs, in turns.
export const BAND = { wide: [0.6, 1.6], turns: 2, arcs: 3, sway: 0.9, low: 0.3, turn: 0.08, lag: 0.19 }
// The film's halo round the ball. `halo`: its inner and outer radius in balls, half as thick as the live site's; `low`: its light between two arcs as a share of an arc's, so that it is arcs that fade out along their length and no closed ring.
export const FILM_HALO = { halo: [0.59, 0.84], low: 0.12 }

const TURN = Math.PI * 2

// The band's light at one place of its turn, `low` to 1.
export function litAt(way: number): number {
  const wave = 0.5 + 0.5 * Math.sin(BAND.arcs * way + BAND.sway * Math.sin(way))
  return BAND.low + (1 - BAND.low) * wave * wave
}

// The band's width at one place of its turn, as a share of the even width.
export function wideAt(way: number): number {
  return BAND.wide[0]! + (BAND.wide[1]! - BAND.wide[0]!) * (0.5 + 0.5 * Math.sin(BAND.turns * (way + BAND.lag * TURN)))
}

// Writes the band into the ring it lies in. `row` is the band's first corner and how many it has, with the halo's nearest corners one such row before and one after; `rim` and `across` are the band's radius and even width; `level` is the halo's light at the band's sides, `thin` how much of its own light the band has over that; `seconds` turns the pattern.
export function wear(g: THREE.BufferGeometry, row: number[], rim: number, across: number, colour: number[], level: number, thin: number, seconds: number): void {
  const p = g.getAttribute('position') as THREE.BufferAttribute
  const c = g.getAttribute('color') as THREE.BufferAttribute
  const flat = (g.userData.flat ??= Float32Array.from(p.array)) as Float32Array
  const [first, count] = row as [number, number]
  for (let i = 0; i < count; i++) {
    const way = (i / (count - 1)) * TURN
    const at = way - seconds * BAND.turn * TURN
    const lit = level + (1 - level) * thin * litAt(at)
    c.setXYZ(first + i, colour[0]! * lit, colour[1]! * lit, colour[2]! * lit)
    const half = (across / 2) * wideAt(at)
    for (const side of [-1, 1]) {
      const n = (first + side * count + i) * 3
      flat[n] = Math.cos(way) * (rim + side * half)
      flat[n + 1] = Math.sin(way) * (rim + side * half)
    }
  }
  c.needsUpdate = true
}

// The film's halo: every corner of the ring takes the light of its place round the turn, so the halo is brightest in the arcs and falls to `low` of that between them. `levels` is the halo's light at each of the ring's radii, `band` the band's radius among them. Called after `wear`.
export function fade(g: THREE.BufferGeometry, row: number[], levels: number[], colour: number[], level: number, thin: number, seconds: number): void {
  const c = g.getAttribute('color') as THREE.BufferAttribute
  const [first, count] = row as [number, number]
  const band = first / count
  for (let i = 0; i < count; i++) {
    const at = (i / (count - 1)) * TURN - seconds * BAND.turn * TURN
    const arc = (litAt(at) - BAND.low) / (1 - BAND.low)
    const k = FILM_HALO.low + (1 - FILM_HALO.low) * arc
    for (let j = 0; j < levels.length; j++) {
      const lit = j === band ? level * k + (1 - level) * thin * litAt(at) : levels[j]! * k
      c.setXYZ(j * count + i, colour[0]! * lit, colour[1]! * lit, colour[2]! * lit)
    }
  }
  c.needsUpdate = true
}
