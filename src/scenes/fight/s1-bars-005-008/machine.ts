import { ROAR } from '../../../boss/film/act'
import { FORM, TIMES, TURRET } from '../../../boss/look1/pose'
import { at, ramp, since } from '../clock'
import type { Where } from '../contract'
import { CALM, LEAN, bareAt, type MachineStates } from '../kit/machine-states'
import { machineDraw, stand, type MachinePose, type Stand } from '../kit/machine-stand'
import { bared, unrailed } from '../kit/machine-acts'

export const ENTRANCE = {
  socket: { x: 960, y: 960 },
  stand: { x: 1150, y: 560, heading: Math.PI },
  him: { x: 420, y: 600 },
  flash: { seconds: 0.12, frames: 8, from: 0.3 },
  slam: { frames: 8, legs: FORM.legs[3] + FORM.legTime },
  form: { tear: FORM.launch, bare: FORM.clamp[0] + 0.006, clad: 0.2, land: FORM.land, built: 1 },
  hatch: { open: TURRET.rise[0] - 0.01 },
  turret: { up: ['8.1', '8.2+'], down: ['8.4', '9.1'], early: 3 },
  lean: { by: 0.55, in: ['5.3', '6.2'], out: ['6.3', '7.1'], rock: 0.1, still: 6 },
  roar: { hit: '8.1', lead: 3, in: 3, until: '8.3+', out: ROAR.out, eye: 1.7, hot: 1.35 }
} as const

const mix = (a: number, b: number, k: number): number => a + (b - a) * k
const smooth = (k: number): number => k * k * (3 - 2 * k)

export function machineAt(n: number): { stand: Stand; states: MachineStates } {
  const E = ENTRANCE, F = E.form
  const torn = F.tear + E.flash.seconds / TIMES.form + 0.001
  const k5 = since(n, '5.1'), k7 = since(n, '7.1')
  const form = k5 < E.flash.frames ? mix(mix(F.tear, torn, E.flash.from), torn, Math.max(0, k5) / E.flash.frames)
    : n < at('6.1') ? mix(torn, F.bare, (k5 - E.flash.frames) / (at('6.1') - at('5.1') - E.flash.frames))
    : n < at('6.4') ? mix(F.bare, F.clad, ramp(n, '6.1', '6.4'))
    : n < at('7.1') ? mix(F.clad, F.land, ramp(n, '6.4', '7.1') ** 2)
    : k7 < E.slam.frames ? mix(F.land, E.slam.legs, k7 / E.slam.frames)
    : mix(E.slam.legs, F.built, smooth(Math.min(1, (k7 - E.slam.frames) / (at('7.2') - at('7.1') - E.slam.frames))))
  const flown = Math.min(1, Math.max(0, (form - torn) / (FORM.land - torn)))
  const T = E.turret, R = E.roar
  const sunk = Math.min(1, Math.max(0, since(n, T.down[0]) / (at(T.down[1]) - at(T.down[0]) - T.early)))
  const turret = n < at('7.2+') ? E.hatch.open * smooth(ramp(n, '7.1', '7.1+')) * (1 - ramp(n, '7.2', '7.2+') ** 2)
    : n < at(T.down[0]) ? ramp(n, T.up[0], T.up[1]) : 1 - smooth(sunk)
  const rise = smooth(ramp(n, '7.1', '7.2+'))
  const k = since(n, R.hit) + R.lead
  const roar = k < 0 ? 0 : smooth(Math.min(1, k / R.in)) * (1 - smooth(Math.min(1, Math.max(0, since(n, R.until) / R.out))))
  const eye = mix(1, R.hot, smooth(Math.min(1, Math.max(0, k / R.in)))) + (R.eye - R.hot) * roar
  const x = mix(E.socket.x, E.stand.x, flown), y = mix(E.socket.y, E.stand.y, flown), L = E.lean
  const far = Math.hypot(E.him.x - x, E.him.y - y) || 1, hx = (E.him.x - x) / far, hy = (E.him.y - y) / far
  const lean = (LEAN.on ? L.by : 0) * smooth(ramp(n, L.in[0], L.in[1])) * (1 - smooth(ramp(n, L.out[0], L.out[1])))
  const rock = LEAN.on && n < at(L.out[1]) ? L.rock * Math.sin((Math.PI * k5) / (at('5.2') - at('5.1'))) * Math.min(1, lean / L.by + Math.max(0, k5 - L.still) / (at('5.2') - at('5.1'))) * (1 - ramp(n, L.out[0], L.out[1])) : 0
  const ch = Math.cos(E.stand.heading), sh = Math.sin(E.stand.heading)
  const tip: [number, number] = [lean * (hy * ch - hx * sh) + rock, lean * (hx * ch + hy * sh)]
  return {
    stand: { x, y, heading: E.stand.heading, form, turret, rise, stage: 0, him: E.him, time: n / 60 },
    states: { ...CALM, eye, roar, glass: 0, bare: Math.max(bareAt(n), lean / L.by), tip, chips: n < at('7.1') }
  }
}

export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => { const a = machineAt(n); stand(m, a.stand, a.states, light); unrailed(m); bared(n, m) }
export const spot: Where = (a) => { const s = machineAt(a.n).stand; return { x: s.x, y: s.y, z: 0 } }
