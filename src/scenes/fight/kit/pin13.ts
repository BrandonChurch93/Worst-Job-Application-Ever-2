// FIGHT SCENE, THE PIN: the cannon's beam of bars 13 and 14 of the plan of 53 bars, as ONE function of the finish helper's for the thin
// cell that wiring writes in the new sequence's folder. The cell calls beamsOfPin and nothing else.
// SCRATCH, UNREAD: behind its switch, off. Tested, not drawn. The body is the kit's band (a white core in its own light); only its
// colour, places, sizes and times are set here.
// A plain function of the frame: nothing is kept from frame to frame. No frame is typed: every place in the music is asked of the clock the
// cell stands under, by its name ('13.1e').
// WHAT IT DRAWS: the cannon fires on 13.1 and the band buds at the mouth, swelling; its head leaves late, fast and level; on 13.1e it is on
// him where he stands; it follows him to pillar 1, where he is stopped on 13.1+; it holds him there, flaring on the kicks of 13.2+, 13.4
// and 14.1, swells from 14.2+, and goes out from 14.4. The flash and sparks of the contacts are the blows' own light (BLOWS in the kit).
// WHAT IT DOES NOT DRAW: the muzzle's flash and the recoil (the machine's), the pillar's cracks and dust (the room's), any light on him:
// the band's lamp is out for the whole of it, so nothing near it is lit.
import * as THREE from 'three'
import type { PartMaker } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { shapeOf, type BeamsState, type Ray, type Sheath } from './beams'

export interface Place { x: number; y: number; z: number }
export interface Clock { at: (place: string) => number; fps: number }
/**
 * Where things are on this frame, as the owners' cells say it (the thin cell hands them over); what is left out is stood in for (PICKED,
 * below). `muzzle`: the mouth of the cannon. `he`: his middle.
 */
export interface Who { muzzle?: Place | null; he?: Place | null }

export const PIN = { on: false, bars: false }
// The name of the shape: its own, so it never takes the place of a beams cell's shape or of a blow's light on the same frame.
export const PIN_ID = 'fight-pin'
// The cannon's orange, as the machine's own look has it for its big gun.
export const CANNON: readonly [number, number, number] = [1, 0.42, 0.1]
// THE BAND: a white core `core` px in half width in a light `light` cores wide, `k` strong; its ripples run `run` radians a frame. On a
// kick it is `wide` wider and stronger for `up` frames and falls back over `down`. From 14.2+ it is `swell` times as thick, within `jolt`
// frames. From 14.4 it thins to nothing over `out` frames. `past`: the head ends this far past his middle along the beam's way, so the
// band runs behind him on to what he is held against. All PICKED; to be set on a strip in motion.
// THE SHORT WAY (the mouth is near him): on the shot the band is a bud `bud` px long at the mouth, `small` of its thickness, swelling to
// `big`; its head leaves late and is on him on 13.1e, never slower than `least` px a frame. Nothing in the beam moves slower than he does.
export const BAND = { core: 18, light: 2.4, k: 0.5, run: 0.5, kicks: ['13.1', '13.2+', '13.4', '14.1'], up: 2, down: 16, wide: 0.35, swell: 1.5, jolt: 3, out: 6, past: 24, bud: 20, small: 0.7, big: 1.5, least: 35 } as const
// THE STAND-INS: the mouth of the cannon by frames after the shot, its recoil in it, straight between the rows (MEASURED by the machine's
// owner on the built figure and STATED to me; the cell hands in the true one on every frame; the beam's start and its level are the
// mouth's of that frame, no fixed level); he at the mark until he is taken, then straight to the hold by the pillar, and on along the line when the pillar gives (PICKED
// from acting's keys of bar 13 and the plan's rows).
// THE OTHER WAY OF THE SAME BEAM (`PIN.bars`, off): the cannon's blast as the film already shows it, three flat bars lying level, one over
// the other, in the film's own colours, order and strengths (orange outside, pale, white core), each with the film's own soft edge; only
// NARROWER: `across` px is the measure the film's blast has as 130, and each bar is its own share of it (`bars`: share, colour, strength).
// Nothing else differs from the band above: the same head, bud, kicks, swell and going out. No lamp.
export const PIN_BARS = 'fight-pin-bars'
export const FLAT = { across: 39, bars: [[2.3, [1, 0.42, 0.1], 1.5], [1.25, [1, 0.8, 0.5], 3.2], [0.8, [1, 1, 1], 7]], order: 52 } as const
// A TRIAL WITHIN THE TRIAL (off): the film's bars ADD their light to what lies behind, so over a pale floor the orange bar can only pale
// it further. With `on` the orange bar alone is LAID OVER the floor instead (its own colour, the same soft edge); the two inner bars still add.
export const LAID = { on: false }
const MOUTH: readonly (readonly [number, number, number, number])[] = [[0, 806, 430, 107], [1, 803, 429, 113], [4, 795, 426, 116], [6, 791, 425, 118], [12, 780, 421, 122], [16, 775, 419, 124], [21, 771, 418, 128], [26, 769, 417, 128]]
function mouth(t: number): Place {
  let a = MOUTH[0]!
  for (const b of MOUTH) {
    if (t < b[0]) { const k = b[0] > a[0] ? Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))) : 1; return { x: a[1] + (b[1] - a[1]) * k, y: a[2] + (b[2] - a[2]) * k, z: a[3] + (b[3] - a[3]) * k } }
    a = b
  }
  return { x: a[1], y: a[2], z: a[3] }
}
const STAND = { mark: { x: 715, y: 399 }, hold: { x: 628, y: 384 }, on: 19 } as const

const mix = (a: number, b: number, k: number): number => a + (b - a) * k
const clamp = (x: number, least: number, most: number): number => Math.min(most, Math.max(least, x))

/**
 * The cannon's beam for a frame of the scene, or null where there is none.
 * `n`: the acted frame. `clock`: the clock's own `at` and frames a second. `who`: the places of the frame (Who).
 */
export function beamsOfPin(n: number, clock: Clock, who: Who = {}, on: boolean = PIN.on, bars: boolean = PIN.bars): Shape | null {
  if (!on) return null
  const f = clock.at
  const fires = f('13.1'), takes = f('13.1e'), stops = f('13.1+'), gives = f('14.4')
  if (n < fires || n >= gives + BAND.out) return null
  const muzzle: Place = who.muzzle ?? mouth(n - fires)

  // WHERE HE IS (his middle, on the floor plan).
  let he: { x: number; y: number }
  if (who.he) he = who.he
  else if (n <= takes) he = STAND.mark
  else if (n <= gives) { const k = stops > takes ? clamp((n - takes) / (stops - takes), 0, 1) : 1; he = { x: mix(STAND.mark.x, STAND.hold.x, k), y: mix(STAND.mark.y, STAND.hold.y, k) } }
  else { const far = Math.hypot(STAND.hold.x - muzzle.x, STAND.hold.y - muzzle.y) || 1; he = { x: STAND.hold.x + ((STAND.hold.x - muzzle.x) / far) * STAND.on * (n - gives), y: STAND.hold.y + ((STAND.hold.y - muzzle.y) / far) * STAND.on * (n - gives) } }

  // THE HEAD. Level with the mouth. It ends a little past his middle along its own way. Before it leaves it is the bud at the mouth; it
  // leaves as late as its least speed lets it and is on him on the frame he is taken.
  const far = Math.hypot(he.x - muzzle.x, he.y - muzzle.y) || 1
  const ux = (he.x - muzzle.x) / far, uy = (he.y - muzzle.y) / far
  const full = far + BAND.past, bud = Math.min(BAND.bud, full)
  const flight = clamp(Math.floor((full - bud) / BAND.least), 1, Math.max(1, takes - fires))
  const leaves = takes - flight
  const gone = clamp((n - leaves) / flight, 0, 1)
  const long = mix(bud, full, gone)
  if (long < 1) return null
  const budded = n <= leaves ? mix(BAND.small, BAND.big, leaves > fires ? clamp((n - fires) / (leaves - fires), 0, 1) : 1) : mix(BAND.big, 1, gone)
  const its: Ray = { x: muzzle.x, y: muzzle.y, z: muzzle.z, toX: muzzle.x + ux * long, toY: muzzle.y + uy * long, toZ: muzzle.z, power: 1, open: 1 / 3 }

  // THE BAND: the kicks, the swell, the going out.
  let fire = 0
  for (const kick of BAND.kicks) {
    const t = n - f(kick)
    if (t >= 0) fire = Math.max(fire, t < BAND.up ? 0.5 + 0.5 * (t / BAND.up) : Math.max(0, 1 - (t - BAND.up) / BAND.down) ** 2)
  }
  const swell = mix(1, BAND.swell, clamp((n - f('14.2+')) / BAND.jolt, 0, 1))
  const left = n < gives ? 1 : clamp(1 - (n - gives) / BAND.out, 0, 1)
  const core = BAND.core * (1 + BAND.wide * fire) * swell * left * budded
  const sheathIts: Sheath = { core, half: core * BAND.light, k: BAND.k * (1 + BAND.wide * fire) * left, phase: -n * BAND.run }

  // As flat bars: the line, the height, the breadth and the strength, each as the band has them on this frame.
  if (bars) return { id: PIN_ID, part: PIN_BARS, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v: [its.x, its.y, its.toX, its.toY, its.z, FLAT.across * (core / BAND.core), sheathIts.k / BAND.k] }
  const state: BeamsState = { his: null, its, ball: null, dome: null, white: null, spark: null, sheathIts, tintIts: CANNON, lamps: 0 }
  return { ...shapeOf(state), id: PIN_ID }
}

// THE MAKER OF THE FLAT BARS: three planes lying level, drawn as the film draws its blast (the same soft edge across, light added to what
// lies behind, hidden by what stands nearer the lens).
const EDGE = 32
function edge(): THREE.DataTexture {
  const data = new Uint8Array(EDGE * EDGE * 4)
  for (let j = 0; j < EDGE; j++) for (let i = 0; i < EDGE; i++) {
    const v = ((j + 0.5) / EDGE) * 2 - 1, k = (j * EDGE + i) * 4
    data[k] = 255
    data[k + 1] = 255
    data[k + 2] = 255
    data[k + 3] = Math.round(Math.pow(Math.max(0, 1 - v * v), 1.5) * 255)
  }
  const t = new THREE.DataTexture(data, EDGE, EDGE, THREE.RGBAFormat)
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}
interface Flat { map: THREE.DataTexture; geo: THREE.PlaneGeometry; bars: THREE.Mesh[] }
export const parts: Record<string, PartMaker> = {
  [PIN_BARS]: {
    key: (s: Shape): string | null => (s.kind === 'anchor' ? PIN_BARS : ''),
    make(): THREE.Object3D {
      const object = new THREE.Group()
      const map = edge(), geo = new THREE.PlaneGeometry(1, 1)
      const bars = FLAT.bars.map((_, i) => {
        const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, depthTest: true, blending: LAID.on && i === 0 ? THREE.NormalBlending : THREE.AdditiveBlending, toneMapped: true }))
        m.frustumCulled = false
        m.castShadow = false
        m.receiveShadow = false
        m.renderOrder = FLAT.order
        m.userData.order = true
        object.add(m)
        return m
      })
      object.userData.flat = { map, geo, bars } satisfies Flat
      return object
    },
    pose(o: THREE.Object3D, s: Shape): void {
      const made = o.userData.flat as Flat, v = s.v ?? []
      if (v.length < 7) { o.visible = false; return }
      const x0 = v[0]! - 960, y0 = 540 - v[1]!, x1 = v[2]! - 960, y1 = 540 - v[3]!
      const long = Math.hypot(x1 - x0, y1 - y0)
      o.visible = long > 0 && v[5]! > 0 && v[6]! > 0.003
      if (!o.visible) return
      made.bars.forEach((m, i) => {
        const [share, colour, strength] = FLAT.bars[i]!
        m.position.set((x0 + x1) / 2, (y0 + y1) / 2, v[4]! + i * 0.5)
        m.rotation.set(0, 0, Math.atan2(y1 - y0, x1 - x0))
        m.scale.set(long, v[5]! * share, 1)
        const mat = m.material as THREE.MeshBasicMaterial, k = mat.blending === THREE.NormalBlending ? 1 : strength * v[6]!
        mat.color.setRGB(colour[0] * k, colour[1] * k, colour[2] * k)
        if (mat.blending === THREE.NormalBlending) mat.opacity = Math.min(1, v[6]!)
      })
    },
    drop(o: THREE.Object3D): void {
      const made = o.userData.flat as Flat | undefined
      if (!made) return
      made.map.dispose()
      made.geo.dispose()
      for (const m of made.bars) (m.material as THREE.Material).dispose()
    }
  }
}
