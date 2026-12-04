import { App } from '../../src/app'
import * as THREE from 'three'
import { restPose } from '../../src/cursor/body'
import type { Emitter } from '../../src/real/types'
import type { Frame } from '../../src/stage/stage'
import type { CameraPose } from '../../src/stage/types'
import { tierSamples } from '../../src/config'
import { homeDistance } from '../../src/stage/camera'
import { makeBoss } from '../../src/boss/look1'
import { setFilmFrame } from '../../src/boss/film/cues'
import { setBossWounds } from '../../src/boss/look1/dread'
import { CANNON_UP_AT_REST, stand as standIt, viewOf, type Machine, type Stand } from '../../src/scenes/fight/kit/machine-stand'
import { machineStates, type MachineStates } from '../../src/scenes/fight/kit/machine-states'
import { machineAt as entrance } from '../../src/scenes/fight/s1-bars-005-008/machine'
import { machineAt as falseWin } from '../../src/scenes/fight/s5-bars-033-034/machine'
import { at } from '../../src/scenes/fight/clock'

interface Spec { layer?: 's1' | 's5'; place?: string; frame?: number; stand?: Stand; states?: MachineStates; more?: Partial<MachineStates>; borrow?: number; stage?: 0 | 1 | 2; heading?: number; turret?: number; cannonUp?: boolean; pose?: CameraPose; cam?: { cx: number; cy: number; zoom: number; pitch?: number; yaw?: number }; width: number; height: number; tier?: string }

const canvas = document.getElementById('stage') as HTMLCanvasElement
const app = new App()
let machine: Machine | null = null
const ready = app.start(canvas, { format: 'hd', assets: 'full', capture: true })

async function render(spec: Spec): Promise<{ ms: number; frame: number | null }> {
  await ready
  if (!machine) { setBossWounds(false); const look = makeBoss(); const group = new THREE.Group(); group.add(look.object); machine = { look, states: machineStates(look.object), group }; app.view.scene.add(group) }
  CANNON_UP_AT_REST.on = spec.cannonUp === true
  const frame = spec.frame ?? (spec.place ? at(spec.place) : null)
  const made = spec.layer && frame !== null ? (spec.layer === 's1' ? entrance(frame) : falseWin(frame)) : null
  const stand = { ...(spec.stand ?? made!.stand), ...(spec.heading === undefined ? {} : { heading: spec.heading }), ...(spec.turret === undefined ? {} : { turret: spec.turret }) }
  const states = { ...(spec.states ?? made!.states), ...(spec.more ?? {}) }
  const pose = spec.pose ?? lens(spec.cam ?? { cx: 960, cy: 540, zoom: 1 })
  const shot: Frame = { list: [], cursor: restPose(-400, -400, { onPage: false }), turn: 0, scroll: 0, page: 'fightlook', view: null, time: stand.time }
  app.engine.setSize(spec.width, spec.height)
  app.setLevel(null)
  app.put(shot, { width: 1920, height: 1080 }, pose)
  const lit: Emitter[] = []
  const light = (e: Emitter): void => { lit.push({ ...e, x: e.x - 960, y: 540 - e.y }) }
  if (spec.borrow === undefined) standIt(machine, stand, states, light)
  else { setFilmFrame(spec.borrow); machine.look.pose(viewOf({ ...stand, stage: spec.stage ?? stand.stage }), 1 / 60, light); setFilmFrame(null); machine.states.set(states) }
  app.rig.setEmitters([...app.view.emitters(), ...lit])
  app.setCamera(pose, spec.width, spec.height)
  const t0 = performance.now()
  await app.engine.picture(app.shot(), { samples: tierSamples(spec.tier ?? 'draft'), frame: 0, diagnostic: 'beauty' })
  return { ms: performance.now() - t0, frame }
}

function lens(c: { cx: number; cy: number; zoom: number; pitch?: number; yaw?: number }): CameraPose {
  const d = homeDistance() / c.zoom
  const p = ((c.pitch ?? 0) * Math.PI) / 180, w = ((c.yaw ?? 0) * Math.PI) / 180
  const tx = c.cx - 960, ty = 540 - c.cy
  return { eye: [tx + d * Math.sin(p) * Math.sin(w), ty - d * Math.sin(p) * Math.cos(w), d * Math.cos(p)], target: [tx, ty, 0], up: p > 0.01 ? [0, 0, 1] : undefined, fov: 20 }
}

function where(names: string[]): Record<string, number[]> {
  const out: Record<string, number[]> = {}
  const v = new THREE.Vector3()
  machine!.group.updateMatrixWorld(true)
  const body = machine!.group.getObjectByName('boss-button')!.parent!
  for (const n of names) {
    const [x, y, z] = n.split(',').map(Number)
    v.set(x!, y!, z!).applyMatrix4(body.matrixWorld)
    out[n] = [Math.round(v.x + 960), Math.round(540 - v.y), Math.round(v.z)]
  }
  return out
}

declare global { interface Window { fightlook: { ready: Promise<void>; render: typeof render; where: typeof where } } }
window.fightlook = { ready, render, where }
