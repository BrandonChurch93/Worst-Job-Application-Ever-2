import * as THREE from 'three'
import { roomLightNow } from '../../arena/roomlight'
import type { CursorPose } from '../body'
import { OUTLINE, UNIT } from '../contract'
import { CENTRE } from './pain'

// The gold the arrow carries after the power-up: a rim round its outline and a streak behind it when it dashes. Made only when a pose asks for it.
export const GOLD = { wide: 5, soft: 13, halo: [0.34, 0.7] as const, under: 1.5, streak: 30, colour: [1.0, 0.66, 0.08] as const, hot: [1.0, 0.9, 0.55] as const } as const

function grown(by: number): THREE.ShapeGeometry {
  const n = OUTLINE.length
  const pts = OUTLINE.map(([x, y]): [number, number] => [x * UNIT, -y * UNIT])
  let area = 0
  for (let i = 0; i < n; i++) area += pts[i]![0] * pts[(i + 1) % n]![1] - pts[(i + 1) % n]![0] * pts[i]![1]
  const side = area > 0 ? 1 : -1
  const out = pts.map((p, i) => {
    const a = pts[(i + n - 1) % n]!
    const b = pts[(i + 1) % n]!
    const e0 = [p[0] - a[0], p[1] - a[1]]
    const e1 = [b[0] - p[0], b[1] - p[1]]
    const l0 = Math.hypot(e0[0]!, e0[1]!) || 1
    const l1 = Math.hypot(e1[0]!, e1[1]!) || 1
    const n0 = [(e0[1]! / l0) * side, (-e0[0]! / l0) * side]
    const n1 = [(e1[1]! / l1) * side, (-e1[0]! / l1) * side]
    const mx = n0[0]! + n1[0]!
    const my = n0[1]! + n1[1]!
    const ml = Math.hypot(mx, my) || 1
    const k = Math.min(2.2, 1 / Math.max(0.3, (mx / ml) * n0[0]! + (my / ml) * n0[1]!))
    return new THREE.Vector2(p[0] + (mx / ml) * by * k, p[1] + (my / ml) * by * k)
  })
  return new THREE.ShapeGeometry(new THREE.Shape(out))
}

const stuff = (colour: readonly [number, number, number]): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ color: new THREE.Color(colour[0], colour[1], colour[2]), transparent: true, depthWrite: false, toneMapped: false, fog: false })

export interface Gold { root: THREE.Group; apply(c: CursorPose, turn: number): void; dispose(): void }

export function makeGold(): Gold {
  const root = new THREE.Group()
  const turned = new THREE.Group()
  const soft = new THREE.Mesh(grown(GOLD.soft), stuff(GOLD.colour))
  const rim = new THREE.Mesh(grown(GOLD.wide), stuff(GOLD.colour))
  soft.position.z = -GOLD.under - 0.2
  rim.position.z = -GOLD.under
  turned.add(soft, rim)
  const tail = new THREE.BufferGeometry()
  const cuts = 8
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= cuts; i++) {
    const u = i / cuts
    const w = 0.5 * (1 - u) ** 0.7
    pos.push(u, w, 0, u, -w, 0)
    const a = (1 - u) ** 1.6
    col.push(a, a, a, 1, a, a, a, 1)
    if (i < cuts) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  }
  tail.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  tail.setAttribute('color', new THREE.Float32BufferAttribute(col, 4))
  tail.setIndex(idx)
  const streakStuff = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide,
    uniforms: { uK: { value: 0 }, uA: { value: new THREE.Color(GOLD.colour[0], GOLD.colour[1], GOLD.colour[2]) }, uB: { value: new THREE.Color(GOLD.hot[0], GOLD.hot[1], GOLD.hot[2]) } },
    vertexShader: /* glsl */ `
      attribute vec4 color; varying float vA; varying float vS;
      void main() { vA = color.r; vS = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform vec3 uA; uniform vec3 uB; varying float vA; varying float vS;
      void main() { gl_FragColor = vec4(mix(uA, uB, vA * (1.0 - smoothstep(0.0, 0.3, abs(vS)))), uK * vA); }`
  })
  const streak = new THREE.Mesh(tail, streakStuff)
  streak.frustumCulled = false
  streak.position.z = -GOLD.under - 0.4
  root.add(streak, turned)
  root.visible = false
  return {
    root,
    apply(c, turn) {
      const n = c.pain
      const k = n ? n.gold : 0
      root.visible = k > 0.004
      if (!n || !root.visible) return
      turned.rotation.set(0, 0, turn)
      ;(rim.material as THREE.MeshBasicMaterial).opacity = 0.95 * k
      ;(soft.material as THREE.MeshBasicMaterial).opacity = (GOLD.halo[0] + (GOLD.halo[1] - GOLD.halo[0]) * roomLightNow()) * k
      const s = n.streak
      streak.visible = s !== null
      if (!s) return
      const long = Math.hypot(s[0], s[1])
      const a = c.lean + c.spin
      streak.position.x = CENTRE[0] * Math.cos(a) - CENTRE[1] * Math.sin(a)
      streak.position.y = -(CENTRE[0] * Math.sin(a) + CENTRE[1] * Math.cos(a))
      streak.rotation.set(0, 0, Math.atan2(-s[1], s[0]))
      streak.scale.set(long, GOLD.streak, 1)
      streakStuff.uniforms.uK!.value = Math.min(1, long / 60) * k
    },
    dispose() {
      soft.geometry.dispose()
      rim.geometry.dispose()
      ;(soft.material as THREE.Material).dispose()
      ;(rim.material as THREE.Material).dispose()
      tail.dispose()
      streakStuff.dispose()
    }
  }
}
