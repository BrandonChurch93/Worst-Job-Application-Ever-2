import * as THREE from 'three'
import { slabAt, slabMatrix } from '../../arena/lava/slabs'
import { hash01 } from '../../core/random'
import { FILM_BREAKS, SLAM, SPLIT, SPLIT_AT, splitShot } from '../film/breaks'
import { CUE, SCENE } from '../film/cues'
import { band, lay, order, quad, soft, star } from './draw'

export const MARK = {
  rocket: { warn: 44, fall: 14, high: 1100, lean: 320, half: 6, ring: 1.6, colour: [1, 0.1, 0.04] },
  split: { reach: 1100, hold: 18, half: 20, high: 165, mouth: 105 },
  beams: { span: 0.56, lead: 10, tell: 8, thin: 2, over: 0.04, pass: 2, fade: 4, reach: 1150, half: 13, sheath: 2.8, high: [112, 46], mouth: 40, end: 2.6, hit: [260, 70], hitFor: 5, sides: [1, -1, -1, 1] },
  wave: { stage2: 40, far2: 950, slam: 24, farSlam: 560, thick: 0.1 }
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

  const cuts = FILM_BREAKS.filter((b) => b.cue === 'BEAMS3')
  const sheathMat = line([1, 0.42, 0.06], 0.6)
  const sheaths = cuts.map(() => beamOf(sheathMat, 46.9))
  const beams = cuts.map(() => beamOf(shotMat, 47))
  const ends = cuts.map(() => order(new THREE.Mesh(puffs, glow([1, 0.55, 0.12])), 48))
  const hits = cuts.map(() => order(new THREE.Mesh(puffs, glow([1, 0.9, 0.6])), 48.1))

  const wave2 = flatRing([1, 0.85, 0.6], 1 - MARK.wave.thick)
  const waveSlam = flatRing([1, 0.6, 0.2], 1 - MARK.wave.thick)
  object.add(...rings, ...streaks, ...heads, ...shot, burst, ...sheaths, ...beams, ...ends, ...hits, wave2, waveSlam)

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
    const firing = film && up && f >= SPLIT_AT - SPLIT.grow && f < SPLIT_AT + S.hold
    const sp = splitShot()
    const sx = sp.at.x - 960, sy = 540 - sp.at.y
    const d = Math.hypot(sx - x, sy - y) || 1
    const ux = (sx - x) / d, uy = (sy - y) / d
    const split = f >= SPLIT_AT
    const fade = split ? Math.max(0, 1 - (f - SPLIT_AT) / S.hold) : 1
    shot.forEach((mesh, i) => { mesh.visible = firing && (i === 0 || split) })
    burst.visible = firing && split
    if (firing) {
      const grown = Math.min(1, (f - SPLIT_AT + SPLIT.grow + 1) / SPLIT.grow)
      const w = S.half * (0.85 + 0.3 * hash01(Math.round(f), 4, 82)) * (0.4 + 0.6 * fade)
      lay(shot[0]!.geometry, x + ux * S.mouth, y + uy * S.mouth, S.high, x + ux * d * grown, y + uy * d * grown, 40, w)
      if (split) {
        lay(shot[1]!.geometry, sx, sy, 40, sx + sp.up.x * sp.reach, sy - sp.up.y * sp.reach, 40, w * 0.7)
        lay(shot[2]!.geometry, sx, sy, 40, sx + sp.down.x * S.reach, sy - sp.down.y * S.reach, 40, w * 0.7)
        burst.position.set(sx, sy, 44)
        burst.scale.setScalar(w * 12)
      }
    }

    const B = MARK.beams
    cuts.forEach((cut, i) => {
      const since = f - cut.frame
      const lit = film && up && since >= -B.lead - B.tell && since < B.pass + B.fade
      const struck = film && up && since >= 0 && since < B.hitFor
      beams[i]!.visible = lit
      sheaths[i]!.visible = lit && since >= -B.lead
      ends[i]!.visible = lit
      hits[i]!.visible = struck
      const tx = cut.x - 960, ty = 540 - cut.y
      if (struck) {
        hits[i]!.position.set(tx, ty, B.high[1])
        hits[i]!.scale.setScalar(B.hit[0] + (B.hit[1] - B.hit[0]) * (since / B.hitFor))
      }
      if (!lit) return
      const side = B.sides[i % B.sides.length]!
      const u = Math.min(1, Math.max(0, (since + B.lead) / B.lead))
      const past = Math.min(1, Math.max(0, since / B.pass))
      const a = Math.atan2(ty - y, tx - x) + side * (B.span * (1 - u) - B.over * past)
      const dx = Math.cos(a), dy = Math.sin(a)
      const full = since < -B.lead ? B.thin / B.half : Math.max(0, 1 - Math.max(0, since - B.pass) / B.fade)
      const w = B.half * full * (0.85 + 0.3 * hash01(Math.round(f), i, 83))
      lay(beams[i]!.geometry, x + dx * B.mouth, y + dy * B.mouth, B.high[0], x + dx * B.reach, y + dy * B.reach, B.high[1], w)
      lay(sheaths[i]!.geometry, x + dx * B.mouth, y + dy * B.mouth, B.high[0], x + dx * B.reach, y + dy * B.reach, B.high[1], w * B.sheath)
      ends[i]!.position.set(x + dx * B.mouth, y + dy * B.mouth, B.high[0])
      ends[i]!.scale.setScalar(w * B.end * 2)
    })

    wave(wave2, film ? f - CUE.STAGE2 : -1, MARK.wave.stage2, MARK.wave.far2, x, y)
    wave(waveSlam, film ? f - CUE.SLAM - SLAM.rear : -1, MARK.wave.slam, MARK.wave.farSlam, x, y)
  }
  return { pose }
}
