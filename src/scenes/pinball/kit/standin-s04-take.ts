// STAND-IN (pin_s04) of the pinball builder's reader of the take: the same names and the same shape as he stated them at 1:56 AM MT, December 4
// (frameOf, ballAt, timeAt, rateAt, trackAt, steelAt, namesOf, namesLike, takeLength). Nothing here is the take: the ball goes on straight lines and on the
// table's own rails between the choreography's target frames of sequence 4, so that the sequence's files draw before the take is there. The pinball
// builder's take.ts replaces this file whole; no cell reads anything from here but through these names.
import { FPS, at, has } from '../clock'
import * as path from './path'
import { FLIP, FLIP_REACH, TIER_Y, floorZ, railAt, railLength, railOf, table } from '../../../table/layout'

// Every frame is the take's, asked by the take's own name (the pinball builder's list 1 of December 4): this file holds no frame.
export const takeLength = at('out')
export const frameOf = (name: string): number => at(name)
// The name the take has for an event, or null while it has none (a sound can hang only on a name of the take).
export const takeName = (name: string): string | null => (has(name) ? name : null)
export type Named = path.Named
export const namesOf = (kind: string): Named[] => path.namesOf(kind)
export const namesLike = (stem: string): Named[] => path.namesLike(stem)
export const timeAt = (n: number): number => n / FPS
export const rateAt = (_n: number): number => 1

type P = [number, number, number]
const Y2 = TIER_Y[2]!
const F2 = floorZ(2)
const mix = (a: P, b: P, u: number): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
const clamp = (u: number): number => Math.min(1, Math.max(0, u))
const span = (n: number, a: string, b: string): number => clamp((n - frameOf(a)) / (frameOf(b) - frameOf(a)))
const onRail = (id: string, share: number): P => {
  const r = railOf(id), p = railAt(r, railLength(r) * clamp(share))
  return [p.x, p.y, p.z]
}

// The right Street flipper, in degrees (25 hanging, -25 up): on its way down at the border, up at click.2, a dip and a snap at click.3.
const flipper5 = (n: number): number => {
  const c1 = frameOf('click1'), c2 = frameOf('click2'), c3 = frameOf('click3')
  if (n < c2) return FLIP.up + (FLIP.rest - FLIP.up) * clamp((n - c1 - 6) / 14)
  if (n < c3) return FLIP.rest + (FLIP.up - FLIP.rest) * clamp((n - c2) / 4)
  if (n < c3 + 3) return FLIP.up + 14 * ((n - c3) / 3)
  return FLIP.up + 14 * (1 - clamp((n - c3 - 3) / 2))
}
const RIGHT = table.flippers.find((f) => f.tier === 2 && f.side === 'right')!
// Where a ball lies on the right Street flipper, `along` balls from its pivot, at the flipper's angle on that frame.
const onFlipper = (n: number, along: number): P => {
  const a = (flipper5(n) * Math.PI) / 180, off = FLIP.radius + 0.5
  return [RIGHT.pivot[0] - along * Math.cos(a) - off * Math.sin(a), RIGHT.pivot[1] + along * Math.sin(a) - off * Math.cos(a), F2]
}
const W0 = onRail('highway', 0)
const FOOT = onRail('spiral', 1)
const FLICK: P = [W0[0] + 3.43, W0[1] + 2.43, F2]
const BANK1: P = [7.11, Y2 + 6.22, F2]
const BANK2: P = [12.89, Y2 + 6.22, F2]
const SIGN: P = [4.6, Y2 + 4.35, F2]
const MEET1: P = mix(BANK2, SIGN, 0.6)
const MEET2: P = [9.9, Y2 + 6.45, F2]
const MEET3: P = [11.9, Y2 + 7.15, F2]
const DOORS: P = [5.05, Y2 + 4.25, F2]
const DRAIN: P = [10, Y2 + 10.9, F2 - 0.6]
const CROOK = 0.95

const place = (n: number): P => {
  const f = frameOf
  if (n < f('wireOn')) return mix(FLICK, W0, span(n, 's04', 'wireOn') + (n < f('s04') ? (n - f('s04')) / 7 : 0))
  if (n < f('coilIn')) { const u = span(n, 'wireOn', 'coilIn'); return onRail('highway', (u - 0.15 * u * u) / 0.85) }
  if (n < f('coilOut')) { const u = span(n, 'coilIn', 'coilOut'); return onRail('spiral', (7 * u + 0.5 * u * u) / 7.5) }
  if (n < f('bank.1')) return mix(FOOT, BANK1, span(n, 'coilOut', 'bank.1'))
  if (n < f('bank.2')) return mix(BANK1, BANK2, span(n, 'bank.1', 'bank.2'))
  if (n < f('signHit')) return mix(BANK2, SIGN, span(n, 'bank.2', 'signHit'))
  if (n < f('kickBack')) return mix(SIGN, BANK2, span(n, 'signHit', 'kickBack'))
  if (n < f('steelHit.1')) { const u = span(n, 'kickBack', 'steelHit.1'); return mix(BANK2, MEET1, u * (1.3 - 0.3 * u)) }
  if (n < f('steelHit.2')) return mix(MEET1, MEET2, span(n, 'steelHit.1', 'steelHit.2'))
  if (n < f('steelHit.3')) return mix(MEET2, MEET3, span(n, 'steelHit.2', 'steelHit.3'))
  if (n < f('heRolls')) return MEET3
  if (n < f('flipperOn')) { const u = span(n, 'heRolls', 'flipperOn'); return mix(MEET3, onFlipper(n, 1.1), u * u) }
  if (n < f('click2')) return onFlipper(n, 1.1 + 0.5 * span(n, 'flipperOn', 'click2'))
  if (n < f('click3')) return onFlipper(n, 1.6 + (CROOK - 1.6) * span(n, 'click2', 'catchHeld'))
  const gone = n - f('click3'), reach = Math.hypot(W0[0] - onFlipper(f('click3'), CROOK)[0], W0[1] - onFlipper(f('click3'), CROOK)[1]), way = 0.6 * Math.max(0, gone - 1)
  if (way < reach) return mix(onFlipper(f('click3'), CROOK), W0, way / reach)
  return onRail('highway', (way - reach) / railLength(railOf('highway')))
}
const stateOf = (n: number): string => {
  const f = frameOf
  if (n < f('wireOn')) return 'roll'
  if (n < f('coilIn')) return 'rail'
  if (n < f('coilOut')) return 'tube'
  if (n >= f('catchHeld') && n < f('click3')) return 'held'
  if (n >= f('click3') + 12) return 'rail'
  return 'roll'
}
const fireOf = (n: number): string => (n < frameOf('steelHit.3') ? 'roar' : n < frameOf('doorLit') ? 'coal' : n < frameOf('click3') ? 'roar' : n < frameOf('click3') + 6 ? 'jet' : 'roar')

export interface Ball { x: number; y: number; z: number; vx: number; vy: number; vz: number; speed: number; st: string; fire: string; rate: number }
// The ball on a frame: balls, x across, y down the page, z up; speeds in true balls a second.
export const ballAt = (n: number): Ball => {
  const p = place(n), a = place(n - 0.5), b = place(n + 0.5)
  const vx = (b[0] - a[0]) * FPS, vy = (b[1] - a[1]) * FPS, vz = (b[2] - a[2]) * FPS
  return { x: p[0], y: p[1], z: p[2], vx, vy, vz, speed: Math.hypot(vx, vy, vz), st: stateOf(n), fire: fireOf(n), rate: rateAt(n) }
}

// The three steel balls (1 to 3): out of the firehouse's doors in one file, to their blow on him, on down the dead flipper and off its tip into the drain. Null while one is not on the table.
export const steelAt = (i: number, n: number): { x: number; y: number; z: number; vx: number; vy: number; vz: number; speed: number } | null => {
  const at = (m: number): P | null => {
    const out = frameOf(`steelOut.${i}`), hit = frameOf(`steelHit.${i}`), drain = frameOf(`steelDrain.${i}`)
    if (m < out || m > drain + 8) return null
    const meet = place(hit)
    const from: P = [meet[0] - 0.95, meet[1] - 0.25, F2]
    if (m < hit) return mix(DOORS, from, (m - out) / (hit - out))
    const top = onFlipper(m, 0.9), tip = onFlipper(m, FLIP_REACH + 0.1)
    const pass: P = [meet[0] + 0.2, meet[1] + 1.15, F2]
    if (m < drain - 16) { const u = (m - hit) / (drain - 16 - hit); return u < 0.25 ? mix(from, pass, u / 0.25) : mix(pass, top, (u - 0.25) / 0.75) }
    if (m < drain - 3) return mix(top, tip, (m - drain + 16) / 13)
    return mix(tip, DRAIN, clamp((m - drain + 3) / 8))
  }
  const p = at(n)
  if (!p) return null
  const a = at(n - 0.5) ?? p, b = at(n + 0.5) ?? p
  const vx = (b[0] - a[0]) * FPS, vy = (b[1] - a[1]) * FPS, vz = (b[2] - a[2]) * FPS
  return { x: p[0], y: p[1], z: p[2], vx, vy, vz, speed: Math.hypot(vx, vy, vz) }
}

// A moving thing of the table on a frame: flipper.0 to flipper.5 in degrees (25 hanging), the firehouse's doors 0 to 1 (a stand-in track of pin_s04's).
export const trackAt = (name: string, n: number): number => {
  if (name === 'flipper.5') return flipper5(n)
  if (name.startsWith('flipper.')) return FLIP.rest
  if (name === 'fireDoors') return clamp((n - frameOf('houseDoors')) / 3)
  if (name === 'plunger' || name === 'door' || name === 'hqDoor') return 0
  throw new Error(`the take has no track called "${name}"`)
}
