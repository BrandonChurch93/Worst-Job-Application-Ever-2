import { afterAll, describe, expect, it } from 'vitest'
import './setup'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1'
import { at } from '../src/scenes/fight/clock'
import { fromToday } from '../src/scenes/fight/clock/plan53'
import { lensPlan53 } from '../src/scenes/fight/kit/lens53'
import type { Machine } from '../src/scenes/fight/kit/machine-stand'
import { machineStates } from '../src/scenes/fight/kit/machine-states'
import { FACES, pose } from '../src/scenes/fight/s8-bars-046-055/machine'

const CAP = 'boss-button'
const BOUND = 10
const LEAVES = at('54.1'), STRIKES = [at('55.1'), at('55.2')], LIES = at('55.3') + 1, ENDS = at('55.4+')
const TURNS = Math.floor(LEAVES + FACES.from * (STRIKES[0]! - LEAVES)) + 1

interface Seen { n: number; at: number[]; turns: number[]; up: THREE.Vector3; ends: number[]; low: number; all: string }

const look = makeBoss(), group = new THREE.Group()
group.add(look.object)
const m: Machine = { look, states: machineStates(look.object), group }
const cap = look.object.getObjectByName(CAP)!
const box = new THREE.Box3()

function seen(on: boolean): Seen[] {
  FACES.on = on
  const out: Seen[] = []
  for (let n = LEAVES; n <= ENDS; n++) {
    pose(n, m)
    group.updateMatrixWorld(true)
    if (box.isEmpty()) {
      const back = new THREE.Matrix4().copy(cap.matrixWorld).invert()
      cap.traverse((o) => {
        const g = (o as THREE.Mesh).geometry
        if (!g) return
        g.computeBoundingBox()
        box.union(g.boundingBox!.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(back, o.matrixWorld)))
      })
    }
    const lens = lensPlan53(fromToday(n)!.frame)!
    const eye = new THREE.Vector3(...lens.eye)
    const up = new THREE.Vector3(0, 0, 1).transformDirection(cap.matrixWorld)
    const ends = [box.min.x, box.max.x].map((x) => {
      const p = new THREE.Vector3(x, 0, box.max.z).applyMatrix4(cap.matrixWorld)
      return THREE.MathUtils.radToDeg(Math.asin(up.dot(eye.clone().sub(p).normalize())))
    })
    let low = Infinity
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) low = Math.min(low, new THREE.Vector3(x, y, box.min.z).applyMatrix4(cap.matrixWorld).z)
    const all: number[] = []
    group.traverse((o) => { all.push(...o.matrixWorld.elements, o.visible ? 1 : 0) })
    out.push({ n, at: cap.getWorldPosition(new THREE.Vector3()).toArray(), turns: [cap.rotation.x, cap.rotation.y, cap.rotation.z], up, ends, low, all: all.join(' ') })
  }
  FACES.on = false
  return out
}

const built = seen(false), kept = seen(true)
const least = (rows: Seen[]): { deg: number; n: number } => rows.reduce((a, r) => (Math.min(...r.ends) < a.deg ? { deg: Math.min(...r.ends), n: r.n } : a), { deg: Infinity, n: -1 })
const named = (n: number): string => `scene frame ${fromToday(n)!.frame} of the 53-bar cut (${n} of the 55-bar cut)`
const same = (from: number, until: number): number[] => kept.filter((r, i) => r.n >= from && r.n <= until && r.all !== built[i]!.all).map((r) => r.n)
const swing = (rows: Seen[]): number => rows.reduce((a, r, i) => (i ? Math.max(a, r.up.angleTo(rows[i - 1]!.up)) : a), 0)

afterAll(() => { FACES.on = false })

describe('the cap in the air, its face kept to the lens of the 53-bar cut', () => {
  it('ships off', () => {
    expect(FACES.on).toBe(false)
  })

  it('as built the face is turned from the lens in the first hop, so the measure reads what it is made for', () => {
    expect(least(built).deg).toBeLessThan(0)
    expect(least(built).n).toBeGreaterThan(TURNS)
    expect(least(built).n).toBeLessThan(STRIKES[0]!)
  })

  it('on, both ends of the face stand the bound or more to the lens on every frame from where the sway is turned to the rest', () => {
    const turned = least(kept.filter((r) => r.n >= TURNS && r.n <= LIES))
    const changed = least(kept.filter((r, i) => r.all !== built[i]!.all))
    console.log(`the cap's face, on: least ${turned.deg.toFixed(1)} degrees on ${named(turned.n)} from the turn of the sway on ${named(TURNS)}; on the frames that differ from as built least ${changed.deg.toFixed(1)} on ${named(changed.n)}`)
    expect(turned.deg).toBeGreaterThanOrEqual(BOUND)
    expect(changed.deg).toBeGreaterThanOrEqual(BOUND)
    expect(kept.filter((r) => r.n >= TURNS && r.n <= LIES && Math.min(...r.ends) < BOUND).map((r) => r.n)).toEqual([])
  })

  it('says the least of the whole flight and its frame: it lies in the opening, which is as built on and off', () => {
    const whole = least(kept.filter((r) => r.n <= LIES)), was = least(built.filter((r) => r.n < TURNS))
    console.log(`the cap's face, on, whole flight: least ${whole.deg.toFixed(1)} degrees on ${named(whole.n)}; as built under the bound before the turn: ${built.filter((r) => r.n < TURNS && Math.min(...r.ends) < BOUND).map((r) => r.n).join(' ')}`)
    expect(whole.n).toBeLessThan(TURNS)
    expect(whole).toEqual(was)
    expect(same(LEAVES, TURNS - 1)).toEqual([])
  })

  it('on, the cap goes the same way at the same height with the same roll and turn on every frame', () => {
    for (const [i, r] of kept.entries()) {
      expect(r.at, `place on ${r.n}`).toEqual(built[i]!.at)
      expect([r.turns[0], r.turns[2]], `roll and turn on ${r.n}`).toEqual([built[i]!.turns[0], built[i]!.turns[2]])
    }
  })

  it('on, both strikes, the last hop and the rest are the same picture bit for bit, and only frames of the first hops after the turn differ', () => {
    for (const n of STRIKES) expect(same(n, n)).toEqual([])
    expect(same(STRIKES[FACES.hops - 1]!, ENDS)).toEqual([])
    const differs = same(LEAVES, ENDS)
    expect(differs.length).toBeGreaterThan(0)
    expect(differs[0]).toBeGreaterThanOrEqual(TURNS)
    expect(differs.at(-1)).toBeLessThan(STRIKES[FACES.hops - 1]!)
  })

  it('on, no corner of the cap goes lower than as built and the face never turns quicker in a frame than as built', () => {
    expect(Math.min(...kept.map((r) => r.low))).toBe(Math.min(...built.map((r) => r.low)))
    expect(swing(kept)).toBeLessThanOrEqual(swing(built))
  })
})
