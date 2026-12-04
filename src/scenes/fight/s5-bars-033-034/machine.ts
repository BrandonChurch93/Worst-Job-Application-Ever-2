import { since } from '../clock'
import type { Where } from '../contract'
import { CALM, LAMP, bareAt, type MachineStates } from '../kit/machine-states'
import { glassTop, machineDraw, stand, type MachinePose, type Stand } from '../kit/machine-stand'

export const FALSE_WIN = {
  stand: { x: 1040, y: 550, heading: Math.PI },
  sag: 20,
  drops: [0.4, 0.2, 0.2, 0.2],
  drop: 8,
  out: 9,
  surge: { blades: 6, legs: 6, hull: 10, eye: 3.5 },
  white: 6,
  steps: { blades: '33.1', legs: '33.2', hull: '33.3', eye: '33.4', white: '34.4' }
} as const

const smooth = (k: number): number => k * k * (3 - 2 * k)
const fell = (k: number): number => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3
export const sagAt = (n: number): number => { const W = FALSE_WIN; return W.sag * [W.steps.blades, W.steps.legs, W.steps.hull, W.steps.eye].reduce((sum, hit, i) => sum + W.drops[i]! * fell(since(n, hit) / W.drop), 0) }

export function machineAt(n: number): { stand: Stand; states: MachineStates } {
  const W = FALSE_WIN
  const left = (part: keyof typeof W.surge): number => { const k = (since(n, W.steps[part]) - 1) / (W.out - 1); return k < 0 ? 1 : k >= 1 ? 0 : W.surge[part] * (1 - k) ** 2 }
  const lamps = [1, 1, 1, 1, 1]
  lamps[LAMP.blades] = left('blades')
  lamps[LAMP.knees] = left('legs')
  lamps[LAMP.greaves] = left('legs')
  lamps[LAMP.hull] = left('hull')
  lamps[LAMP.helm] = left('hull')
  const white = smooth(Math.min(1, Math.max(0, since(n, W.steps.white) / W.white)))
  return {
    stand: { x: W.stand.x, y: W.stand.y, heading: W.stand.heading, form: 1, turret: 0, rise: 1, stage: 0, him: { x: W.stand.x, y: W.stand.y }, time: n / 60 },
    states: { ...CALM, lamps, eye: left('eye'), core: Math.max(CALM.core * left('hull'), white), white, glass: 1, bare: bareAt(n), sag: sagAt(n) }
  }
}

export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => { const a = machineAt(n); stand(m, a.stand, a.states, light) }
export const spot: Where = () => ({ x: FALSE_WIN.stand.x, y: FALSE_WIN.stand.y, z: 0 })
export const glass = (n: number, behind = 0): ReturnType<typeof glassTop> => glassTop(FALSE_WIN.stand, sagAt(n), behind)
