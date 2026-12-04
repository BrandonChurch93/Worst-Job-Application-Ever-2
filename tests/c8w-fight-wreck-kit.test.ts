// The wreck's kit for the fight scene: the ledger as data, the layer's state as a plain function of the place in the track, and the body that draws the old wreck from that state.
import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { PILLARS } from '../src/arena/layout'
import { makeFilmWounds } from '../src/arena/wounds'
import { halfAt, landed, paneCuts, pillarCuts } from '../src/arena/wounds/cuts'
import { now as woundsNow } from '../src/arena/wounds/stuff'
import { BREAKS, CUE, cueEnd, filmFrameNow, setFilmFrame } from '../src/boss/film/cues'
import { GRID, exact } from '../src/scenes/fight/clock'
import { CAP_CLEAR, CAP_FROM, CAP_HIT, MACHINE_CARRY, PART, burstsAfter, burstsAt, farAfter, lastBeam, parts, wreckRoomIs, wreckShape, wreckStateOn } from '../src/scenes/fight/kit/wreck'
import { BORDER, LEDGER, SETTLED, downAt, eighthOf, gunsAt } from '../src/scenes/fight/kit/wreck-ledger'
import { BURST_HITS, FLOOR_CLOCK, HEAP_HITS, floorClockOrdered, floorFrameAt, packState, unpackState, wreckStateAt } from '../src/scenes/fight/kit/wreck-layer'
import { PIECE_OLD, STONE_KEY, makeWreckBody } from '../src/scenes/fight/kit/wreck-body'
import { CRACK_SETS, cracksAt, makeCracks } from '../src/scenes/fight/kit/wreck-cracks'

await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())

// Seconds of the scene from the clock folder (the fight helper's), as the kit reads them.
const secondsOf = (at: string): number => exact(at) / GRID.fps

describe('the wreck ledger', () => {
  it('names every pillar, pane and gun once, in the order of the track', () => {
    expect(LEDGER.filter((b) => b.thing === 'pillar').map((b) => b.index).sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
    expect(LEDGER.filter((b) => b.thing === 'pane').map((b) => b.index).sort()).toEqual([0, 1])
    expect(LEDGER.filter((b) => b.thing === 'gun').map((b) => b.index).sort()).toEqual([0, 1, 2, 3])
    LEDGER.forEach((b, i) => { if (i) expect(eighthOf(b.at)).toBeGreaterThanOrEqual(eighthOf(LEDGER[i - 1]!.at)) })
    for (const b of LEDGER) if (b.again) expect(eighthOf(b.again)).toBeGreaterThan(eighthOf(b.at))
  })
  it('stands every pillar where the old list cuts one, at the same place on the page', () => {
    const cuts = pillarCuts()
    expect(cuts.length).toBe(8)
    for (const c of cuts) {
      const b = LEDGER.find((x) => x.thing === 'pillar' && x.index === c.index)!
      const p = PILLARS[c.index]!
      expect(Math.abs(p.x - b.x) + Math.abs(p.y - b.y)).toBeLessThan(2)
    }
    expect(paneCuts().map((g) => g.index).sort()).toEqual([0, 1])
  })
  it('gives the room what stands: nothing down at 5.1, all down and the guns as the walk has them at the border', () => {
    expect(downAt(eighthOf('5.1'))).toEqual([])
    expect(downAt(eighthOf('13.2+'))).toEqual([])
    expect(downAt(eighthOf('13.3'))).toEqual(['pillar.1'])
    expect(downAt(eighthOf('17.1')).sort()).toEqual(['pane.0', 'pane.1', 'pillar.1', 'pillar.2'])
    expect(downAt(eighthOf('36.4+'))).not.toContain('pillar.0')
    expect(downAt(eighthOf('37.1'))).toContain('pillar.0')
    expect(downAt(eighthOf(BORDER)).length).toBe(10)
    expect(gunsAt(eighthOf('35.3+'))).toEqual([{ dead: false, gone: false }, { dead: false, gone: false }, { dead: true, gone: false }, { dead: false, gone: false }])
    expect(gunsAt(eighthOf(BORDER))).toEqual([{ dead: false, gone: true }, { dead: true, gone: false }, { dead: true, gone: false }, { dead: true, gone: false }])
  })
})

describe('the wreck layer state', () => {
  it('runs the floor on one clock that never goes back, from the old strafe to the first fixed frame', () => {
    expect(floorClockOrdered()).toBe(true)
    expect(floorFrameAt(secondsOf('5.1'), secondsOf)).toBe(CUE.STRAFE)
    expect(floorFrameAt(secondsOf('1.1'), secondsOf)).toBe(CUE.STRAFE)
    expect(floorFrameAt(secondsOf(BORDER) + 3, secondsOf)).toBe(CUE.WALK)
    expect(floorFrameAt(secondsOf(BORDER), secondsOf)).toBe(CUE.WALK)
    let last = -Infinity
    for (let s = secondsOf('5.1'); s <= secondsOf(BORDER); s += 1 / 60) { const f = floorFrameAt(s, secondsOf); expect(f).toBeGreaterThanOrEqual(last); last = f }
    for (const [at, frame] of FLOOR_CLOCK) expect(floorFrameAt(secondsOf(at), secondsOf)).toBeCloseTo(frame, 6)
  })
  it('breaks each pillar and pane on its own beat and hands all of it to the old wreck before the border', () => {
    for (const b of LEDGER) {
      if (b.thing === 'gun') continue
      const just = wreckStateAt(secondsOf(b.at) - 1 / 120, secondsOf), on = wreckStateAt(secondsOf(b.at), secondsOf)
      if (b.thing === 'pillar') { expect(just.pillars[b.index]).toBe(null); expect(on.pillars[b.index]).toBe(0) }
      else { expect(just.panes[b.index]!.first).toBe(null); expect(on.panes[b.index]!.first).toBe(0) }
    }
    const left = wreckStateAt(secondsOf('27.3+') + 0.5, secondsOf).panes[0]!
    expect(left.again).toBeCloseTo(0.5, 9)
    const end = wreckStateAt(secondsOf(SETTLED), secondsOf)
    expect(end.pillars).toEqual(Array(8).fill('old'))
    expect(end.panes).toEqual([{ first: 'old', again: null }, { first: 'old', again: null }])
    const border = wreckStateAt(secondsOf(BORDER), secondsOf)
    expect(border.floor).toBe(CUE.WALK)
    expect(border.pillars).toEqual(Array(8).fill('old'))
  })
  it('starts the clock of each burst and each heap of the last beam on its own hit, and counts the seconds down to the border', () => {
    expect(BURST_HITS.length).toBe(BREAKS.length)
    BURST_HITS.forEach((at, i) => {
      expect(wreckStateAt(secondsOf(at) - 1 / 120, secondsOf).bursts[i]).toBe(null)
      expect(wreckStateAt(secondsOf(at), secondsOf).bursts[i]).toBe(0)
      expect(wreckStateAt(secondsOf(at) + 0.4, secondsOf).bursts[i]).toBeCloseTo(0.4, 9)
      if (i) expect(eighthOf(at)).toBeGreaterThan(eighthOf(BURST_HITS[i - 1]!))
    })
    HEAP_HITS.forEach((at, i) => {
      expect(wreckStateAt(secondsOf(at) - 1 / 120, secondsOf).heaps[i]).toBe(null)
      expect(wreckStateAt(secondsOf(at) + 0.25, secondsOf).heaps[i]).toBeCloseTo(0.25, 9)
    })
    expect(wreckStateAt(secondsOf('30.1'), secondsOf).bursts).toEqual([null, null, null, null, null])
    expect(wreckStateAt(secondsOf(BORDER) - 0.7, secondsOf).toBorder).toBeCloseTo(0.7, 9)
    expect(wreckStateAt(secondsOf(BORDER), secondsOf).toBorder).toBe(0)
    // The furrow's head goes with the machine (47 old pixels a frame from x 680 on the old fire): at x 870 on 52.1, at x 1700 on 52.4; and the old film's last break stands on
    // the hull's burst: the floor's frame there is the old break itself.
    const at = burstsAt()
    expect(680 + (at[0]! - CUE.FIRE) * 47.1).toBeGreaterThan(820)
    expect(680 + (at[0]! - CUE.FIRE) * 47.1).toBeLessThan(920)
    expect(680 + (at[1]! - CUE.FIRE) * 47.1).toBeGreaterThan(1650)
    expect(680 + (at[1]! - CUE.FIRE) * 47.1).toBeLessThan(1750)
    expect(at[4]).toBeCloseTo(BREAKS[4]!, 6)
    at.forEach((f, i) => { expect(f).toBeGreaterThanOrEqual(CUE.FIRE); if (i) expect(f).toBeGreaterThan(at[i - 1]!) })
  })
})

describe('the wreck cells', () => {
  it('put one shape of the wreck on the list for every frame, the same for the same frame, and it carries the state whole', () => {
    for (const n of [0, 517.25, exact('13.3'), exact('16.2+') + 7, exact('27.3+') + 30, exact('40.3') + 2, exact('51.3'), exact('52.1') + 3, exact('52.4') + 10.5, exact('54.1') + 20, exact('55.3') + 5, exact(SETTLED), GRID.frames - 1]) {
      const a = wreckShape(n), b = wreckShape(n)
      expect(a).toEqual(b)
      expect(a.part).toBe(PART)
      expect(unpackState(a.v!.slice(1))).toEqual(wreckStateOn(n))
      expect(packState(unpackState(a.v!.slice(1)))).toEqual(a.v!.slice(1))
    }
    expect(Object.keys(parts)).toEqual([PART])
    // The first fixed frame is a whole frame of the scene; the bar line 56.1 lies a fraction of a frame after it. On that frame the floor is within a twentieth of an old frame of the walk's first, and not past it.
    const last = wreckShape(GRID.frames).v![1]!
    expect(last).toBeLessThanOrEqual(CUE.WALK)
    expect(CUE.WALK - last).toBeLessThan(0.05)
    expect(wreckShape(exact(BORDER)).v![1]).toBe(CUE.WALK)
  })
  it('lie in all eight sequences of the picture and draw through the scene', async () => {
    const { scene } = await import('../src/scenes/fight')
    for (const span of scene.spans!.filter((s) => s.first >= 0)) {
      const list = scene.frameAt(span.first + 3).frame.list.filter((s) => s.part === PART)
      expect(list.length).toBe(1)
    }
  })
})

describe('the wreck body', () => {
  const kit = (): never => { const fake = new THREE.MeshPhysicalMaterial(); return { standing: fake, fallen: fake, broken: fake } as never }
  // The stumps and fallen tops of the eight pillars, as the body's own wounds hold them: by the old stands' order in each slab's group.
  const shown = (o: THREE.Object3D): { x: number; y: number; z: number; q: number[]; on: boolean }[] => {
    const out: { x: number; y: number; z: number; q: number[]; on: boolean }[] = []
    o.traverse((g) => { if (g.type === 'Group' && g.children.length === 3 && g.children.every((c) => (c as THREE.Mesh).isMesh) && g.parent?.name.startsWith('wounds-slab-')) out.push({ x: g.position.x, y: g.position.y, z: g.position.z, q: g.quaternion.toArray(), on: g.visible }) })
    return out
  }

  // What the picture is made of: every thing that is drawn (itself and all it hangs in switched on), with its place, its turn, the places of its pieces and the frame its hot face was cut on.
  const all = (o: THREE.Object3D): string[] => {
    const out: string[] = []
    const walk = (g: THREE.Object3D, path: string): void => {
      if (!g.visible) return
      const m = g as THREE.InstancedMesh
      const life = ((g as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms?.uLife?.value as THREE.Vector3 | undefined
      out.push(`${path} ${g.type} ${g.position.toArray().map((v) => v.toFixed(4))} ${g.quaternion.toArray().map((v) => v.toFixed(5))} ${g.matrixAutoUpdate ? '' : Array.from(g.matrix.elements).map((v) => v.toFixed(3))} ${life ? life.x.toFixed(3) : ''} ${m.isInstancedMesh ? Array.from(m.instanceMatrix.array as Float32Array).reduce((t, v, k) => t + v * ((k % 7) + 1), 0).toFixed(1) : ''}`)
      g.children.forEach((c, k) => walk(c, `${path}/${k}`))
    }
    walk(o, '')
    return out
  }

  it('leaves the old film frame as it found it and shows nothing of a pillar that stands', () => {
    const w = makeWreckBody(7, kit(), new THREE.Group())
    try {
      setFilmFrame(1234)
      w.pose(wreckStateAt(secondsOf('5.1'), secondsOf))
      expect(filmFrameNow()).toBe(1234)
      const halves = shown(w.object)
      expect(halves.length).toBe(8)
      expect(halves.filter((h) => h.on).length).toBe(0)
      setFilmFrame(null)
      w.pose(wreckStateAt(secondsOf('13.3') + 0.2, secondsOf))
      expect(filmFrameNow()).toBe(null)
      expect(shown(w.object).filter((h) => h.on).length).toBe(1)
    } finally { setFilmFrame(null); w.dispose() }
  })

  it('turns the swept channel round, left end first: every birth inside the old sweep mirrored, none outside it moved, and the old order when not asked', () => {
    const births = (o: THREE.Object3D): number[] => { const out: number[] = []; o.traverse((x) => { const at = (x as THREE.Mesh).geometry?.getAttribute?.('aLife'); if (at && at.itemSize === 4) for (let i = 0; i < at.count; i++) out.push(at.getX(i)) }); return out }
    const a = makeWreckBody(7, kit(), new THREE.Group()), b = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' }), c = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'old' })
    try {
      const A = births(a.object), B = births(b.object)
      expect(births(c.object)).toEqual(A)
      expect(B.length).toBe(A.length)
      const lo = CUE.SWEEP, hi = cueEnd('SWEEP')
      let turned = 0
      A.forEach((x, i) => { if (x >= lo && x <= hi + 6) { expect(Math.abs(B[i]! - (lo + hi - x))).toBeLessThan(0.01); turned++ } else expect(B[i]).toBe(x) })
      expect(turned).toBeGreaterThan(1000)
    } finally { setFilmFrame(null); a.dispose(); b.dispose(); c.dispose() }
  })

  it('rides the room when the room is handed to it: its stuff, and its nine slab places on every frame, the settled ones too', () => {
    const slabs = Array.from({ length: 9 }, (_, i) => new THREE.Matrix4().makeTranslation(0, 0, 3 + i))
    const maker = parts[PART]!
    wreckRoomIs(() => ({ kit: kit(), slabs }))
    let o: THREE.Object3D | null = null
    try {
      o = maker.make(wreckShape(0), {} as never)
      for (const at of ['30.1', SETTLED, BORDER]) {
        maker.pose!(o, wreckShape(exact(at)), {} as never)
        slabs.forEach((m, i) => expect(o!.getObjectByName(`wounds-slab-${i}`)!.matrix.equals(m)).toBe(true))
      }
    } finally { wreckRoomIs(null); setFilmFrame(null); if (o) maker.drop?.(o) }
  })

  it('lays each fallen top where the old list lays it once it has landed', () => {
    const w = makeWreckBody(7, kit(), new THREE.Group())
    try {
      w.pose(wreckStateAt(secondsOf('54.4+'), secondsOf))
      const halves = shown(w.object)
      expect(halves.filter((h) => h.on).length).toBe(8)
      for (const c of pillarCuts()) {
        const b = LEDGER.find((x) => x.thing === 'pillar' && x.index === c.index)!
        const age = secondsOf('54.4+') - secondsOf(b.at)
        const at = halfAt(c, Math.min(age, landed(c)))
        expect(halves.some((h) => Math.hypot(h.x - at.x, h.y - at.y, h.z - at.z) < 1e-6)).toBe(true)
      }
    } finally { setFilmFrame(null); w.dispose() }
  })

  it('is the old wreck itself at the border: every stump, top and pane as the old pose alone leaves them at the first fixed frame', () => {
    const a = makeWreckBody(7, kit(), new THREE.Group()), b = makeWreckBody(7, kit(), new THREE.Group())
    try {
      // a: through the fight, then the border. b: the border alone.
      for (const at of ['13.3', '16.2+', '27.4', '37.2', '46.1', '52.4', '54.1', '54.4+', SETTLED]) a.pose(wreckStateAt(secondsOf(at) + 0.3, secondsOf))
      a.pose(wreckStateAt(secondsOf(BORDER), secondsOf))
      b.pose(wreckStateAt(secondsOf(BORDER), secondsOf))
      expect(all(a.object)).toEqual(all(b.object))
      expect(shown(a.object).filter((h) => h.on).length).toBe(8)
      // And the old wounds alone, never driven by the layer, at the first fixed frame.
      const c = makeFilmWounds(7, kit())
      try {
        setFilmFrame(CUE.WALK)
        c.pose(null as never, 0, undefined, null)
        const old = all(c.object)
        expect(old.length).toBeGreaterThan(40)
        expect(all(a.object)).toEqual(old)
      } finally { c.dispose() }
    } finally { setFilmFrame(null); a.dispose(); b.dispose() }
  })

  it('keeps no memory: a frame in the middle of the fight is the same picture however the body came to it', () => {
    const a = makeWreckBody(7, kit(), new THREE.Group()), b = makeWreckBody(7, kit(), new THREE.Group())
    try {
      for (const at of ['17.1', '30.1', '27.3+', '44.2', '37.1']) {
        for (const before of [BORDER, '54.4+', '13.3', '28.1', '16.3']) a.pose(wreckStateAt(secondsOf(before) + 0.1, secondsOf))
        a.pose(wreckStateAt(secondsOf(at) + 0.25, secondsOf))
        b.pose(wreckStateAt(secondsOf(at) + 0.25, secondsOf))
        expect(all(a.object)).toEqual(all(b.object))
      }
    } finally { setFilmFrame(null); a.dispose(); b.dispose() }
  })

  // THE LAST BEAM (the director's polish order 1): the bursts and the heaps on clocks of their own.
  const many = (o: THREE.Object3D): THREE.InstancedMesh[] => { const out: THREE.InstancedMesh[] = []; o.traverse((x) => { if ((x as THREE.InstancedMesh).isInstancedMesh) out.push(x as THREE.InstancedMesh) }); return out }
  const there = (a: ArrayLike<number>, i: number): boolean => [0, 1, 2, 4, 5, 6, 8, 9, 10].some((k) => a[i * 16 + k] !== 0)
  const piece = (m: THREE.InstancedMesh, i: number): number[] => Array.from(m.instanceMatrix.array.slice(i * 16, i * 16 + 16))
  const last = (): ReturnType<typeof makeWreckBody> => makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', ...lastBeam() })
  // The same body without the clocks, shown at one old frame: the old film's own picture of that frame.
  const oldAt = (c: ReturnType<typeof makeWreckBody>, f: number): void => c.pose({ ...wreckStateAt(secondsOf(BORDER), secondsOf), floor: f })
  const hitOf = (r: { heap: boolean; index: number }): string => (r.heap ? HEAP_HITS : BURST_HITS)[r.index]!

  it('has no clocks of its own when not asked, and with them finds every burst and heap of the old film, each piece in one of them only', () => {
    const plain = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' }), w = last()
    try {
      expect(plain.rides.length).toBe(0)
      expect(plain.fliers.length).toBe(0)
      expect(() => makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', burstsAt: burstsAt() })).toThrow()
      expect(w.rides.filter((r) => !r.heap && r.index >= 0).length).toBe(0)
      expect(w.rides.filter((r) => r.heap).map((r) => r.index)).toEqual([0, 1, 2])
      for (const r of w.rides) expect(r.pieces.length).toBeGreaterThan(2)
      // (MEASURED 2:58 AM MT, December 4: 253 thrown pieces in the five old sprays.)
      expect(w.fliers.length).toBeGreaterThan(200)
      const seen = new Set<string>(), list = many(w.object)
      for (const p of [...w.rides.flatMap((r) => r.pieces), ...w.fliers]) { const k = `${list.indexOf(p.mesh)}:${p.at}`; expect(seen.has(k)).toBe(false); seen.add(k) }
      // The few the first fixed frame has in the air ride the border's clock: index -1.
      const late = w.rides.find((r) => r.index < 0)!
      expect(late.pieces.length).toBeGreaterThan(0)
      expect(late.pieces.length).toBeLessThan(20)
    } finally { setFilmFrame(null); plain.dispose(); w.dispose() }
  })

  it('shows nothing of a heap before its hit, has it off the floor just after, and lays it where the old film lays it', () => {
    const w = last(), c = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' })
    try {
      const mine = many(w.object), olds = many(c.object)
      expect(olds.length).toBe(mine.length)
      for (const r of w.rides.filter((x) => x.index >= 0)) {
        const hit = secondsOf(hitOf(r))
        w.pose(wreckStateAt(hit - 1 / 120, secondsOf))
        expect(r.pieces.filter((p) => there(p.mesh.instanceMatrix.array, p.at)).length).toBe(0)
        w.pose(wreckStateAt(hit + 0.2, secondsOf))
        const up = r.pieces.filter((p) => there(p.mesh.instanceMatrix.array, p.at))
        expect(up.length).toBeGreaterThan(2)
        expect(Math.max(...up.map((p) => p.mesh.instanceMatrix.array[p.at * 16 + 14]!))).toBeGreaterThan(20)
        // In flight it is the old film's own flight, at the film's own rate: the old picture of the old break and twelve frames.
        oldAt(c, r.lo + 12)
        for (const p of r.pieces) expect(piece(p.mesh, p.at)).toEqual(piece(olds[mine.indexOf(p.mesh)]!, p.at))
        // Four seconds on all of it lies: as the old film has it on the frame where all of it lies, or on the floor's own frame when that is later.
        const s = wreckStateAt(hit + 4, secondsOf)
        w.pose(s)
        oldAt(c, Math.max(r.rest, s.floor))
        for (const p of r.pieces) expect(piece(p.mesh, p.at)).toEqual(piece(olds[mine.indexOf(p.mesh)]!, p.at))
      }
    } finally { setFilmFrame(null); w.dispose(); c.dispose() }
  })

  it('throws each piece of the floor on one of the five breaks and none between them: by the machine\'s first place on 52.1, along the torn furrow on 52.4, or on one of the last four at the far end; but for the few by the cap\'s first place, which fly one beat after the hull\'s burst', () => {
    const w = last(), c = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' })
    try {
      const mine = many(w.object), olds = many(c.object), after = burstsAfter(), far = farAfter(), first = secondsOf(BURST_HITS[0]), capAfter = secondsOf(CAP_HIT) - first
      const machineAt = (t: number): [number, number] => { const k = Math.min(1, Math.max(0, t / after[1]!)); return [MACHINE_CARRY.from[0] + (MACHINE_CARRY.to[0] - MACHINE_CARRY.from[0]) * k, MACHINE_CARRY.from[1] + (MACHINE_CARRY.to[1] - MACHINE_CARRY.from[1]) * k] }
      // How far along the machine's straight line a place lies, 0 at the machine's place on 52.1 and 1 at its place on 52.4 (the foot of the perpendicular from the place).
      const dx = MACHINE_CARRY.to[0] - MACHINE_CARRY.from[0], dy = MACHINE_CARRY.to[1] - MACHINE_CARRY.from[1]
      const along = (x: number, y: number): number => Math.min(1, Math.max(0, ((x - MACHINE_CARRY.from[0]) * dx + (y - MACHINE_CARRY.from[1]) * dy) / (dx * dx + dy * dy)))
      expect(machineAt(after[1]! / 2)).toEqual([MACHINE_CARRY.from[0] + dx / 2, MACHINE_CARRY.from[1] + dy / 2])
      const off: number[] = []
      for (const f of w.fliers) {
        if (f.x < 1600) {
          // On 52.1 or on 52.4 and at no time between (the director's polish order 7, line 4: each break on its beat, stillness between): on 52.1 within the first quarter of
          // the machine's way, the blast's own round, so the machine is no further from it than that; on 52.4 further along the furrow the machine has torn open by then.
          expect(f.after === 0 || Math.abs(f.after - after[1]!) < 1e-9).toBe(true)
          expect(f.after === 0).toBe(along(f.x, f.y) < 0.25)
          if (f.after === 0) off.push(along(f.x, f.y) * Math.hypot(dx, dy))
        } else {
          // At the far end: on one of the machine's four breaks there (52.4, 53.1, 53.2, the hull on 54.1), no more than three frames after it; or, for the few pieces of the
          // last spray that leave the floor by the cap's first place, one beat after the hull's burst, when the cap has gone (the director, 4:30 AM MT, December 4).
          const n = [...far, capAfter].filter((t) => f.after >= t - 1e-9).pop()
          expect(n === capAfter).toBe(f.after >= far[4]! - 1e-9 && Math.hypot(f.x - CAP_FROM[0], f.y - CAP_FROM[1]) < CAP_CLEAR)
          expect(n).not.toBe(undefined)
          expect(f.after - n!).toBeLessThan(3.5 / GRID.fps)
          expect(Math.hypot(f.x - MACHINE_CARRY.to[0], f.y - MACHINE_CARRY.to[1])).toBeLessThan(420)
        }
      }
      expect(Math.max(...off)).toBeLessThan(Math.hypot(dx, dy) / 4)
      // Something flies on each of the five breaks: many by the machine's first place on 52.1, many along the furrow on 52.4.
      expect(far[0]).toBeCloseTo(after[1]!, 9)
      expect(far[4]).toBeCloseTo(after[4]!, 9)
      for (const t of far) expect(w.fliers.filter((f) => f.x >= 1600 && f.after >= t - 1e-9 && f.after < t + 0.3).length).toBeGreaterThan(1)
      // The cap's way: nothing of the hull's burst leaves the floor within CAP_CLEAR pixels of the cap's first place on 54.1; those few fly on the next beat, and are few.
      expect(w.fliers.filter((f) => f.after >= far[4]! - 1e-9 && f.after < capAfter - 1e-9 && Math.hypot(f.x - CAP_FROM[0], f.y - CAP_FROM[1]) < CAP_CLEAR).length).toBe(0)
      const heldBack = w.fliers.filter((f) => f.after >= capAfter - 1e-9)
      expect(heldBack.length).toBeGreaterThan(0)
      expect(heldBack.length).toBeLessThan(8)
      expect(capAfter - far[4]!).toBeCloseTo((secondsOf('54.2') - secondsOf('54.1')), 9)
      for (const t of [0, after[1]!]) expect(w.fliers.filter((f) => f.x < 1600 && Math.abs(f.after - t) < 1e-6).length).toBeGreaterThan(40)
      // Not there the frame before it flies; in the old film's own flight twelve frames on; lying where the old film lays it four seconds on.
      const at = (f: (typeof w.fliers)[number]): number[] => piece(f.mesh, f.at)
      const old = (f: (typeof w.fliers)[number]): number[] => piece(olds[mine.indexOf(f.mesh)]!, f.at)
      const groups = [...new Set(w.fliers.map((f) => f.after.toFixed(6)))].map((k) => w.fliers.filter((f) => f.after.toFixed(6) === k))
      for (const g of groups.filter((_, i) => i % 5 === 0)) {
        const t = first + g[0]!.after
        w.pose(wreckStateAt(t - 1 / 120, secondsOf))
        for (const f of g) expect(there(f.mesh.instanceMatrix.array, f.at)).toBe(false)
        w.pose(wreckStateAt(t + 12.2 / 60, secondsOf))
        const flown = g.map(at)
        g.forEach((f, i) => { oldAt(c, f.born + 12); expect(flown[i]).toEqual(old(f)) })
        const s = wreckStateAt(t + 4, secondsOf)
        w.pose(s)
        const lain = g.map(at)
        g.forEach((f, i) => { oldAt(c, Math.max(f.rest, s.floor)); expect(lain[i]).toEqual(old(f)) })
      }
      // The first break throws many at once, high: a fifth of a second after 52.1 over twenty pieces are in the air, some over 150 pixels up.
      w.pose(wreckStateAt(first + 0.2, secondsOf))
      const up = w.fliers.filter((f) => f.after === 0).map((f) => f.mesh.instanceMatrix.array[f.at * 16 + 14]!)
      expect(up.length).toBeGreaterThan(20)
      expect(Math.max(...up)).toBeGreaterThan(150)
    } finally { setFilmFrame(null); w.dispose(); c.dispose() }
  })

  it('moves something of the last beam through bars 52 and 53 and into 54: from 52.1 to 54.3 no half second in which nothing of it moves', () => {
    const w = last()
    try {
      const riders = [...w.rides.flatMap((r) => r.pieces), ...w.fliers]
      const snap = (at: number): string => { w.pose(wreckStateOn(at)); return riders.map((p) => piece(p.mesh, p.at).map((v) => v.toFixed(2)).join(',')).join(';') }
      // The longest run of frames on which none of them moves, from the first break to two beats after the last.
      let run = 0, longest = 0
      for (let n = exact('52.1'); n < exact('54.3'); n += 2) { if (snap(n) === snap(n + 2)) { run += 2; longest = Math.max(longest, run) } else run = 0 }
      expect(longest).toBeLessThanOrEqual(GRID.fps / 2)
      // The hull's burst was in the air, over 20 pixels high, on every frame from a tenth of a second after 54.1 to 54.2: its tall stones were the five that leave the floor by
      // the cap's first place and fly across the cap (the director, 4:30 AM MT, December 4: "If it is one of your slabs, move it off the cap's path"). They fly on 54.2 now.
      // So: from 54.1 to 54.2 the rest of the hull's burst moves on every third frame, and none of the held is there; from a tenth of a second after 54.2 to 54.3 the held
      // are in the air, over 20 pixels high, on every frame.
      const capAfter = secondsOf(CAP_HIT) - secondsOf(BURST_HITS[0])
      const fifth = w.fliers.filter((f) => f.x >= 1600 && f.after >= farAfter()[4]! - 1e-9), held = fifth.filter((f) => f.after >= capAfter - 1e-9), rest = fifth.filter((f) => !held.includes(f))
      expect(held.length).toBeGreaterThan(2)
      expect(rest.length).toBeGreaterThan(2)
      const low = (): string => rest.map((p) => piece(p.mesh, p.at).map((v) => v.toFixed(2)).join(',')).join(';')
      for (let n = Math.ceil(exact('54.1')) + 3; n + 3 < exact('54.2'); n += 3) {
        w.pose(wreckStateOn(n)); const a = low()
        for (const p of held) expect(there(p.mesh.instanceMatrix.array, p.at)).toBe(false)
        w.pose(wreckStateOn(n + 3)); expect(low()).not.toBe(a)
      }
      for (let n = Math.ceil(exact('54.2')) + 6; n < exact('54.3'); n += 3) { w.pose(wreckStateOn(n)); expect(Math.max(...held.map((p) => p.mesh.instanceMatrix.array[p.at * 16 + 14]!))).toBeGreaterThan(20) }
    } finally { setFilmFrame(null); w.dispose() }
  })

  it('is the old wreck itself on the border with the clocks too, and what the first fixed frame has in the air flies into it without a leap', () => {
    const w = last(), c = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' })
    try {
      for (const at of ['52.1', '52.3', '52.4', '54.1', '54.3', '55.3']) w.pose(wreckStateAt(secondsOf(at) + 0.3, secondsOf))
      w.pose(wreckStateAt(secondsOf(BORDER), secondsOf))
      oldAt(c, CUE.WALK)
      expect(all(w.object)).toEqual(all(c.object))
      // On the border four or more of the pieces that ride the border's clock are over 20 pixels up, as the first fixed frame has them.
      expect(w.rides.find((r) => r.index < 0)!.pieces.filter((p) => p.mesh.instanceMatrix.array[p.at * 16 + 14]! > 20).length).toBeGreaterThan(3)
      // The scene's last frame: every piece that rides the border's clock is where the old film has it that many frames before the walk; on every other piece the floor's frame.
      const s = wreckStateOn(GRID.frames - 1)
      expect(s.toBorder).toBeGreaterThan(0)
      expect(s.toBorder).toBeLessThan(2 / GRID.fps)
      w.pose(s)
      const mine = many(w.object), olds = many(c.object)
      const lateRide = w.rides.find((r) => r.index < 0)!
      oldAt(c, CUE.WALK - s.toBorder * 60)
      for (const p of lateRide.pieces) expect(piece(p.mesh, p.at)).toEqual(piece(olds[mine.indexOf(p.mesh)]!, p.at))
      // And each of them leaves the floor inside the last three beats, none before the button drops flat on 55.3 less a quarter beat.
      w.pose(wreckStateAt(secondsOf('55.2+'), secondsOf))
      expect(lateRide.pieces.filter((p) => there(p.mesh.instanceMatrix.array, p.at)).length).toBe(0)
    } finally { setFilmFrame(null); w.dispose(); c.dispose() }
  })

  it('keeps no memory under the last beam either, and bears the dust of each old burst on the floor\'s frame of its new hit', () => {
    const a = last(), b = last(), plain = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' })
    try {
      for (const at of ['52.1', '52.3', '53.2', '54.1', '54.3', '55.3+']) {
        for (const before of [BORDER, '54.4+', '13.3', '52.4', '55.4']) a.pose(wreckStateAt(secondsOf(before) + 0.1, secondsOf))
        a.pose(wreckStateAt(secondsOf(at) + 0.25, secondsOf))
        b.pose(wreckStateAt(secondsOf(at) + 0.25, secondsOf))
        expect(all(a.object)).toEqual(all(b.object))
      }
      const dust = (o: THREE.Object3D): number[] => { const out: number[] = []; o.traverse((x) => { const g = (x as THREE.Mesh).geometry, at = g?.getAttribute?.('aLife'); if (at && at.itemSize === 4 && g.getAttribute('aWay')) for (let i = 0; i < at.count; i++) if (at.getY(i) < 0.5) out.push(at.getX(i)) }); return out }
      const A = dust(plain.object), B = dust(a.object), hits = burstsAt()
      expect(B.length).toBe(A.length)
      // The births lie in a list of 32-bit numbers, and a hit's floor frame is no longer a whole number: each is held to the nearest number such a list can hold.
      let moved = 0
      A.forEach((x, i) => { const n = (BREAKS as readonly number[]).indexOf(x); if (n >= 0) { expect(B[i]).toBeCloseTo(Math.fround(hits[n]!), 4); moved++ } else expect(B[i]).toBe(x) })
      expect(moved).toBeGreaterThanOrEqual(BREAKS.length * 4)
    } finally { setFilmFrame(null); a.dispose(); b.dispose(); plain.dispose() }
  })
})

describe('the cracks of light in the floor', () => {
  const power = CRACK_SETS[0]!, stamp = CRACK_SETS[1]!
  const kit = (): never => { const fake = new THREE.MeshPhysicalMaterial(); return { standing: fake, fallen: fake, broken: fake } as never }
  it('race outward from his crater on the six half beats from 23.3+ to 24.2, and their light is gone by 25.1 for good; the stamp cracks once on 48.1+ and is gone by 48.4', () => {
    expect(power.at).toEqual([275, 517])
    expect(power.hits).toEqual(['23.3+', '23.4', '23.4+', '24.1', '24.1+', '24.2'])
    expect(stamp.at).toEqual([550, 650])
    expect(cracksAt(power, secondsOf('23.3+') - 1 / 120, secondsOf)).toEqual({ reach: 0, glow: 0 })
    power.hits.forEach((at, k) => {
      // Just before a leap they stand where the last leap left them; a fifth of a second after it they have run a sixth further.
      expect(cracksAt(power, secondsOf(at) - 1 / 120, secondsOf).reach).toBeCloseTo(k / 6, 6)
      expect(cracksAt(power, secondsOf(at) + 0.2, secondsOf).reach).toBeCloseTo((k + 1) / 6, 6)
      expect(cracksAt(power, secondsOf(at), secondsOf).glow).toBeCloseTo(1, 6)
    })
    let last = 0, glow = 2
    for (let n = Math.ceil(exact('23.3+')); n < exact('25.1'); n++) {
      const c = cracksAt(power, n / GRID.fps, secondsOf)
      expect(c.reach).toBeGreaterThanOrEqual(last)
      last = c.reach
      if (n > exact('24.2') + 1) { expect(c.glow).toBeLessThan(glow); glow = c.glow }
      expect(c.glow).toBeGreaterThan(0)
    }
    expect(last).toBe(1)
    expect(glow).toBeLessThan(0.02)
    for (const at of ['25.1', '30.1', '52.1', BORDER]) expect(cracksAt(power, secondsOf(at), secondsOf)).toEqual({ reach: 0, glow: 0 })
    expect(cracksAt(stamp, secondsOf('48.1'), secondsOf)).toEqual({ reach: 0, glow: 0 })
    expect(cracksAt(stamp, secondsOf('48.1+') + 0.15, secondsOf).reach).toBe(1)
    expect(cracksAt(stamp, secondsOf('48.2'), secondsOf).glow).toBeGreaterThan(0.2)
    expect(cracksAt(stamp, secondsOf('48.4'), secondsOf)).toEqual({ reach: 0, glow: 0 })
    // The state carries both, and nothing of either at the border.
    expect(wreckStateAt(secondsOf('24.1') + 0.1, secondsOf).cracks.map((c) => c.reach > 0)).toEqual([true, false])
    expect(wreckStateAt(secondsOf('48.2'), secondsOf).cracks.map((c) => c.reach > 0)).toEqual([false, true])
    expect(wreckStateAt(secondsOf(BORDER), secondsOf).cracks).toEqual([{ reach: 0, glow: 0 }, { reach: 0, glow: 0 }])
  })

  it('are laid once from a seed: every line on the page, starting at the rim round its place, the power-up\'s running hundreds of pixels and the stamp\'s short', () => {
    for (const set of CRACK_SETS) {
      const a = makeCracks(set), b = makeCracks(set)
      try {
        expect(a.lines).toEqual(b.lines)
        const mains = a.lines.filter((l) => Math.abs(l.from - set.rim) < 1e-9)
        expect(mains.length).toBe(set.lines)
        for (const l of mains) expect(Math.hypot(l.points[0]![0] - set.at[0], l.points[0]![1] - set.at[1])).toBeCloseTo(set.rim, 6)
        for (const l of a.lines) for (const p of l.points) { expect(p[0]).toBeGreaterThan(12); expect(p[0]).toBeLessThan(1908); expect(p[1]).toBeGreaterThan(12); expect(p[1]).toBeLessThan(1068) }
        // No crack runs further from its place, along itself, than a main crack's most and a side crack's most on its end.
        expect(a.longest).toBeLessThanOrEqual(set.rim + set.far[1] * 1.38 + set.step * 3)
        expect(a.longest).toBeGreaterThan(set.far[0])
        // Hidden until it has run and glows; shown with the reach and the glow it is given.
        expect(a.object.visible).toBe(false)
        a.pose({ reach: 0.5, glow: 0.8 })
        expect(a.object.visible).toBe(true)
        const u = (a.object.material as THREE.ShaderMaterial).uniforms
        expect([u.uReach!.value, u.uGlow!.value]).toEqual([0.5, 0.8])
        a.pose({ reach: 1, glow: 0 })
        expect(a.object.visible).toBe(false)
      } finally { a.dispose(); b.dispose() }
    }
    const far = makeCracks(power)
    try { expect(far.longest).toBeGreaterThan(500) } finally { far.dispose() }
  })

  it('hang in the wreck\'s body in the floor\'s own space and are shown only in their bars', () => {
    const w = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' })
    try {
      expect(w.cracks.length).toBe(CRACK_SETS.length)
      for (const c of w.cracks) expect(c.object.parent).toBe(w.object)
      const shown = (at: string, more = 0): boolean[] => { w.pose(wreckStateAt(secondsOf(at) + more, secondsOf)); return w.cracks.map((c) => c.object.visible) }
      expect(shown('23.2')).toEqual([false, false])
      expect(shown('24.2')).toEqual([true, false])
      expect(shown('25.1')).toEqual([false, false])
      expect(shown('48.1+', 0.1)).toEqual([false, true])
      expect(shown('48.4')).toEqual([false, false])
      expect(shown(BORDER)).toEqual([false, false])
    } finally { setFilmFrame(null); w.dispose() }
  })
})

describe('the beam\'s light on the thrown stone', () => {
  const kit = (): never => { const fake = new THREE.MeshPhysicalMaterial(); return { standing: fake, fallen: fake, broken: fake } as never }
  const keys = (o: THREE.Object3D): string[] => { const out = new Set<string>(); o.traverse((x) => { const m = (x as THREE.Mesh).material; for (const one of Array.isArray(m) ? m : m ? [m] : []) if ((one as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) out.add(one.customProgramCacheKey()) }); return [...out] }
  it('is the old film\'s unless asked, and from the side under the last beam: the thrown stone\'s own stuff alone is changed, under a name of its own', () => {
    const old = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' }), side = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', ...lastBeam() })
    try {
      expect(lastBeam().stone).toBe('side')
      expect(keys(old.object).some((k) => k.includes(STONE_KEY))).toBe(false)
      const lit = keys(old.object).filter((k) => k.includes('wound-beam'))
      expect(lit.length).toBeGreaterThan(0)
      // Every stuff the old film lights by the beam is lit from the side, and no other.
      expect(keys(side.object).filter((k) => k.includes(STONE_KEY)).sort()).toEqual(lit.map((k) => k + STONE_KEY).sort())
      expect(keys(side.object).filter((k) => !k.includes(STONE_KEY)).sort()).toEqual(keys(old.object).filter((k) => !k.includes('wound-beam')).sort())
      // The broken pieces' own stuff: the old film's two lines stand in the old body and in none of the other's.
      const pieces = (o: THREE.Object3D): number => { const out = new Set<THREE.Material>(); o.traverse((x) => { const m = (x as THREE.Mesh).material; for (const one of Array.isArray(m) ? m : m ? [m] : []) if ((one as THREE.ShaderMaterial).isShaderMaterial && PIECE_OLD.every((line) => (one as THREE.ShaderMaterial).fragmentShader.includes(line))) out.add(one) }); return out.size }
      expect(pieces(old.object)).toBeGreaterThan(0)
      expect(pieces(side.object)).toBe(0)
    } finally { setFilmFrame(null); old.dispose(); side.dispose() }
  })
})

describe('the soot and char on the slabs at the last border', () => {
  const kit = (): never => { const fake = new THREE.MeshPhysicalMaterial(); return { standing: fake, fallen: fake, broken: fake } as never }
  // The two mark meshes of each slab, as the old wounds order them (the arena helper, 4:27 AM MT, December 4: render order 45.7 and 45.75 under wounds-slab-N).
  const marks = (o: THREE.Object3D): THREE.Mesh[] => { const l: THREE.Mesh[] = []; o.traverse((x) => { if (Math.abs(x.renderOrder - 45.7) < 1e-6 || Math.abs(x.renderOrder - 45.75) < 1e-6) l.push(x as THREE.Mesh) }); return l }
  const shown = (x: THREE.Object3D): boolean => { for (let p: THREE.Object3D | null = x; p; p = p.parent) if (!p.visible) return false; return true }
  const light = (): number[] => [woundsNow.dim.value, woundsNow.night.value, woundsNow.day.value.x, woundsNow.cool.value, woundsNow.beam.value]
  it('stand on the scene\'s last frame as Thursday\'s walk has them on its first: the same marks, shown, under the same light to a hundredth', () => {
    const w = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', ...lastBeam() }), old = makeFilmWounds(7, kit(), new THREE.Group())
    try {
      // The scene's last acted frame (film 12832) and the old film's first frame of the walk.
      // (film 12832 is the scene's acted frame 5828: the scene's frame n is film 7004 + n)
      const s = wreckStateOn(12832 - 7004)
      expect(secondsOf(BORDER) * GRID.fps - (12832 - 7004)).toBeGreaterThan(0)
      expect(secondsOf(BORDER) * GRID.fps - (12832 - 7004)).toBeLessThan(2)
      expect(CUE.WALK - s.floor).toBeGreaterThan(0)
      expect(CUE.WALK - s.floor).toBeLessThan(0.5)
      w.pose(s)
      const mine = light(), a = marks(w.object)
      setFilmFrame(CUE.WALK); old.pose(null as never, 0, undefined, null)
      const theirs = light(), b = marks(old.object)
      expect(a.length).toBe(18)
      expect(b.length).toBe(18)
      mine.forEach((v, i) => expect(Math.abs(v - theirs[i]!)).toBeLessThan(0.01))
      a.forEach((m, i) => {
        const o = b[i]!
        expect(shown(m)).toBe(true)
        expect(shown(o)).toBe(true)
        expect(m.renderOrder).toBe(o.renderOrder)
        expect((m.material as THREE.ShaderMaterial).fragmentShader).toBe((o.material as THREE.ShaderMaterial).fragmentShader)
        expect((m.material as THREE.ShaderMaterial).blending).toBe((o.material as THREE.ShaderMaterial).blending)
        // The same marks, number for number, but for the births inside the old swept beam (turned round for the left-first sweep): none of those is later than the sweep's end.
        for (const name of Object.keys(o.geometry.attributes)) {
          const x = (m.geometry.getAttribute(name) as THREE.BufferAttribute).array, y = (o.geometry.getAttribute(name) as THREE.BufferAttribute).array
          expect(x.length).toBe(y.length)
          let other = 0, latest = -Infinity
          for (let k = 0; k < x.length; k++) if (x[k] !== y[k]) { other++; latest = Math.max(latest, x[k]!, y[k]!) }
          if (name !== 'aLife') expect(other).toBe(0)
          else expect(latest).toBeLessThan(8200)
        }
      })
    } finally { setFilmFrame(null); w.dispose(); old.dispose() }
  })
})
