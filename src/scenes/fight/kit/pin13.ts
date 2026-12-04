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
import type { Shape } from '../../../stage/types'
import { shapeOf, type BeamsState, type Ray, type Sheath } from './beams'

export interface Place { x: number; y: number; z: number }
export interface Clock { at: (place: string) => number; fps: number }
/**
 * Where things are on this frame, as the owners' cells say it (the thin cell hands them over); what is left out is stood in for (PICKED,
 * below). `muzzle`: the mouth of the cannon. `he`: his middle.
 */
export interface Who { muzzle?: Place | null; he?: Place | null }

export const PIN = { on: false }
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
// THE STAND-INS: the muzzle as the machine's owner measured it for 13.1 (STATED to me; the cell hands in the true one), level with the
// beam; he at the mark until he is taken, then straight to the hold by the pillar, and on along the line when the pillar gives (PICKED
// from acting's keys of bar 13 and the plan's rows).
const STAND = { muzzle: { x: 800, y: 428, z: 116 }, mark: { x: 715, y: 399 }, hold: { x: 628, y: 384 }, on: 19 } as const

const mix = (a: number, b: number, k: number): number => a + (b - a) * k
const clamp = (x: number, least: number, most: number): number => Math.min(most, Math.max(least, x))

/**
 * The cannon's beam for a frame of the scene, or null where there is none.
 * `n`: the acted frame. `clock`: the clock's own `at` and frames a second. `who`: the places of the frame (Who).
 */
export function beamsOfPin(n: number, clock: Clock, who: Who = {}, on: boolean = PIN.on): Shape | null {
  if (!on) return null
  const f = clock.at
  const fires = f('13.1'), takes = f('13.1e'), stops = f('13.1+'), gives = f('14.4')
  if (n < fires || n >= gives + BAND.out) return null
  const muzzle: Place = who.muzzle ?? STAND.muzzle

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

  const state: BeamsState = { his: null, its, ball: null, dome: null, white: null, spark: null, sheathIts, tintIts: CANNON, lamps: 0 }
  return { ...shapeOf(state), id: PIN_ID }
}
