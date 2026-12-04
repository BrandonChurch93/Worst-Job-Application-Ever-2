import * as THREE from 'three'
import { expect, test } from 'vitest'
import { FALL } from '../src/arena/wounds/fall'
import { LANDING, slabAt, slabCarry, slabMatrix } from '../src/arena/lava/slabs'
import { FIGHT_BEFORE, fileFilm, setPlayedFrame } from '../src/film-clock'

// SCRATCH probe, order 674, in no commit: does what the fall lays ride the ground as the arena's landing patch carries it?
test('the fall rides the middle slab; what of it lies on another slab does not ride that one', () => {
  const mid = slabAt(FALL.at[0], FALL.at[1])
  const pts: [string, number, number][] = [['hull middle', FALL.at[0], FALL.at[1]], ['barrel land', FALL.barrel.land[0], FALL.barrel.land[1]], ['barrel lie', FALL.barrel.lie[0], FALL.barrel.lie[1]], ['hit', FALL.hit.place[0], FALL.hit.place[1]]]
  for (const r of [FALL.body, FALL.ring, 330, 420]) for (let a = 0; a < 360; a += 30) pts.push([`ring ${r} at ${a}`, FALL.at[0] + r * Math.cos((a * Math.PI) / 180), FALL.at[1] - r * Math.sin((a * Math.PI) / 180)])
  console.log('LANDING', JSON.stringify(LANDING), 'middle slab', mid, 'before', FIGHT_BEFORE)
  const v = new THREE.Vector3(), m = new THREE.Matrix4()
  for (const own of [12059, 12061, 12063, 12070, 12080, 12095, 12110, 12117, 12125]) {
    const fight = own + FIGHT_BEFORE, file = fileFilm(fight)
    setPlayedFrame(own - 391, fight)
    slabMatrix(mid, file, m)
    const up = new THREE.Vector3(0, 0, 1).transformDirection(m)
    let worstOn = 0, worstOff = 0; const off: string[] = []
    for (const [name, x, y] of pts) {
      const c = slabCarry(x, y, file, 0); v.set(x - 960, 540 - y, 0).applyMatrix4(m)
      const d = Math.hypot(c.x - v.x, c.y - v.y, c.z - v.z)
      if (c.slab === mid) worstOn = Math.max(worstOn, d); else { worstOff = Math.max(worstOff, d); if (own === 12070) off.push(`${name}: slab ${c.slab}, ${d.toFixed(1)} px apart, floor z ${c.z.toFixed(1)} mine ${v.z.toFixed(1)}`) }
    }
    const h = slabCarry(FALL.at[0], FALL.at[1], file, 0)
    console.log('OWN', own, 'file', file.toFixed(2), 'lean of the middle slab deg', ((Math.acos(Math.min(1, up.z)) * 180) / Math.PI).toFixed(2), 'hull place z', h.z.toFixed(1), 'worst apart ON the middle slab', worstOn.toFixed(3), 'worst apart on OTHER slabs', worstOff.toFixed(1))
    if (off.length) console.log('OFF the middle slab at own 12070:\n' + off.join('\n'))
  }
  setPlayedFrame(null)
  expect(mid).toBeGreaterThanOrEqual(0)
})
