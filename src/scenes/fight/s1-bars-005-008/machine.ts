import { ROAR } from '../../../boss/film/act'
import { CUE } from '../../../boss/film/cues'
import { FORM, TIMES, TURRET } from '../../../boss/look1/pose'
import { at, ramp, since } from '../clock'
import type { Where } from '../contract'
import { CALM, type MachineStates } from '../kit/machine-states'
import { machineDraw, stand, type MachinePose, type Stand } from '../kit/machine-stand'

export const ENTRANCE = {
  socket: { x: 960, y: 960 },
  stand: { x: 1150, y: 560, heading: Math.PI },
  him: { x: 420, y: 600 },
  flash: { seconds: 0.12, frames: 8 },
  slam: { frames: 8, legs: FORM.legs[3] + FORM.legTime },
  form: { tear: FORM.launch, bare: FORM.clamp[0] + 0.006, clad: 0.2, land: FORM.land, built: 1 },
  hatch: { open: TURRET.rise[0] - 0.01 },
  turret: { up: ['8.1', '8.2+'], down: ['8.4', '9.1'], early: 3 },
  roar: { hit: '8.1', lead: ROAR.wind, keep: ROAR.in + ROAR.held - 4, until: '8.3+', long: ROAR.in + ROAR.held + ROAR.out, hot: 1.35, plates: 0.6 }
} as const

const mix = (a: number, b: number, k: number): number => a + (b - a) * k
const smooth = (k: number): number => k * k * (3 - 2 * k)

export function machineAt(n: number): { stand: Stand; states: MachineStates } {
  const E = ENTRANCE, F = E.form
  const torn = F.tear + E.flash.seconds / TIMES.form + 0.001
  const k5 = since(n, '5.1'), k7 = since(n, '7.1')
  const form = k5 < E.flash.frames ? mix(F.tear, torn, Math.max(0, k5) / E.flash.frames)
    : n < at('6.1') ? mix(torn, F.bare, (k5 - E.flash.frames) / (at('6.1') - at('5.1') - E.flash.frames))
    : n < at('6.4') ? mix(F.bare, F.clad, ramp(n, '6.1', '6.4'))
    : n < at('7.1') ? mix(F.clad, F.land, ramp(n, '6.4', '7.1') ** 2)
    : k7 < E.slam.frames ? mix(F.land, E.slam.legs, k7 / E.slam.frames)
    : mix(E.slam.legs, F.built, smooth(Math.min(1, (k7 - E.slam.frames) / (at('7.2') - at('7.1') - E.slam.frames))))
  const flown = Math.min(1, Math.max(0, (form - FORM.launch) / (FORM.land - FORM.launch)))
  const T = E.turret, R = E.roar
  const sunk = Math.min(1, Math.max(0, since(n, T.down[0]) / (at(T.down[1]) - at(T.down[0]) - T.early)))
  const turret = n < at('7.2+') ? E.hatch.open * smooth(ramp(n, '7.1', '7.1+')) * (1 - ramp(n, '7.2', '7.2+') ** 2)
    : n < at(T.down[0]) ? ramp(n, T.up[0], T.up[1]) : 1 - smooth(sunk)
  const rise = smooth(ramp(n, '7.1', '7.2+'))
  const k = since(n, R.hit) + R.lead
  const held = at(R.until) - at(R.hit) + R.lead - R.long
  const played = k < 0 || k >= R.long + held ? null : k < R.keep ? k : k < R.keep + held ? R.keep : k - held
  const roar = played === null ? 0 : R.plates * smooth(Math.min(1, played / R.lead, (R.long - played) / ROAR.out))
  const eye = mix(1, R.hot, smooth(Math.min(1, Math.max(0, k / R.lead))))
  return {
    stand: { x: mix(E.socket.x, E.stand.x, flown), y: mix(E.socket.y, E.stand.y, flown), heading: E.stand.heading, form, turret, rise, stage: 0, him: E.him, time: n / 60, ...(played === null ? {} : { old: CUE.STAGE2 + played }) },
    states: { ...CALM, eye, roar, glass: 0, chips: n < at('7.1') }
  }
}

export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => { const a = machineAt(n); stand(m, a.stand, a.states, light) }
export const spot: Where = (a) => { const s = machineAt(a.n).stand; return { x: s.x, y: s.y, z: 0 } }
