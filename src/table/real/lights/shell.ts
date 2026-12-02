import * as THREE from 'three'
import { studio } from '../../../post/studio'
import { BURST, shardLife } from '../../burst'
import { BALL } from '../../layout'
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

const patch = (): THREE.BufferGeometry => {
  const g = new THREE.PlaneGeometry(1, 1, BURST.pieceCut, BURST.pieceCut)
  const p = g.getAttribute('position') as THREE.BufferAttribute
  const c = BURST.piece
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    const s = p.getX(i) + 0.5
    const t = p.getY(i) + 0.5
    const x = (c[0]![0]! * (1 - s) + c[1]![0]! * s) * (1 - t) + (c[3]![0]! * (1 - s) + c[2]![0]! * s) * t
    const y = (c[0]![1]! * (1 - s) + c[1]![1]! * s) * (1 - t) + (c[3]![1]! * (1 - s) + c[2]![1]! * s) * t
    bent(x * BALL, y * BALL, v)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

export function buildShell(group: THREE.Object3D, z: Zone, bursts: number, glow: () => THREE.MeshBasicMaterial): Shell {
  const steel = lit(studio(new THREE.MeshStandardMaterial({ color: new THREE.Color(BURST.steel[0]!, BURST.steel[1]!, BURST.steel[2]!), metalness: BURST.steel[3]!, roughness: BURST.steel[4]!, side: THREE.DoubleSide })), z)
  const pieces = new THREE.InstancedMesh(patch(), steel, bursts * BURST.pieces)
  const edges = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0).scale(1, 0.5, 0.5), glow(), bursts * BURST.pieces * BURST.edges.length)
  edges.setColorAt(0, new THREE.Color(1, 1, 1))
  edges.renderOrder = 6
  edges.userData.order = 6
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

// What the film draws once a frame of a piece: `back` puts a thing where the frame's first sample saw it, `keep` is `Throw.keep` as that sample had it, `px` how many film px one page px at a place took in that sample, `glow` the share of their light the hot sides keep and `long` the most film px one may be long.
export interface Once { back: THREE.Matrix4; keep: (p: THREE.Vector3, r: number) => number; px: (p: THREE.Vector3) => number; glow: number; long: number; most: number; gone: number }

const reach = Math.max(...BURST.piece.flatMap((a) => BURST.piece.map((b) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!)))) * BALL
// The share of its size a piece of the size share `k` at `p` keeps in the film: all of it while its widest reach is at most `most` film px, none from `gone` on.
const far = (once: Once | null, p: THREE.Vector3, k: number): number => {
  if (!once) return 1
  const u = Math.max(0, Math.min(1, (reach * k * once.px(p) - once.most) / (once.gone - once.most)))
  return 1 - u * u * (3 - 2 * u)
}

// Sets `out` to where the piece `i` of the burst `b` stands at the age `age`, and gives its size as a share; 0 where it is not drawn.
const stand = (out: THREE.Matrix4, b: number[], i: number, age: number, by: Throw, keep: (p: THREE.Vector3, r: number) => number, once: Once | null): number => {
  const serial = b[1]!
  const life = shardLife(by.chance(serial, i + 960))
  if (age >= life) return 0
  const fade = Math.min(1, (life - age) / BURST.fade)
  const to = 6.283185307179586 * by.chance(serial, i + 720)
  const q = by.thrown(span(BURST.pieceOut, by.chance(serial, i + 760)), span(BURST.pieceUp, by.chance(serial, i + 800)), BURST.fall, 0, BURST.from, age)
  const turns = BURST.pieceSpin * age * (0.5 + by.chance(serial, i + 880))
  spin.set(turns + 6.283185307179586 * by.chance(serial, i + 900), turns * 0.6 * by.chance(serial, i + 920), to)
  turn.setFromEuler(spin)
  place.set(b[2]! + Math.cos(to) * q[0] * BALL, b[3]! + Math.sin(to) * q[0] * BALL, b[4]! + (q[1] + BURST.pieceLift) * BALL)
  const full = span(BURST.pieceSize, by.chance(serial, i + 840)) * fade * keep(place, BALL * 0.3)
  const k = full * far(once, place, full)
  if (k <= 0) return 0
  out.compose(place, turn, size.set(k, k, k))
  return k
}

// Sets the pieces of the bursts alive: each of `bursts` is its age in seconds, its serial, its place in the zone and its age at the frame's first sample. With `once`, the film's, a piece is drawn in every sample and its hot sides once a frame, as the first sample had them.
export function poseShell(s: Shell, bursts: number[][], by: Throw, once: Once | null = null): void {
  let n = 0
  let e = 0
  for (const b of bursts) {
    for (let i = 0; i < BURST.pieces; i++) {
      if (stand(own, b, i, b[0]!, by, by.keep, once) > 0) s.pieces.setMatrixAt(n++, own)
      const age = once ? b[5]! : b[0]!
      const k = stand(own, b, i, age, by, once ? once.keep : by.keep, once)
      if (k <= 0) continue
      const seen = once ? once.px(place) : 0
      if (once) own.premultiply(once.back)
      const life = shardLife(by.chance(b[1]!, i + 960))
      const fade = Math.min(1, (life - age) / BURST.fade) * (once ? once.glow : 1)
      const u = age / life
      for (const [from, till] of BURST.edges) {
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
