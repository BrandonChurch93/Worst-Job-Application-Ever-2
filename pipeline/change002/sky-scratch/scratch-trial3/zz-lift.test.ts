import * as THREE from 'three'
import { it } from 'vitest'
import { makeBoss } from '../src/boss/look1'
import { at } from '../src/scenes/fight/clock'
import { machineStates } from '../src/scenes/fight/kit/machine-states'
import type { Machine } from '../src/scenes/fight/kit/machine-stand'
import * as cell from '../src/scenes/fight/s8-bars-046-055/machine'

const make = (): Machine => { const look = makeBoss(); const group = new THREE.Group(); group.add(look.object); const held = new THREE.Group(); held.add(group); return { look, states: machineStates(look.object), group } }
it('prints the legs through the lift', () => {
  const m = make(), out: string[] = []
  const frames = (process.env.FRS ?? '').split(',').filter(Boolean).map(Number)
  const W = (name: string): THREE.Vector3 => m.look.object.getObjectByName(name)!.getWorldPosition(new THREE.Vector3())
  for (const f of frames) {
    const n = at('52.4') + f
    m.group.position.set(0, 0, 0); m.group.rotation.set(0, 0, 0); m.group.scale.set(1, 1, 1)
    cell.pose(n, m)
    m.look.object.updateWorldMatrix(true, true)
    const cap = W('boss-button')
    let line = `52.4+${String(f).padStart(3)} film ${n + 7004 - (at('52.4') - 5458)} cap z ${cap.z.toFixed(0)}`
    for (const i of [0, 3, 2, 1]) {
      const t = W(`thigh.${i}`), k = W(`shin.${i}`), ft = W(`foot.${i}`), o = m.look.object.getObjectByName(`foot.${i}`)!
      const vis = m.look.object.getObjectByName(`thigh.${i}`)!.visible
      line += ` | L${i}${vis ? '' : ' HID'} hip ${t.x.toFixed(0)},${t.y.toFixed(0)},${t.z.toFixed(0)} knee ${k.x.toFixed(0)},${k.y.toFixed(0)},${k.z.toFixed(0)} foot ${ft.x.toFixed(0)},${ft.y.toFixed(0)},${ft.z.toFixed(0)} span ${t.distanceTo(ft).toFixed(1)} lz ${o.position.z.toFixed(1)}`
    }
    out.push(line)
  }
  console.log('LIFT\n' + out.join('\n'))
})
