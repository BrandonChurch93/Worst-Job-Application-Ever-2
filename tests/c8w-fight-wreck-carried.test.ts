// The wreck's old cell on a stretch played with the strafe's pits shut and the right pane whole (wreck.ts, CARRIED): off as shipped, and off every number is what it
// was; on, two things of the state change on that stretch and nothing on any other frame; and the body made for it shows the old body less those two things.
import * as THREE from 'three'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HOLES } from '../src/arena/wounds/plan'
import { setFilmFrame } from '../src/boss/film/cues'
import { GRID, SEQUENCES, at, exact } from '../src/scenes/fight/clock'
import { CARRIED, CARRIED_PITS, GROUPS_ON, KEY_CARRIED, PART, PITS_FROM, carriedAt, groupsApart, parts, wreckCarried, wreckCarriedIs, wreckRoomIs, wreckShape, wreckStateCarried, wreckStateOn } from '../src/scenes/fight/kit/wreck'
import { BORDER, SETTLED } from '../src/scenes/fight/kit/wreck-ledger'
import { groupClockOrdered, packState, unpackState, wreckStateAt, type WreckState } from '../src/scenes/fight/kit/wreck-layer'
import { GROUPS53 } from '../src/scenes/fight/kit/wreck-plan53'
import type { WreckBody } from '../src/scenes/fight/kit/wreck-body'

await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())

const secondsOf = (place: string): number => exact(place) / GRID.fps
const LAST = Math.ceil(exact(BORDER)) + 400
const FROM = at(CARRIED.from), UNTIL = at(CARRIED.until)
// The shape as it was before there was a switch: written out here, not read from the function under test.
const before = (n: number): number[] => [n >= exact(SETTLED) ? 1 : 0, ...packState(wreckStateAt(n / GRID.fps, secondsOf))]

afterEach(() => { wreckCarriedIs(false); wreckRoomIs(null); setFilmFrame(null) })

describe('the old cell on a stretch with the pits shut and the right pane whole: the layer', () => {
  it('is off as shipped, and off every number of the shape on every frame is the number it was', () => {
    expect(wreckCarried()).toBe(false)
    expect(GROUPS_ON).toBe(false)
    for (let n = 0; n <= LAST; n++) {
      expect(carriedAt(n)).toBe(false)
      const s = wreckShape(n)
      expect(s.v).toEqual(before(n))
      expect(s.id).toBe(PART)
      expect(s.part).toBe(PART)
      expect(parts[PART]!.key(s, {} as never)).toBe(PART)
      expect(wreckShape(n, false)).toEqual(s)
    }
  })
  it('the stretch is one whole sequence of the clock, from its first frame to its last', () => {
    const seq = SEQUENCES.find((s) => s.from === CARRIED.from)!
    expect(seq.until).toBe(CARRIED.until)
    expect(FROM).toBe(seq.frame)
    expect(UNTIL).toBe(seq.frame + seq.frames)
    expect(carriedAt(FROM - 1, true)).toBe(false)
    expect(carriedAt(FROM, true)).toBe(true)
    expect(carriedAt(UNTIL - 1, true)).toBe(true)
    expect(carriedAt(UNTIL, true)).toBe(false)
  })
  it('the group is the strafe of the table of the 53 bars: the same era, the same 23 holes, the same first old frame, and every one of them made on or after it', () => {
    const strafe = GROUPS53.find((g) => g.name === 'strafe')!
    expect(CARRIED_PITS.eras).toEqual(strafe.eras)
    expect(CARRIED_PITS.holes).toEqual(strafe.holes)
    expect(PITS_FROM).toBe(strafe.from)
    expect(CARRIED_PITS.holes.length).toBe(23)
    for (const h of CARRIED_PITS.holes) expect(HOLES[h]!.born).toBeGreaterThanOrEqual(PITS_FROM)
    expect(Math.min(...CARRIED_PITS.holes.map((h) => HOLES[h]!.born))).toBe(PITS_FROM)
    expect(groupClockOrdered(CARRIED_PITS)).toBe(true)
    expect(groupsApart([CARRIED_PITS])).toEqual([{ name: 'strafe', eras: ['pits'], holes: CARRIED_PITS.holes, at: 0 }])
  })
  it('on, by the wire or by name: off the stretch every shape is the shape as it was; on the stretch only the pits and the right pane change', () => {
    for (const how of ['wire', 'name'] as const) {
      if (how === 'wire') wreckCarriedIs(true)
      const shape = (n: number) => (how === 'wire' ? wreckShape(n) : wreckShape(n, true))
      expect(wreckCarried()).toBe(how === 'wire')
      for (let n = 0; n <= LAST; n++) {
        const s = shape(n)
        if (n < FROM || n >= UNTIL) {
          expect(s.v).toEqual(before(n))
          expect(parts[PART]!.key(s, {} as never)).toBe(PART)
          continue
        }
        const old = wreckStateAt(n / GRID.fps, secondsOf), now: WreckState = unpackState(s.v!.slice(1))
        expect(s.v![0]).toBe(before(n)[0])
        expect(parts[PART]!.key(s, {} as never)).toBe(KEY_CARRIED)
        expect(now).toEqual(wreckStateCarried(n))
        // The two things. In the film as it was the pits are all made and the right pane is broken on every frame of the stretch.
        expect(old.floor).toBeGreaterThan(Math.max(...CARRIED_PITS.holes.map((h) => HOLES[h]!.born)))
        expect(typeof old.panes[CARRIED.pane]!.first).toBe('number')
        expect(now.floors).toEqual([PITS_FROM - 1])
        expect(now.panes[CARRIED.pane]).toEqual({ first: null, again: null })
        // Everything else is the number it was.
        expect(now.floor).toBe(old.floor)
        expect(now.pillars).toEqual(old.pillars)
        expect(now.panes.filter((_, i) => i !== CARRIED.pane)).toEqual(old.panes.filter((_, i) => i !== CARRIED.pane))
        expect(now.bursts).toEqual(old.bursts)
        expect(now.heaps).toEqual(old.heaps)
        expect(now.toBorder).toBe(old.toBorder)
        expect(now.cracks).toEqual(old.cracks)
        expect(s.v!.length).toBe(before(n).length + 2)
      }
      wreckCarriedIs(false)
    }
  })
})

// Everything of a body that a picture is drawn from, as numbers: each set of pieces, each drawing's list of corners, each mesh of puffs' lives.
function numbersOf(root: THREE.Object3D): string[] {
  const out: string[] = []
  root.traverse((o) => {
    const m = o as THREE.InstancedMesh, g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined
    if (m.isInstancedMesh) { out.push(`many ${m.count} ${Array.from(m.instanceMatrix.array as Float32Array).join(',')}`); return }
    if (!g) return
    const index = g.getIndex(), life = g.getAttribute('aLife') as THREE.BufferAttribute | undefined
    out.push(`drawn ${index ? index.count : -1} ${index ? Array.from(index.array as ArrayLike<number>).reduce((n, v, i) => (n + v * (i % 7 + 1)) % 1000003, 0) : 0} ${life ? Array.from(life.array as ArrayLike<number>).reduce((n, v, i) => (n + v * (i % 5 + 1)) % 1000003, 0) : 0}`)
  })
  return out
}
const filled = (a: ArrayLike<number>, i: number): boolean => { for (const k of [0, 1, 2, 4, 5, 6, 8, 9, 10]) if (a[i * 16 + k] !== 0) return true; return false }
const same = (a: ArrayLike<number>, b: ArrayLike<number>, i: number): boolean => { for (let j = 0; j < 16; j++) if (a[i * 16 + j] !== b[i * 16 + j]) return false; return true }
const manyOf = (root: THREE.Object3D, slab: number, child: number): THREE.InstancedMesh => root.getObjectByName(`wounds-slab-${slab}`)!.children[child] as THREE.InstancedMesh
// The things of the old stands that are shown: each by where it hangs in the body, the left and right edge on the page of the box round it (round all its placed
// pieces where it is many), and its pieces' numbers.
const standsShown = (root: THREE.Object3D): string[] => {
  root.updateMatrixWorld(true)
  const out: string[] = [], v = new THREE.Vector3(), m4 = new THREE.Matrix4(), im = new THREE.Matrix4()
  const walk = (o: THREE.Object3D, path: string, inStands: boolean): void => {
    if (!o.visible) return
    const here = `${path}/${o.name || o.type + (o.parent ? o.parent.children.indexOf(o) : '')}`
    const stands = inStands || (o.type === 'Group' && !o.name && /wounds-slab-\d+$/.test(path))
    const m = o as THREE.InstancedMesh
    if (stands && (m as unknown as THREE.Mesh).isMesh && m.geometry?.getAttribute('position')) {
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
      const bb = m.geometry.boundingBox!
      let lo = Infinity, hi = -Infinity
      const one = (mat: THREE.Matrix4): void => { for (let k = 0; k < 8; k++) { v.set(k & 1 ? bb.max.x : bb.min.x, k & 2 ? bb.max.y : bb.min.y, k & 4 ? bb.max.z : bb.min.z).applyMatrix4(mat); lo = Math.min(lo, v.x + 960); hi = Math.max(hi, v.x + 960) } }
      if (m.isInstancedMesh) { for (let i = 0; i < m.count; i++) { if (!filled(m.instanceMatrix.array, i)) continue; m.getMatrixAt(i, im); one(m4.multiplyMatrices(m.matrixWorld, im)) } } else one(m.matrixWorld)
      if (lo <= hi) out.push(`${here} ${lo.toFixed(1)} ${hi.toFixed(1)} ${m.isInstancedMesh ? Array.from(m.instanceMatrix.array as Float32Array).reduce((n, x, i) => (n + Math.round(x * 1000) * (i % 11 + 1)) % 1000003, 0) : ''}`)
    }
    for (const c of o.children) walk(c, here, stands)
  }
  walk(root, '', false)
  return out
}

describe('the old cell on a stretch with the pits shut and the right pane whole: the body', () => {
  it('draws the old body less the pits\' wounds and the right pane\'s broken glass, and with the two put back it is the old body to the last number', { timeout: 600000 }, () => {
    const fake = new THREE.MeshPhysicalMaterial(), slabs = Array.from({ length: 9 }, () => new THREE.Matrix4()), maker = parts[PART]!
    wreckRoomIs(() => ({ kit: { standing: fake, fallen: fake, broken: fake } as never, slabs }))
    let old: THREE.Object3D | null = null, whole: THREE.Object3D | null = null
    try {
      old = maker.make(wreckShape(0), {} as never)
      whole = maker.make(wreckShape(FROM, true), {} as never)
      const plain = old.userData.wreck as WreckBody, w = whole.userData.wreck as WreckBody
      // The body as it was has no group; the body of the stretch has the one, and it has triangles, puffs and pieces of its own.
      expect(plain.groups).toBe(null)
      const g = w.groups!
      expect(g.bodies.map((b) => b.name)).toEqual(['strafe'])
      expect(g.counts[0]!.triangles).toBeGreaterThan(0)
      expect(g.counts[0]!.puffs).toBeGreaterThan(0)
      expect(g.counts[0]!.pieces).toBeGreaterThan(23)
      for (const n of [FROM, Math.round((FROM + UNTIL) / 2), UNTIL - 1]) {
        const asWas = wreckStateOn(n), s = wreckShape(n, true)
        maker.pose!(old, wreckShape(n), {} as never)
        const was = g.whose.map((x) => Float32Array.from(manyOf(plain.object, x.slab, x.child).instanceMatrix.array as Float32Array)), wasAll = numbersOf(plain.object), wasStands = standsShown(plain.object)
        maker.pose!(whole, s, {} as never)
        expect(g.apart).toBe(true)
        // THE PITS. The group's body stands on the old frame before the first pit: none of its pieces is placed, and every triangle and puff it holds is made after that frame.
        const b = g.bodies[0]!
        expect(b.frame).toBe(PITS_FROM - 1)
        expect(b.own.frame!.value).toBe(PITS_FROM - 1)
        let mine = 0, theirs = 0, wasShown = 0, drawn = 0
        g.whose.forEach((x, k) => {
          const main = manyOf(w.object, x.slab, x.child).instanceMatrix.array, part = manyOf(b.object, x.slab, x.child).instanceMatrix.array
          for (let i = 0; i < x.of.length; i++) {
            expect(filled(part, i)).toBe(false)
            // A piece that is no pit's lies in the body where it lay; a pit's piece is in neither.
            if (x.of[i]! < 0) { expect(same(main, was[k]!, i)).toBe(true); mine++ } else { expect(filled(main, i)).toBe(false); theirs++; if (filled(was[k]!, i)) wasShown++ }
          }
        })
        expect(mine).toBe(g.counts[1]!.pieces)
        expect(theirs).toBe(g.counts[0]!.pieces)
        expect(wasShown).toBeGreaterThan(23)
        for (let slab = 0; slab < 9; slab++) for (const o of b.object.getObjectByName(`wounds-slab-${slab}`)!.children) {
          const mesh = o as THREE.Mesh
          if (!mesh.isMesh || (mesh as unknown as THREE.InstancedMesh).isInstancedMesh || !mesh.visible) continue
          const geo = mesh.geometry, life = geo.getAttribute('aLife') as THREE.BufferAttribute | undefined, c = geo.getAttribute('aC') as THREE.BufferAttribute | undefined, index = geo.getIndex()!
          if ((geo as THREE.InstancedBufferGeometry).isInstancedBufferGeometry) { for (let i = 0; i < life!.count; i++) if (life!.getX(i) < 1e8) { expect(life!.getX(i)).toBeGreaterThanOrEqual(PITS_FROM); drawn++ } continue }
          if (!life && !c) continue
          for (let t = 0; t < index.count; t += 3) { const v = index.getX(t); expect(life ? life.getX(v) : c!.getW(v)).toBeGreaterThanOrEqual(PITS_FROM); drawn++ }
        }
        expect(drawn).toBeGreaterThan(0)
        // THE RIGHT PANE. Of the old stands the body shows nothing that the old body does not, and what it leaves out is of the right pane alone.
        const nowStands = standsShown(w.object), had = new Set(wasStands), has = new Set(nowStands)
        for (const x of nowStands) expect(had.has(x)).toBe(true)
        const gone = wasStands.filter((x) => !has.has(x))
        expect(gone.length).toBeGreaterThan(0)
        for (const x of gone) expect(Number(x.split(' ')[1])).toBeGreaterThan(1400)
        if (n === FROM) console.log(`MEASURED carried: on ${n} the old body shows ${wasStands.length} things of the old stands, the body of the stretch ${nowStands.length}; left out ${gone.length}, from ${Math.min(...gone.map((x) => Number(x.split(' ')[1]))).toFixed(0)} to ${Math.max(...gone.map((x) => Number(x.split(' ')[2]))).toFixed(0)} across the page; pieces of the pits ${theirs}, of them placed in the old body ${wasShown}; triangles and puffs of the pits ${drawn}`)
        // THE TWO PUT BACK: the same body, with the pits on the floor's frame and the panes as they were, is the old body to the last number.
        const open = unpackState(s.v!.slice(1))
        maker.pose!(whole, { ...s, v: [s.v![0]!, ...packState({ ...open, floors: [asWas.floor], panes: asWas.panes })] }, {} as never)
        expect(g.apart).toBe(false)
        expect(numbersOf(w.object)).toEqual(wasAll)
        expect(standsShown(w.object)).toEqual(wasStands)
      }
    } finally {
      if (old) maker.drop?.(old)
      if (whole) maker.drop?.(whole)
    }
  })
})
