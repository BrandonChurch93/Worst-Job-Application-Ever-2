import * as THREE from 'three'
import { slabAt, slabMatrix } from '../../arena/lava/slabs'
import { hash01 } from '../../core/random'
import { FILM_BREAKS, SLAM } from '../film/breaks'
import { CUE, SCENE } from '../film/cues'
import { band, lay, order, quad, soft, star } from './draw'

export const MARK = {
  rocket: { warn: 44, fall: 14, high: 1100, lean: 320, half: 6, ring: 1.6, colour: [1, 0.1, 0.04] },
  split: { x: 256, y: 384, short: 130, spread: 0.3, reach: 1100, hold: 54, half: 20, high: 100, grow: 8, mouth: 105 },
  beams: { count: 3, turn: 2.4, reach: 1150, half: 13, high: 46, from: 0.5, mouth: 105 },
  wave: { stage2: 40, far2: 950, slam: 24, farSlam: 560, fall: 34, farFall: 620, thick: 0.1 },
  core: { size: 170, high: 110, beat: 9 }
} as const

const fps = SCENE.fps

export function makeMarks(object: THREE.Group): { pose(frame: number | null, x: number, y: number, up: boolean): void } {
  const dot = soft()
  const bandMap = band()
  const puffs = star()
  const line = (c: readonly number[], opacity = 1): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ map: bandMap, color: new THREE.Color(c[0]!, c[1]!, c[2]!), transparent: true, opacity, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide })
  const glow = (c: readonly number[]): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(c[0]!, c[1]!, c[2]!), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide })
  const flatRing = (c: readonly number[], inner: number): THREE.Mesh => {
    const mesh = order(new THREE.Mesh(new THREE.RingGeometry(inner, 1, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0]!, c[1]!, c[2]!), transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })), 46.2)
    mesh.frustumCulled = false
    return mesh
  }
  const beamOf = (mat: THREE.Material, n: number): THREE.Mesh => { const mesh = order(new THREE.Mesh(quad(), mat), n); mesh.frustumCulled = false; return mesh }

  const falls = FILM_BREAKS.filter((b) => b.cue === 'ROCKETS' || b.cue === 'VOLLEY' || b.arena.startsWith('near'))
  const rings = falls.map(() => flatRing(MARK.rocket.colour, 0.86))
  const streakMat = line([1, 0.8, 0.5])
  const streaks = falls.map(() => beamOf(streakMat, 50))
  const heads = falls.map(() => order(new THREE.Mesh(puffs, glow([1, 0.95, 0.8])), 51))

  const shotMat = line([1, 1, 1])
  const shot = [0, 1, 2].map(() => beamOf(shotMat, 47))
  const burst = order(new THREE.Mesh(puffs, glow([1, 0.8, 0.3])), 49)

  const beams = Array.from({ length: MARK.beams.count }, () => beamOf(shotMat, 47))
  const ends = beams.map(() => order(new THREE.Mesh(puffs, glow([1, 0.55, 0.12])), 48))

  const wave2 = flatRing([1, 0.85, 0.6], 1 - MARK.wave.thick)
  const waveSlam = flatRing([1, 0.6, 0.2], 1 - MARK.wave.thick)
  const waveFall = flatRing([0.5, 0.46, 0.42], 1 - 2.5 * MARK.wave.thick)
  const core = order(new THREE.Mesh(puffs, glow([1, 1, 1])), 52)
  object.add(...rings, ...streaks, ...heads, ...shot, burst, ...beams, ...ends, wave2, waveSlam, waveFall, core)

  const carry = new THREE.Matrix4()
  const flat = new THREE.Matrix4()
  const onSlab = (mesh: THREE.Mesh, x: number, y: number, z: number, r: number, frame: number): void => {
    flat.makeScale(r, r, 1).setPosition(x - 960, 540 - y, z)
    mesh.matrixAutoUpdate = false
    mesh.matrix.copy(slabMatrix(slabAt(x, y), frame, carry)).multiply(flat)
    mesh.matrixWorldNeedsUpdate = true
  }
  const wave = (mesh: THREE.Mesh, since: number, long: number, far: number, x: number, y: number): void => {
    const k = since / long
    mesh.visible = k >= 0 && k < 1
    if (!mesh.visible) return
    const r = far * (1 - (1 - k) * (1 - k))
    mesh.position.set(x, y, 9)
    mesh.scale.set(r, r, 1)
    ;(mesh.material as THREE.MeshBasicMaterial).opacity = 1 - k
  }

  const pose = (frame: number | null, x: number, y: number, up: boolean): void => {
    const film = frame !== null
    const f = frame ?? 0
    falls.forEach((b, i) => {
      const left = b.frame - f
      const R = MARK.rocket
      const warned = film && left > 0 && left <= R.warn
      rings[i]!.visible = warned
      if (warned) onSlab(rings[i]!, b.x, b.y, 8, b.r * (1 + (R.ring - 1) * (left / R.warn)), f)
      const falling = film && left > 0 && left <= R.fall
      streaks[i]!.visible = falling
      heads[i]!.visible = falling
      if (!falling) return
      const k = left / R.fall
      const lean = (hash01(i, 3, 81) - 0.5) * 2 * R.lean
      const hx = b.x - 960 + lean * k, hy = 540 - b.y + 0.4 * lean * k, hz = 10 + R.high * k
      const tail = Math.min(1, k + 0.35)
      lay(streaks[i]!.geometry, b.x - 960 + lean * tail, 540 - b.y + 0.4 * lean * tail, 10 + R.high * tail, hx, hy, hz, R.half)
      heads[i]!.position.set(hx, hy, hz)
      heads[i]!.scale.setScalar(R.half * 8)
    })

    const S = MARK.split
    const firing = film && up && f >= CUE.TURN && f < CUE.POWERUP + S.hold
    const tx = S.x - 960, ty = 540 - S.y
    const d = Math.hypot(tx - x, ty - y) || 1
    const ux = (tx - x) / d, uy = (ty - y) / d
    const split = f >= CUE.POWERUP
    const fade = split ? Math.max(0, 1 - (f - CUE.POWERUP) / S.hold) : 1
    shot.forEach((mesh, i) => { mesh.visible = firing && (i === 0 || split) })
    burst.visible = firing && split
    if (firing) {
      const grown = Math.min(1, (f - CUE.TURN) / S.grow)
      const reach = (d - S.short) * grown
      const w = S.half * (0.85 + 0.3 * hash01(Math.round(f), 4, 82)) * (0.4 + 0.6 * fade)
      const sx = x + ux * reach, sy = y + uy * reach
      lay(shot[0]!.geometry, x + ux * S.mouth, y + uy * S.mouth, S.high, sx, sy, 40, w)
      if (split) {
        ;[1, -1].forEach((side, i) => {
          const c = Math.cos(side * S.spread), s = Math.sin(side * S.spread)
          const vx = ux * c - uy * s, vy = ux * s + uy * c
          lay(shot[i + 1]!.geometry, sx, sy, 40, sx + vx * S.reach, sy + vy * S.reach, 40, w * 0.7)
        })
        burst.position.set(sx, sy, 44)
        burst.scale.setScalar(w * 12)
      }
    }

    const B = MARK.beams
    const sweeping = film && up && f >= CUE.BEAMS3 && f < CUE.VOLLEY
    beams.forEach((mesh, i) => {
      mesh.visible = sweeping
      ends[i]!.visible = sweeping
      if (!sweeping) return
      const a = B.from + (i * 2 * Math.PI) / B.count + (B.turn * (f - CUE.BEAMS3)) / fps
      const dx = Math.cos(a), dy = -Math.sin(a)
      const w = B.half * (0.85 + 0.3 * hash01(Math.round(f), i, 83))
      lay(mesh.geometry, x + dx * B.mouth, y + dy * B.mouth, B.high, x + dx * B.reach, y + dy * B.reach, B.high, w)
      ends[i]!.position.set(x + dx * B.mouth, y + dy * B.mouth, B.high)
      ends[i]!.scale.setScalar(w * 6)
    })

    wave(wave2, film ? f - CUE.STAGE2 : -1, MARK.wave.stage2, MARK.wave.far2, x, y)
    wave(waveSlam, film ? f - CUE.SLAM - SLAM.rear : -1, MARK.wave.slam, MARK.wave.farSlam, x, y)
    wave(waveFall, film ? f - CUE.FALL : -1, MARK.wave.fall, MARK.wave.farFall, x, y)
    core.visible = film && up && f >= CUE.STAGE2 && f < CUE.FALL
    if (core.visible) {
      core.position.set(x, y, MARK.core.high)
      core.scale.setScalar(MARK.core.size * (0.85 + 0.15 * Math.sin((f / fps) * MARK.core.beat)))
    }
  }
  return { pose }
}
