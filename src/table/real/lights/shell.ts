import * as THREE from 'three'
import { studio } from '../../../post/studio'
import { BURST, shardLife } from '../../burst'
import { BALL } from '../../layout'
import { THROW } from '../../once'
import { HANDED } from '../../handed'
import { lit } from '../light'
import type { Zone } from '../zone'

export interface Shell { pieces: THREE.InstancedMesh; edges: THREE.InstancedMesh }
export interface Throw { chance: (serial: number, n: number) => number; thrown: (out: number, up: number, fall: number, bounce: number, start: number, t: number) => [number, number, number]; keep: (p: THREE.Vector3, r: number) => number }

const turn = new THREE.Quaternion()
const lean = new THREE.Quaternion()
const size = new THREE.Vector3()
const place = new THREE.Vector3()
const mid = new THREE.Vector3()
const way = new THREE.Vector3()
const spin = new THREE.Euler()
const at = new THREE.Matrix4()
const own = new THREE.Matrix4()
const tint = new THREE.Color()
const ALONG = new THREE.Vector3(1, 0, 0)
const span = (r: number[], u: number): number => r[0]! + (r[1]! - r[0]!) * u

const bent = (x: number, y: number, out: THREE.Vector3): THREE.Vector3 => {
  const r = BALL / 2
  return out.set(r * Math.sin(x / r) * Math.cos(y / r), r * Math.sin(y / r), r * (Math.cos(x / r) * Math.cos(y / r) - 1))
}

const corner = (i: number, out: THREE.Vector3): THREE.Vector3 => {
  const c = BURST.piece[i]!
  return bent(c[0]! * BALL, c[1]! * BALL, out)
}

// A piece of the shell as a solid: its outer face bent to the ball's round, its inner face `THROW.thick` nearer the ball's middle, and a flat wall on each of its four sides.
const patch = (): THREE.BufferGeometry => {
  const n = BURST.pieceCut
  const c = BURST.piece
  const r = BALL / 2
  const core = new THREE.Vector3(0, 0, -r)
  const inner = 1 - (THROW.thick * BALL) / r
  const at = (i: number, j: number, k: number): THREE.Vector3 => {
    const s = i / n
    const t = j / n
    const x = (c[0]![0]! * (1 - s) + c[1]![0]! * s) * (1 - t) + (c[3]![0]! * (1 - s) + c[2]![0]! * s) * t
    const y = (c[0]![1]! * (1 - s) + c[1]![1]! * s) * (1 - t) + (c[3]![1]! * (1 - s) + c[2]![1]! * s) * t
    return bent(x * BALL, y * BALL, new THREE.Vector3()).sub(core).multiplyScalar(k).add(core)
  }
  const places: number[] = []
  const ways: number[] = []
  const tones: number[] = []
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const face = (p: THREE.Vector3[], round: number): void => {
    const flat = a.copy(p[1]!).sub(p[0]!).cross(b.copy(p[2]!).sub(p[0]!)).normalize().clone()
    const out = round === 0 ? flat : p[0]!.clone().sub(core).normalize().multiplyScalar(round)
    const q = flat.dot(out) < 0 ? [p[0]!, p[2]!, p[1]!] : p
    for (const v of q) {
      const w = round === 0 ? out : v.clone().sub(core).normalize().multiplyScalar(round)
      places.push(v.x, v.y, v.z)
      ways.push(w.x, w.y, w.z)
      if (round < 0) tones.push(THROW.wall[1]! * THROW.cool[0]!, THROW.wall[1]! * THROW.cool[1]!, THROW.wall[1]! * THROW.cool[2]!)
      else tones.push(THROW.face, THROW.face, THROW.face)
    }
  }
  const wall = (p: THREE.Vector3[], off: THREE.Vector3): void => {
    const flat = a.copy(p[1]!).sub(p[0]!).cross(b.copy(p[2]!).sub(p[0]!)).normalize().clone()
    const q = flat.dot(off) < 0 ? [p[0]!, p[2]!, p[1]!] : p
    if (flat.dot(off) < 0) flat.negate()
    for (const v of q) {
      places.push(v.x, v.y, v.z)
      ways.push(flat.x, flat.y, flat.z)
      tones.push(THROW.wall[0]! * THROW.cool[0]!, THROW.wall[0]! * THROW.cool[1]!, THROW.wall[0]! * THROW.cool[2]!)
    }
  }
  const middle = at(n / 2, n / 2, (1 + inner) / 2)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      for (const [k, round] of [[1, 1], [inner, -1]] as const) {
        face([at(i, j, k), at(i + 1, j, k), at(i + 1, j + 1, k)], round)
        face([at(i, j, k), at(i + 1, j + 1, k), at(i, j + 1, k)], round)
      }
    }
  }
  for (let i = 0; i < n; i++) {
    for (const [from, till] of [[[i, 0], [i + 1, 0]], [[i, n], [i + 1, n]], [[0, i], [0, i + 1]], [[n, i], [n, i + 1]]] as const) {
      const off = at(from[0], from[1], 1).add(at(till[0], till[1], 1)).multiplyScalar(0.5).sub(middle)
      wall([at(from[0], from[1], 1), at(till[0], till[1], 1), at(till[0], till[1], inner)], off)
      wall([at(from[0], from[1], 1), at(till[0], till[1], inner), at(from[0], from[1], inner)], off)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(places, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(ways, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(tones, 3))
  return g
}

export function buildShell(group: THREE.Object3D, z: Zone, bursts: number, glow: () => THREE.MeshBasicMaterial): Shell {
  const steel = lit(studio(new THREE.MeshStandardMaterial({ color: new THREE.Color(THROW.steel[0]!, THROW.steel[1]!, THROW.steel[2]!), metalness: THROW.steel[3]!, roughness: THROW.steel[4]!, vertexColors: true, transparent: true })), z)
  const pieces = new THREE.InstancedMesh(patch(), steel, bursts * BURST.pieces)
  const edges = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0).scale(1, 0.5, 0.5), glow(), bursts * BURST.pieces * BURST.edges.length)
  edges.setColorAt(0, new THREE.Color(1, 1, 1))
  edges.renderOrder = THROW.over[1]!
  edges.userData.order = THROW.over[1]!
  pieces.renderOrder = THROW.over[0]!
  pieces.userData.order = THROW.over[0]!
  pieces.name = 'fx-shell'
  edges.name = 'fx-shell-edges'
  for (const o of [pieces, edges]) {
    o.count = 0
    o.visible = false
    o.frustumCulled = false
    group.add(o)
  }
  return { pieces, edges }
}

// What the film draws once a frame of a piece: `back` puts a thing where the frame's first sample saw it, `keep` is `Throw.keep` as that sample had it, `px` how many film px one page px at a place took in that sample, `glow` the share of their light the hot sides keep, `long` the most film px one may be long and `aim` the place the pieces are thrown toward and `berth` the place a burst must not lie near to throw any (`THROW.berth`).
export interface Once { back: THREE.Matrix4; keep: (p: THREE.Vector3, r: number) => number; px: (p: THREE.Vector3) => number; glow: number; long: number; aim: THREE.Vector3; berth: THREE.Vector3 }

const reach = Math.max(...BURST.piece.flatMap((a) => BURST.piece.map((b) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!)))) * BALL
// The share of its size a piece of the size share `k` at `p` keeps in the film: all of it while its widest reach is at most `most` film px, and beyond that so much that it reaches `most`.
const far = (once: Once | null, p: THREE.Vector3, k: number, most: number): number => {
  if (!once) return 1
  const long = reach * k * once.px(p)
  return long <= most ? 1 : most / long
}

// Where a piece thrown in the film is at the age `t`: how far along the floor, how high, and the age at which it came to rest, below nought while it still moves. Landed, it skips on by `THROW.skip`.
const skipped = (out: number, up: number, t: number): [number, number, number] => {
  const land = (up + Math.sqrt(up * up + 2 * BURST.fall * BURST.from)) / BURST.fall
  if (t <= land) return [out * t, BURST.from + up * t - 0.5 * BURST.fall * t * t, -1]
  let far = out * land
  let from = land
  let rise = BURST.fall * land - up
  let run = out
  for (;;) {
    rise *= THROW.skip[0]!
    run *= THROW.skip[1]!
    if (rise < THROW.skip[2]!) return [far, 0, from]
    const hop = (2 * rise) / BURST.fall
    if (t <= from + hop) return [far + run * (t - from), rise * (t - from) - 0.5 * BURST.fall * (t - from) * (t - from), -1]
    far += run * hop
    from += hop
  }
}

// How the piece `i` of the burst `b` is thrown: its heading, its speed along the floor and upward, and how long it is drawn. In the film it is thrown toward `once.aim`, to either side of it by its own chance, a share of the pieces aside of that by `THROW.stray`, and it is gone `THROW.rest` after it has come to rest.
const flight = { to: 0, out: 0, up: 0, life: 0 }
const fly = (b: number[], i: number, by: Throw, once: Once | null): void => {
  const serial = b[1]!
  if (!once) {
    flight.to = 6.283185307179586 * by.chance(serial, i + 720)
    flight.out = span(BURST.pieceOut, by.chance(serial, i + 760))
    flight.up = span(BURST.pieceUp, by.chance(serial, i + 800))
    flight.life = shardLife(by.chance(serial, i + 960))
    return
  }
  const stray = by.chance(serial, i + 1000) < THROW.stray[0]!
  flight.to = Math.atan2(once.aim.y - b[3]!, once.aim.x - b[2]!) + THROW.spread * (2 * by.chance(serial, i + 720) - 1) + (stray ? THROW.stray[1]! : 0)
  flight.out = span(THROW.out, by.chance(serial, i + 760)) * (stray ? span([THROW.stray[2]!, THROW.stray[3]!], by.chance(serial, i + 1040)) : 1)
  flight.up = span(THROW.up, by.chance(serial, i + 800))
  flight.life = Math.min(span(THROW.life, by.chance(serial, i + 960)), skipped(flight.out, flight.up, Infinity)[2] + THROW.rest)
}

// Sets `out` to where the piece `i` of the burst `b` stands at the age `age`, and gives its size as a share; 0 where it is not drawn.
const stand = (out: THREE.Matrix4, b: number[], i: number, age: number, by: Throw, keep: (p: THREE.Vector3, r: number) => number, once: Once | null): number => {
  const serial = b[1]!
  if (once && Math.hypot(b[2]! - once.berth.x, b[3]! - once.berth.y) < THROW.berth[2]! * BALL) return 0
  fly(b, i, by, once)
  if (age >= flight.life) return 0
  const fade = Math.min(1, (flight.life - age) / BURST.fade)
  const to = flight.to
  const q = once ? skipped(flight.out, flight.up, age) : by.thrown(flight.out, flight.up, BURST.fall, 0, BURST.from, age)
  const turns = BURST.pieceSpin * age * (0.5 + by.chance(serial, i + 880))
  spin.set(turns + 6.283185307179586 * by.chance(serial, i + 900), turns * 0.6 * by.chance(serial, i + 920), to)
  turn.setFromEuler(spin)
  place.set(b[2]! + Math.cos(to) * q[0] * BALL, b[3]! + Math.sin(to) * q[0] * BALL, b[4]! + (q[1] + BURST.pieceLift) * BALL)
  const full = span(BURST.pieceSize, by.chance(serial, i + 840)) * fade * keep(place, BALL * 0.3)
  const k = full * far(once, place, full, span(THROW.reach, by.chance(serial, i + 840)) * fade)
  if (k <= 0) return 0
  out.compose(place, turn, size.set(k, k, k))
  return k
}

// Sets the pieces of the bursts alive: each of `bursts` is its age in seconds, its serial, its place in the zone and its age at the frame's first sample. With `once`, the film's, the hot sides of a piece are drawn once a frame, as the first sample had them, and with `THROW.once` the piece itself as well; without it the piece is drawn in every sample.
export function poseShell(s: Shell, bursts: number[][], by: Throw, once: Once | null = null): void {
  let n = 0
  let e = 0
  for (const b of bursts) {
    for (let i = 0; i < BURST.pieces; i++) {
      const whole = once !== null && THROW.once
      if (!whole && stand(own, b, i, b[0]!, by, by.keep, once) > 0) s.pieces.setMatrixAt(n++, own)
      const age = once ? b[5]! : b[0]!
      const k = stand(own, b, i, age, by, once ? once.keep : by.keep, once)
      if (k <= 0) continue
      const seen = once ? once.px(place) : 0
      if (once) own.premultiply(once.back)
      if (whole) s.pieces.setMatrixAt(n++, own)
      const life = flight.life
      const fade = Math.min(1, (life - age) / BURST.fade) * (once ? once.glow : 1)
      const u = age / life
      for (const [from, till] of b[HANDED.edges] === 0 ? [] : BURST.edges) {
        corner(from!, mid)
        corner(till!, way)
        const long = way.sub(mid).length()
        mid.addScaledVector(way, 0.5)
        lean.setFromUnitVectors(ALONG, way.normalize())
        const short = once && long * k * seen > once.long ? once.long / (long * k * seen) : 1
        s.edges.setMatrixAt(e, at.compose(mid, lean, size.set((long / 2) * short, BURST.edge * BALL, BURST.edge * BALL)).premultiply(own))
        s.edges.setColorAt(e++, tint.setRGB(span([BURST.edgeHot[0]!, BURST.edgeCold[0]!], u) * fade, span([BURST.edgeHot[1]!, BURST.edgeCold[1]!], u) * fade, span([BURST.edgeHot[2]!, BURST.edgeCold[2]!], u) * fade))
      }
    }
  }
  s.pieces.count = n
  s.pieces.visible = n > 0
  s.edges.count = e
  s.edges.visible = e > 0
  if (n === 0 && e === 0) return
  s.pieces.instanceMatrix.needsUpdate = true
  s.pieces.computeBoundingSphere()
  s.edges.instanceMatrix.needsUpdate = true
  s.edges.computeBoundingSphere()
  if (s.edges.instanceColor) s.edges.instanceColor.needsUpdate = true
}
