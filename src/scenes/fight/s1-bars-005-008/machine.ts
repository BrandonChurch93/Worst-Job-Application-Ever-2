import { FORM, TURRET } from '../../../boss/look1/pose'
import { at, ramp, since } from '../clock'
import type { Where } from '../contract'
import { CALM, type MachineStates } from '../kit/machine-states'
import { CANNON, cannonRest, machineDraw, stand, type MachinePose, type Stand } from '../kit/machine-stand'

export const ENTRANCE = {
  socket: { x: 960, y: 960 },
  stand: { x: 1150, y: 560, heading: Math.PI },
  him: { x: 420, y: 600 },
  form: { tear: FORM.launch, bare: FORM.clamp[0], clad: 0.2, land: FORM.land, built: 1 },
  roar: { in: 5, held: 20, out: 26, eye: 1.7, hot: 1.35 }
} as const

const mix = (a: number, b: number, k: number): number => a + (b - a) * k
const smooth = (k: number): number => k * k * (3 - 2 * k)

export function machineAt(n: number): { stand: Stand; states: MachineStates } {
  const E = ENTRANCE, F = E.form
  const form = n < at('6.1') ? mix(F.tear, F.bare, ramp(n, '5.1', '6.1'))
    : n < at('6.4') ? mix(F.bare, F.clad, ramp(n, '6.1', '6.4'))
    : n < at('7.1') ? mix(F.clad, F.land, ramp(n, '6.4', '7.1') ** 2)
    : mix(F.land, F.built, ramp(n, '7.1', '7.2'))
  const flown = Math.min(1, Math.max(0, (form - FORM.launch) / (FORM.land - FORM.launch)))
  const turret = CANNON.rest === 'back' ? cannonRest() * ramp(n, '7.1', '7.2+')
    : n < at('7.2+') ? TURRET.lock * ramp(n, '7.1', '7.2+') : mix(TURRET.lock, 1, Math.min(1, since(n, '7.2+') / 4))
  const rise = smooth(ramp(n, '7.1', '7.2+'))
  const k = since(n, '8.1')
  const R = E.roar
  const roar = k < 0 ? 0 : k < R.in ? smooth(k / R.in) : k < R.in + R.held ? 1 : 1 - smooth(Math.min(1, (k - R.in - R.held) / R.out))
  const eye = k < 0 ? 1 : mix(R.hot, R.eye, roar)
  return {
    stand: { x: mix(E.socket.x, E.stand.x, flown), y: mix(E.socket.y, E.stand.y, flown), heading: E.stand.heading, form, turret, rise, stage: 0, him: E.him, time: n / 60 },
    states: { ...CALM, eye, roar, glass: 0, chips: n < at('7.1') }
  }
}

export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => { const a = machineAt(n); stand(m, a.stand, a.states, light) }
export const spot: Where = (a) => { const s = machineAt(a.n).stand; return { x: s.x, y: s.y, z: 0 } }
