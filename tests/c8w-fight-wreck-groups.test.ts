// A clock to each group of the floor's wounds: the layer's numbers, and the body that shows a group at its own old frame.
import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { HOLES } from '../src/arena/wounds/plan'
import { now as woundsNow } from '../src/arena/wounds/stuff'
import { CUE, setFilmFrame } from '../src/boss/film/cues'
import { GRID, exact } from '../src/scenes/fight/clock'
import { GROUPS_ON, floorGroups, groupsApart, wreckShape, wreckStateOn } from '../src/scenes/fight/kit/wreck'
import { BORDER } from '../src/scenes/fight/kit/wreck-ledger'
import { FLOOR_CLOCK, FLOOR_ERAS, FLOOR_GROUPS, GROUPS_END, floorsApart, groupClockOrdered, groupFrameAt, packState, unpackState, wreckStateAt, type FloorGroup, type WreckState } from '../src/scenes/fight/kit/wreck-layer'
import { makeWreckBody } from '../src/scenes/fight/kit/wreck-body'
import { eraOf, groupOf, type GroupOf } from '../src/scenes/fight/kit/wreck-groups'

await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())

const secondsOf = (at: string): number => exact(at) / GRID.fps
const kit = (): never => { const fake = new THREE.MeshPhysicalMaterial(); return { standing: fake, fallen: fake, broken: fake } as never }
// The lower left large crater, hole 49 of the old table, and the rocket craters as a kind.
const CRATER = 49
const TWO: readonly GroupOf[] = [{ name: 'lower-left', eras: [], holes: [CRATER], at: 0 }, { name: 'rockets', eras: ['rockets'], holes: [], at: 1 }]
const filled = (a: ArrayLike<number>, i: number): boolean => { for (const k of [0, 1, 2, 4, 5, 6, 8, 9, 10]) if (a[i * 16 + k] !== 0) return true; return false }
const manyOf = (root: THREE.Object3D, slab: number, child: number): THREE.InstancedMesh => root.getObjectByName(`wounds-slab-${slab}`)!.children[child] as THREE.InstancedMesh
const same = (a: ArrayLike<number>, b: ArrayLike<number>, i: number): boolean => { for (let j = 0; j < 16; j++) if (a[i * 16 + j] !== b[i * 16 + j]) return false; return true }
const at = (floor: number, floors?: number[]): WreckState => ({ ...wreckStateAt(secondsOf('30.1'), secondsOf), floor, ...(floors ? { floors } : {}) })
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

describe('a clock to each group of the floor\'s wounds: the layer', () => {
  it('is off as shipped, and off the state and the shape\'s numbers are what they were', () => {
    expect(GROUPS_ON).toBe(false)
    expect(floorGroups()).toBe(null)
    expect(groupsApart()).toEqual([])
    for (let n = 0; n <= exact(BORDER) + 400; n += 7) {
      const plain = wreckStateAt(n / GRID.fps, secondsOf)
      expect(plain.floors).toBe(undefined)
      expect(wreckStateOn(n)).toEqual(plain)
      expect(wreckShape(n).v!.slice(1)).toEqual(packState(plain))
      expect(unpackState(packState(plain))).toEqual(plain)
    }
  })
  it('turned on with the shipped table changes no frame: every group is the floor\'s own clock, and no body is made for one', () => {
    expect(FLOOR_GROUPS.map((g) => g.name)).toEqual(FLOOR_ERAS.map((e) => e.name))
    expect(groupsApart(floorGroups(true))).toEqual([])
    for (const g of FLOOR_GROUPS) expect(groupClockOrdered(g)).toBe(true)
    for (let n = 0; n <= exact(BORDER) + 400; n++) {
      const s = wreckStateOn(n, floorGroups(true))
      expect(s.floors!.length).toBe(FLOOR_GROUPS.length)
      expect(floorsApart(s)).toBe(false)
      expect(unpackState(packState(s))).toEqual(s)
    }
  })
  it('runs a group on a clock of its own: nothing of it before its row, its own frames between its rows, the floor\'s again once the floor has come as far', () => {
    const born = HOLES[CRATER]!.born
    expect(eraOf(born)).toBe(FLOOR_ERAS.findIndex((e) => e.name === 'large'))
    const early: FloorGroup = { name: 'lower-left', eras: [], holes: [CRATER], clock: [['10.1', born], ['12.1', born + 229]] }
    expect(GROUPS_END).toBe(CUE.FIRE - 1)
    expect(groupClockOrdered(early)).toBe(true)
    expect(groupClockOrdered({ ...early, clock: [['10.1', born], ['12.1', GROUPS_END + 1]] })).toBe(false)
    expect(groupClockOrdered({ ...early, clock: [['12.1', born], ['10.1', born + 10]] })).toBe(false)
    const groups = [early], floorAt = (place: string, more = 0): WreckState => wreckStateAt(secondsOf(place) + more, secondsOf, groups)
    // Before its row: the floor's frame (the floor is far behind the crater here).
    expect(floorAt('9.1').floors![0]).toBe(floorAt('9.1').floor)
    expect(floorsApart(floorAt('9.1'))).toBe(false)
    // On its row, the old frame it is made on; then at its own rate; then held.
    expect(floorAt('10.1').floors![0]).toBe(born)
    expect(floorAt('11.1').floors![0]).toBeCloseTo(born + 114.5, 0)
    expect(floorAt('20.1').floors![0]).toBe(born + 229)
    expect(floorsApart(floorAt('20.1'))).toBe(true)
    // The floor comes as far before the last beam: from there the group is the floor, to the last bit, through the last beam, the settling and the walk.
    expect(floorsApart(floorAt('46.3'))).toBe(true)
    for (let n = Math.ceil(exact('51.4+')); n <= exact(BORDER) + 400; n++) expect(floorsApart(wreckStateAt(n / GRID.fps, secondsOf, groups))).toBe(false)
    // A group that comes LATER than the old film has it shows nothing of itself until its row.
    const late: FloorGroup = { name: 'pits', eras: ['pits'], holes: [], clock: [['20.1', 7984], ['21.1', 8060]] }
    const s = wreckStateAt(secondsOf('15.1'), secondsOf, [late])
    expect(s.floor).toBeGreaterThan(8060)
    expect(s.floors![0]).toBe(7983)
    expect(groupFrameAt(late.clock, secondsOf('40.1'), secondsOf, 9480)).toBe(9480)
    expect(groupsApart([early, { ...late, clock: FLOOR_CLOCK }, late])).toEqual([{ name: 'lower-left', eras: [], holes: [CRATER], at: 0 }, { name: 'pits', eras: ['pits'], holes: [], at: 2 }])
  })
  it('gives a wound to the hole of its era it lies nearest to, to its era\'s group, or to none', () => {
    const o = HOLES[CRATER]!, other = HOLES[48]!
    expect(groupOf(TWO, o.born + 3, o.x + 5, o.y - 5)).toBe(0)
    expect(groupOf(TWO, other.born + 3, other.x, other.y)).toBe(-1)
    expect(groupOf(TWO, 9030, HOLES[33]!.x, HOLES[33]!.y)).toBe(1)
    expect(groupOf(TWO, CUE.POWERUP, 0, 0)).toBe(-1)
    expect(groupOf(TWO, CUE.FIRE + 5, o.x, o.y)).toBe(-1)
  })
})

describe('a clock to each group of the floor\'s wounds: the body', () => {
  it('draws everything itself, to the last number, on every frame where no group stands apart, before and after one did', () => {
    const t0 = performance.now()
    const plain = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' })
    const t1 = performance.now()
    const w = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', groups: TWO })
    const t2 = performance.now()
    try {
      expect(plain.groups).toBe(null)
      expect(w.groups!.bodies.length).toBe(2)
      const frames = [8100, 9000, 9540, 9700, 9900, CUE.WALK, CUE.WALK + 330]
      const check = (f: number): void => {
        plain.pose(at(f))
        w.pose(at(f, [f, f]))
        expect(w.groups!.apart).toBe(false)
        for (const b of w.groups!.bodies) expect(b.object.visible).toBe(false)
        expect(numbersOf(w.object)).toEqual(numbersOf(plain.object))
      }
      for (const f of frames) check(f)
      // One stood apart; then none does: the body is whole again.
      w.pose(at(9540, [9400, 9020]))
      expect(w.groups!.apart).toBe(true)
      expect(numbersOf(w.object)).not.toEqual(numbersOf(plain.object))
      for (const f of frames) check(f)
      // A state with no groups at all is drawn the same way.
      plain.pose(at(9540)); w.pose(at(9540))
      expect(numbersOf(w.object)).toEqual(numbersOf(plain.object))
      const p0 = performance.now()
      for (let k = 0; k < 20; k++) w.pose(at(9540 + k, [9540 + k, 9540 + k]))
      const p1 = performance.now()
      for (let k = 0; k < 20; k++) w.pose(at(9540 + k, [9400 + k, 9020 + k]))
      const p2 = performance.now()
      console.log(`MEASURED wreck groups: a body without groups made in ${(t1 - t0).toFixed(0)} ms, with two groups in ${(t2 - t1).toFixed(0)} ms; a pose with no group apart ${((p1 - p0) / 20).toFixed(1)} ms, with two apart ${((p2 - p1) / 20).toFixed(1)} ms; heap ${(process.memoryUsage().heapUsed / 1048576).toFixed(0)} MB`)
    } finally { setFilmFrame(null); plain.dispose(); w.dispose() }
  })
  it('shows each group at its own old frame and nothing else of the floor, and the body what no group has', () => {
    const plain = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' }), w = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', groups: TWO })
    try {
      const g = w.groups!, FLOOR = 9540, OWN = [9400, 9020]
      // Every triangle, puff and piece of the old wounds is one group's or the body's, and each group has some of each.
      const sum = (k: 'triangles' | 'puffs' | 'pieces'): number => g.counts.reduce((n, c) => n + c[k], 0)
      expect(sum('triangles')).toBe(g.whole.triangles)
      expect(sum('puffs')).toBe(g.whole.puffs)
      expect(sum('pieces')).toBe(g.whole.pieces)
      console.log(`MEASURED wreck groups: of ${g.whole.triangles} triangles, ${g.whole.puffs} puffs and ${g.whole.pieces} pieces, hole ${CRATER} has ${JSON.stringify(g.counts[0])}, the rockets ${JSON.stringify(g.counts[1])}, the body keeps ${JSON.stringify(g.counts[2])}`)
      for (const n of [0, 1]) { expect(g.counts[n]!.triangles).toBeGreaterThan(0); expect(g.counts[n]!.puffs).toBeGreaterThan(0); expect(g.counts[n]!.pieces).toBeGreaterThan(0) }
      // The old body at each of the three frames, for the numbers to hold the group's bodies against.
      const old = (f: number): Float32Array[] => { plain.pose(at(f)); return g.whose.map((x) => Float32Array.from(manyOf(plain.object, x.slab, x.child).instanceMatrix.array as Float32Array)) }
      const oldFloor = old(FLOOR), oldOwn = OWN.map(old)
      w.pose(at(FLOOR, OWN))
      expect(g.apart).toBe(true)
      expect(woundsNow.frame.value).toBe(FLOOR)
      let mine = 0, theirs = [0, 0], shown = [0, 0]
      g.whose.forEach((x, k) => {
        const main = manyOf(w.object, x.slab, x.child).instanceMatrix.array
        const parts = g.bodies.map((b) => manyOf(b.object, x.slab, x.child).instanceMatrix.array)
        for (let i = 0; i < x.of.length; i++) {
          const who = x.of[i]!
          if (who < 0) { expect(same(main, oldFloor[k]!, i)).toBe(true); mine++ } else expect(filled(main, i)).toBe(false)
          parts.forEach((a, n) => {
            if (who !== n) { expect(filled(a, i)).toBe(false); return }
            expect(same(a, oldOwn[n]![k]!, i)).toBe(true)
            theirs[n]!++
            if (filled(a, i)) shown[n]!++
          })
        }
      })
      expect(mine).toBe(g.counts[2]!.pieces)
      expect(theirs).toEqual([g.counts[0]!.pieces, g.counts[1]!.pieces])
      // The crater is not made yet on its own clock (9400 is before it); the rockets have begun on theirs (9020), and the floor is past both.
      expect(shown[0]).toBe(0)
      expect(shown[1]).toBeGreaterThan(0)
      g.whose.forEach((x, k) => { for (let i = 0; i < x.of.length; i++) if (x.of[i] === 0) expect(filled(oldFloor[k]!, i)).toBe(true) })
      // Each group's stuff reads the old film's frame from a number of its own; the room's light it reads where the floor's body does.
      g.bodies.forEach((b, n) => {
        expect(b.object.visible).toBe(true)
        expect(b.frame).toBe(OWN[n])
        expect(b.own.frame!.value).toBe(OWN[n])
        expect(Object.keys(b.own)).not.toContain('dim')
        let reads = 0, light = 0
        b.object.traverse((o) => {
          const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined
          if (!m || !m.isShaderMaterial) return
          if (m.uniforms.uFrame) { expect(m.uniforms.uFrame).toBe(b.own.frame); reads++ }
          if (m.uniforms.uNight) { expect(m.uniforms.uNight).toBe(woundsNow.night); light++ }
        })
        expect(reads).toBeGreaterThan(0)
        expect(light).toBeGreaterThan(0)
      })
      let floorReads = 0
      w.object.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m && m.isShaderMaterial && m.uniforms.uFrame) { expect(m.uniforms.uFrame).toBe(woundsNow.frame); floorReads++ } })
      expect(floorReads).toBeGreaterThan(0)
      // A group's drawings hold only wounds made in its own era; and nothing of the old stands is drawn in a group's body.
      const eraIs = [eraOf(HOLES[CRATER]!.born), FLOOR_ERAS.findIndex((e) => e.name === 'rockets')]
      g.bodies.forEach((b, n) => {
        let seen = 0
        for (let slab = 0; slab < 9; slab++) for (const o of b.object.getObjectByName(`wounds-slab-${slab}`)!.children) {
          const mesh = o as THREE.Mesh
          if (!mesh.isMesh || (mesh as unknown as THREE.InstancedMesh).isInstancedMesh || !mesh.visible) continue
          const geo = mesh.geometry, life = geo.getAttribute('aLife') as THREE.BufferAttribute | undefined, c = geo.getAttribute('aC') as THREE.BufferAttribute | undefined, index = geo.getIndex()!
          if ((geo as THREE.InstancedBufferGeometry).isInstancedBufferGeometry) { for (let i = 0; i < life!.count; i++) if (life!.getX(i) < 1e8) { expect(eraOf(life!.getX(i))).toBe(eraIs[n]); seen++ } continue }
          if (!life && !c) continue
          for (let t = 0; t < index.count; t += 3) { const v = index.getX(t); expect(eraOf(life ? life.getX(v) : c!.getW(v))).toBe(eraIs[n]); seen++ }
        }
        expect(seen).toBeGreaterThan(0)
      })
    } finally { setFilmFrame(null); plain.dispose(); w.dispose() }
  })
})
