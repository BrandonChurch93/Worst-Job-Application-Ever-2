import * as THREE from 'three'
import { slabAt, slabMatrix } from '../../arena/lava/slabs'
import { CUE, SCENE } from '../../boss/film/cues'
import { config } from '../../config'
import { actOf, at, caught, lostPlaces } from './pain'

// What the lost round leaves on the floor: the soot of the skid after the first throw and of the crawl, drawn up to where the arrow has come. It lies on the slab and goes at the power-up.
export const TRAIL = { wide: 26, dark: 0.85, top: 2.2, least: 0.6, z: 0.8, soft: 0.25, fade: 1.2, colour: [0.05, 0.042, 0.036] as const } as const

export function trailRuns(): { x: number; y: number; t: number }[][] {
  const hover = config.scale.heights.cursorHover
  const runs: { x: number; y: number; t: number }[][] = []
  let run: { x: number; y: number; t: number }[] | null = null
  for (let f = CUE.HIT1 - 12; f <= CUE.HOLD + 14; f++) {
    const t = (f - SCENE.first) / SCENE.fps
    const o = actOf({ t })
    if (t < caught() + 0.05 || o.own < 1 || o.z > hover) { run = null; continue }
    const last = run ? run[run.length - 1]! : null
    if (last && Math.hypot(o.cx - last.x, o.cy - last.y) < TRAIL.least) continue
    if (!run) { run = []; runs.push(run) }
    run.push({ x: o.cx, y: o.cy, t })
  }
  return runs.filter((r) => r.length > 1)
}

export interface Trail { root: THREE.Group; apply(t: number, frame: number | null): void; dispose(): void }

export function makeTrail(): Trail {
  const root = new THREE.Group()
  root.matrixAutoUpdate = false
  const pos: number[] = []
  const mark: number[] = []
  const idx: number[] = []
  for (const run of trailRuns()) {
    let far = 0
    const base = pos.length / 3
    run.forEach((p, i) => {
      const a = run[Math.max(0, i - 1)]!
      const b = run[Math.min(run.length - 1, i + 1)]!
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1
      const nx = -(b.y - a.y) / d
      const ny = (b.x - a.x) / d
      if (i > 0) far += Math.hypot(p.x - run[i - 1]!.x, p.y - run[i - 1]!.y)
      const fast = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1e-6, (b.t - a.t) * SCENE.fps)
      const ends = Math.min(1, i / 2, (run.length - 1 - i) / 2 + 0.35) * (0.3 + 0.7 * Math.min(1, fast / TRAIL.top))
      for (const side of [-1, 1]) {
        pos.push(p.x - 960 + nx * side * TRAIL.wide * 0.5, 540 - p.y - ny * side * TRAIL.wide * 0.5, TRAIL.z)
        mark.push(side, far, p.t, ends)
      }
      if (i > 0) { const k = base + i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k) }
    })
  }
  const shape = new THREE.BufferGeometry()
  shape.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  shape.setAttribute('mark', new THREE.Float32BufferAttribute(mark, 4))
  shape.setIndex(idx)
  const stuff = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide,
    uniforms: { uNow: { value: 0 }, uK: { value: 0 }, uC: { value: new THREE.Color(TRAIL.colour[0], TRAIL.colour[1], TRAIL.colour[2]) } },
    vertexShader: /* glsl */ `
      attribute vec4 mark; varying vec4 vM;
      void main() { vM = mark; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uNow; uniform float uK; uniform vec3 uC; varying vec4 vM;
      float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }
      void main() {
        float s = vM.x * 4.0 + 4.0;
        float lane = mix(hash(floor(s)), hash(floor(s) + 1.0), smoothstep(0.0, 1.0, fract(s)));
        float grit = 0.55 + 0.45 * sin(vM.y * (0.5 + lane) + lane * 40.0);
        float edge = 1.0 - smoothstep(${(1 - TRAIL.soft).toFixed(2)}, 1.0, abs(vM.x));
        float drawn = 1.0 - smoothstep(-0.05, 0.02, vM.z - uNow);
        gl_FragColor = vec4(uC, uK * edge * drawn * vM.w * (0.35 + 0.65 * lane) * grit);
      }`
  })
  const mesh = new THREE.Mesh(shape, stuff)
  mesh.frustumCulled = false
  root.add(mesh)
  root.visible = false
  const stop = lostPlaces().stop
  const slab = slabAt(stop[0], stop[1])
  return {
    root,
    apply(t, frame) {
      const k = t < caught() ? 0 : 1 - Math.min(1, Math.max(0, (t - at('POWERUP')) / TRAIL.fade))
      root.visible = k > 0.004
      if (!root.visible) return
      slabMatrix(slab, frame, root.matrix)
      root.matrixWorldNeedsUpdate = true
      stuff.uniforms.uNow!.value = t
      stuff.uniforms.uK!.value = TRAIL.dark * k
    },
    dispose() {
      shape.dispose()
      stuff.dispose()
    }
  }
}
