import { since } from '../clock'
import type { Where } from '../contract'
import { CALM, LAMP, bareAt, type MachineStates } from '../kit/machine-states'
import { glassTop, machineDraw, stand, type MachinePose, type Stand } from '../kit/machine-stand'
import { bared, unrailed } from '../kit/machine-acts'

export const FALSE_WIN = {
  stand: { x: 1040, y: 550, heading: Math.PI },
  sag: 28,
  drops: [0.25, 0.25, 0.25, 0.25],
  drop: 10,
  lurch: 0.45,
  gasp: [1, 1, 1, 0.85, 0.04, 0.04, 0.04, 0.55, 0.55, 0.5, 0.45, 0.03, 0.03, 0.03, 0.25, 0.25, 0.2, 0.15],
  surge: { blades: 14, legs: 8, hull: 16, eye: 3.5 },
  white: 6,
  seam: 3,
  floor: { from: '33.4', fade: 24 },
  steps: { blades: '33.1', legs: '33.2', hull: '33.3', eye: '33.3', rest: '33.4', white: '34.4' }
} as const

const smooth = (k: number): number => k * k * (3 - 2 * k)
const fell = (k: number): number => { const c = Math.min(1, Math.max(0, k)); return 1 - (1 - c) ** 3 + FALSE_WIN.lurch * Math.sin(Math.PI * c) * (1 - c) }
export const sagAt = (n: number): number => { const W = FALSE_WIN; return W.sag * [W.steps.blades, W.steps.legs, W.steps.hull, W.steps.rest].reduce((sum, hit, i) => sum + W.drops[i]! * fell(since(n, hit) / W.drop), 0) }

export function machineAt(n: number): { stand: Stand; states: MachineStates } {
  const W = FALSE_WIN
  const left = (part: keyof typeof W.surge): number => { const f = Math.floor(since(n, W.steps[part])) - 1; return f < 0 ? 1 : W.surge[part] * (W.gasp[f] ?? 0) }
  const lamps = [1, 1, 1, 1, 1]
  lamps[LAMP.blades] = left('blades')
  lamps[LAMP.knees] = left('legs')
  lamps[LAMP.greaves] = left('legs')
  lamps[LAMP.hull] = left('hull')
  lamps[LAMP.helm] = left('hull')
  const beat = Math.floor(since(n, W.steps.hull)) - 1
  const seam = 1 + (W.seam - 1) * (beat < 0 ? 0 : W.gasp[beat] ?? 0)
  const floor = 1 - smooth(Math.min(1, Math.max(0, since(n, W.floor.from) / W.floor.fade)))
  const white = smooth(Math.min(1, Math.max(0, since(n, W.steps.white) / W.white)))
  return {
    stand: { x: W.stand.x, y: W.stand.y, heading: W.stand.heading, form: 1, turret: 0, rise: 1, stage: 0, him: { x: W.stand.x, y: W.stand.y }, time: n / 60 },
    states: { ...CALM, lamps, eye: left('eye'), core: Math.max(CALM.core * left('hull'), white), white, glass: 1, bare: bareAt(n), sag: sagAt(n), floor, seam }
  }
}

export const draw = machineDraw
export const pose: MachinePose = (n, m, light) => { const a = machineAt(n); stand(m, a.stand, a.states, light); unrailed(m); bared(n, m) }
export const spot: Where = () => ({ x: FALSE_WIN.stand.x, y: FALSE_WIN.stand.y, z: 0 })
export const glass = (n: number, behind = 0): ReturnType<typeof glassTop> => glassTop(FALSE_WIN.stand, sagAt(n), behind)
