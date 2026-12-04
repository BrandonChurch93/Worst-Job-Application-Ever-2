import { ramp, since } from '../clock'
import type { Where } from '../contract'
import { CALM, LAMP, type MachineStates } from '../kit/machine-states'
import { glassTop, machineDraw, stand, type MachinePose, type Stand } from '../kit/machine-stand'

export const FALSE_WIN = {
  stand: { x: 1040, y: 550, heading: Math.PI },
  sag: 20,
  out: 5,
  white: 6,
  steps: { blades: '33.1', legs: '33.2', hull: '33.3', eye: '33.4', white: '34.4' }
} as const

const smooth = (k: number): number => k * k * (3 - 2 * k)
export const sagAt = (n: number): number => FALSE_WIN.sag * smooth(ramp(n, '33.1', '34.1'))

export function machineAt(n: number): { stand: Stand; states: MachineStates } {
  const W = FALSE_WIN
  const left = (from: string): number => 1 - Math.min(1, Math.max(0, since(n, from) / W.out))
  const lamps = [1, 1, 1, 1, 1]
  lamps[LAMP.blades] = left(W.steps.blades)
  lamps[LAMP.knees] = left(W.steps.legs)
  lamps[LAMP.greaves] = left(W.steps.legs)
  lamps[LAMP.hull] = left(W.steps.hull)
  lamps[LAMP.helm] = left(W.steps.hull)
  const white = smooth(Math.min(1, Math.max(0, since(n, W.steps.white) / W.white)))
  return {
    stand: { x: W.stand.x, y: W.stand.y, heading: W.stand.heading, form: 1, turret: 0, rise: 1, stage: 0, him: { x: W.stand.x, y: W.stand.y }, time: n / 60 },
    states: { ...CALM, lamps, eye: left(W.steps.eye), core: Math.max(CALM.core * left(W.steps.hull), white), white, glass: 1, sag: sagAt(n) }
  }
}

export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => { const a = machineAt(n); stand(m, a.stand, a.states, light) }
export const spot: Where = () => ({ x: FALSE_WIN.stand.x, y: FALSE_WIN.stand.y, z: 0 })
export const glass = (n: number, behind = 0): ReturnType<typeof glassTop> => glassTop(FALSE_WIN.stand, sagAt(n), behind)
