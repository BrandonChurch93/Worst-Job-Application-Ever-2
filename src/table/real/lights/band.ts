import * as THREE from 'three'

// The thin band of light the ball wears in the frenzy, uneven round its turn. `wide`: its width at its thinnest and its widest place, as shares of the even width; `turns`: how many thin and wide places lie round it; `arcs`: how many brighter arcs lie round it; `sway`: how unequal those arcs are in length; `low`: its light between two arcs, as a share of an arc's; `turn`: how far the whole pattern turns in a second, in turns; `lag`: where the widths start against the arcs, in turns.
export const BAND = { wide: [0.6, 1.6], turns: 2, arcs: 3, sway: 0.9, low: 0.3, turn: 0.08, lag: 0.19 }
// The film's halo round the ball, as light a fast ball leaves behind: every arc is whole at its front and thins to nothing toward its tail, in threads of unequal length with gaps in them. `halo`: its inner and outer radius in balls, half as thick as the live site's; `round` and `steps`: the corners round its ring and the steps from the band to each of its two rims; `head`: where along an arc its light is whole, 0 its tail and 1 its front end; `fall`: the power by which a thread's light falls from there to its tail's end; `ends`: the shortest and the longest thread, as shares of the arc behind the head; `mid`: how much of a thread's length it has from lying in the middle of the halo's width, the rest from which thread it is, so the arc narrows toward its tail; `threads`: how many threads lie across it; `drift`: how far a thread wanders across the halo along its way, in turns of the thread pattern over 2 pi, and how many times round the turn; `gaps`: how many gaps lie round the turn, in two sets that do not fall together; `slant`: how far the gaps of each set lean across the halo's width, in radians; `cut`: how much of a thread's faint end the gaps take, 0 none of it; `soft`: how soft a gap's end is, as a share of the light; `lean`: the two offsets, in turns over 2 pi, by which the threads and the gaps of one arc differ from the next.
export const FILM_HALO = { halo: [0.59, 0.84], round: 128, steps: 12, head: 0.85, fall: 1, ends: [0.2, 1], mid: 0.4, threads: 5, drift: [1.2, 2], gaps: [7, 17], slant: [5, 8], cut: 0.7, soft: 0.2, lean: [2.4, 1.7] }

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

const share = (x: number): number => Math.max(0, Math.min(1, x))

// One arc of the film's halo: `along` it from its tail, 0, to its front end, 1, `across` from the halo's inner rim, 0, to its outer, 1, at `way` round the turn; `arc` tells the arcs apart.
function arcAt(along: number, across: number, way: number, arc: number): number {
  const H = FILM_HALO
  const thread = 0.5 + 0.5 * Math.sin(H.threads * across * TURN + arc * H.lean[0]! + H.drift[0]! * Math.sin(H.drift[1]! * way + arc))
  const reach = H.ends[0]! + (H.ends[1]! - H.ends[0]!) * (H.mid * (1 - Math.abs(2 * across - 1)) + (1 - H.mid) * thread)
  const from = H.head * (1 - reach)
  const body = along >= H.head ? ((1 - along) / (1 - H.head)) ** 2 : share((along - from) / (H.head - from)) ** H.fall
  const grain = (2 + Math.sin(H.gaps[0]! * way + across * H.slant[0]! + arc * H.lean[1]!) + Math.sin(H.gaps[1]! * way - across * H.slant[1]! + arc * H.lean[0]! * H.lean[1]!)) / 4
  const whole = body * body
  return body * (whole + (1 - whole) * thread * thread) * share((grain - (1 - body) * H.cut) / H.soft)
}

// The film's halo at one place: `way` round the turn and `across` from its inner rim, 0, to its outer, 1. 0 to 1 of the light the halo has at that radius.
export function trailAt(way: number, across: number): number {
  const turns = (BAND.arcs * way + BAND.sway * Math.sin(way) + Math.PI / 2) / TURN
  return arcAt(turns - Math.floor(turns), across, way, ((Math.floor(turns) % BAND.arcs) + BAND.arcs) % BAND.arcs)
}

// The film's halo: every corner of the ring takes the light of its place, by `trailAt`. `levels` is the halo's light at each of the ring's radii, the band's radius among them. Called after `wear`.
export function fade(g: THREE.BufferGeometry, row: number[], levels: number[], colour: number[], level: number, thin: number, seconds: number): void {
  const c = g.getAttribute('color') as THREE.BufferAttribute
  const [first, count] = row as [number, number]
  const band = first / count
  for (let i = 0; i < count; i++) {
    const at = (i / (count - 1)) * TURN - seconds * BAND.turn * TURN
    for (let j = 0; j < levels.length; j++) {
      const k = trailAt(at, j / (levels.length - 1))
      const lit = j === band ? level * k + (1 - level) * thin * litAt(at) : levels[j]! * k
      c.setXYZ(j * count + i, colour[0]! * lit, colour[1]! * lit, colour[2]! * lit)
    }
  }
  c.needsUpdate = true
}
