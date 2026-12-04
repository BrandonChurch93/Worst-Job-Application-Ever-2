import * as THREE from 'three'
import { it } from 'vitest'
import { makeBoss } from '../src/boss/look1'
import { at } from '../src/scenes/fight/clock'
import { machineStates } from '../src/scenes/fight/kit/machine-states'
import type { Machine } from '../src/scenes/fight/kit/machine-stand'
import * as cell from '../src/scenes/fight/s8-bars-046-055/machine'

const make = (): Machine => { const look = makeBoss(); const group = new THREE.Group(); group.add(look.object); const held = new THREE.Group(); held.add(group); return { look, states: machineStates(look.object), group } }
it('prints where the object is against the stance', () => {
  const m = make(), out: string[] = []
  for (const f of [-200, -60, -1, 0, 6, 28, 70, 86]) {
    const n = at('52.4') + f
    m.group.position.set(0, 0, 0); m.group.rotation.set(0, 0, 0); m.group.scale.set(1, 1, 1)
    cell.pose(n, m)
    m.look.object.updateWorldMatrix(true, true)
    const o = m.look.object, p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3()
    o.matrixWorld.decompose(p, q, s)
    const e = new THREE.Euler().setFromQuaternion(q, 'ZYX')
    const st = (cell as unknown as { zzPlaced: (n: number) => { x: number; y: number; heading: number; shove?: unknown } }).zzPlaced(n)
    const body = o.getObjectByName('thigh.1')!.parent!
    { const P = body, pp = new THREE.Vector3(), pq = new THREE.Quaternion(), ps = new THREE.Vector3(); P.updateWorldMatrix(true, false); P.matrixWorld.decompose(pp, pq, ps); const pe = new THREE.Euler().setFromQuaternion(pq, 'ZYX')
      out.push(`  P '${P.name}' world ${pp.x.toFixed(1)},${pp.y.toFixed(1)},${pp.z.toFixed(1)} rot ${pe.x.toFixed(3)},${pe.y.toFixed(3)},${pe.z.toFixed(4)} scale ${ps.x.toFixed(4)},${ps.z.toFixed(4)} | ` + [0, 1, 2, 3].map((i) => `L${i} hip ${o.getObjectByName('thigh.' + i)!.position.toArray().map((v) => v.toFixed(0)).join(',')} foot ${o.getObjectByName('foot.' + i)!.position.toArray().map((v) => v.toFixed(0)).join(',')} fr ${o.getObjectByName('foot.' + i)!.rotation.z.toFixed(2)}`).join(' | ')) }
    out.push(`+${f} obj ${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)} rotz ${e.z.toFixed(4)} x ${e.x.toFixed(3)} y ${e.y.toFixed(3)} scale ${s.x.toFixed(4)} | stance ${(st.x - 960).toFixed(1)},${(540 - st.y).toFixed(1)} heading ${st.heading.toFixed(4)} | group ${m.group.position.x.toFixed(1)},${m.group.position.y.toFixed(1)} rz ${m.group.rotation.z.toFixed(4)} | parent of thigh is object ${body === o} | hip1 local ${o.getObjectByName('thigh.1')!.position.toArray().map((v) => v.toFixed(0)).join(',')} low scale ${o.getObjectByName('shin.1')!.scale.x.toFixed(2)}`)
  }
  console.log('WHERE\n' + out.join('\n'))
})
