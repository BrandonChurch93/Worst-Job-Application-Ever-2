import * as THREE from 'three'
import { makeBoss } from '../../../boss/look1'
import { setBossWounds } from '../../../boss/look1/dread'
import type { PartMaker, RealContext } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { FOLDERS, spanAt } from '../contract'
import { PART, type Machine, type MachinePose } from './machine-stand'
import { machineStates } from './machine-states'

const CELLS = import.meta.glob<{ pose?: MachinePose }>('../s*/machine.ts', { eager: true })
const poseOf = (n: number): MachinePose | undefined => CELLS[`../${FOLDERS[spanAt(n).id]}/machine.ts`]?.pose

const machine: PartMaker = {
  key: (s: Shape): string | null => (s.kind === 'anchor' ? PART : ''),
  make(): THREE.Object3D {
    setBossWounds(false)
    const look = makeBoss()
    const group = new THREE.Group()
    group.add(look.object)
    const m: Machine = { look, states: machineStates(look.object), group }
    const held = new THREE.Group()
    held.add(group)
    held.userData.machine = m
    return held
  },
  pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
    const m = o.userData.machine as Machine
    const n = s.v?.[0]
    const pose = n === undefined ? undefined : poseOf(n)
    m.group.position.set(0, 0, 0)
    m.group.rotation.set(0, 0, 0)
    m.group.scale.set(1, 1, 1)
    m.group.visible = pose !== undefined
    if (pose && n !== undefined) pose(n, m, ctx.light)
  },
  drop(o: THREE.Object3D): void {
    ;(o.userData.machine as Machine | undefined)?.look.dispose()
  }
}

export const parts: Record<string, PartMaker> = { [PART]: machine }
