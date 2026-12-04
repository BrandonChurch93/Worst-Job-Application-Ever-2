// The wreck's kit for the fight scene: the ledger as data, the layer's state as a plain function of the place in the track, and the body that draws the old wreck from that state.
import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { PILLARS } from '../src/arena/layout'
import { makeFilmWounds } from '../src/arena/wounds'
import { halfAt, landed, paneCuts, pillarCuts } from '../src/arena/wounds/cuts'
import { now as woundsNow } from '../src/arena/wounds/stuff'
import { BREAKS, CUE, cueEnd, filmFrameNow, setFilmFrame } from '../src/boss/film/cues'
import { rigOf } from '../src/boss/film/shots'
import { poseOf } from '../src/boss/finish/camera'
import { GRID, exact } from '../src/scenes/fight/clock'
import { CAP_BEHIND, CAP_CLEAR, CAP_FALL, CAP_FROM, CAP_HIT, CAP_LANDS, DUSK_HIT, DUST_APART, DUST_BY, DUST_LATE, DUST_LESS, DUST_PARTS, DUST_SIZE, DUST_THIN_HIT, KILL_EYES, LOW_HITS, LOW_TALL, LOW_WIDE, MACHINE_CARRY, PART, WRECK_ON, capClear, capLater, burstsAfter, burstsAt, duskFrom, dustThin, farAfter, farAt, killEye, killLow, killMachine, killSees, killSight, lastBeam, parts, wreckRoomIs, wreckShape, wreckStateOn } from '../src/scenes/fight/kit/wreck'
import { BORDER, LEDGER, SETTLED, downAt, eighthOf, gunsAt } from '../src/scenes/fight/kit/wreck-ledger'
import { BURST_HITS, FLOOR_CLOCK, HEAP_HITS, floorClockOrdered, floorFrameAt, packState, unpackState, wreckStateAt } from '../src/scenes/fight/kit/wreck-layer'
import { DUSK_FALLS, PIECE_OLD, STONE_KEY, makeWreckBody } from '../src/scenes/fight/kit/wreck-body'
import { CRACK_SETS, cracksAt, makeCracks } from '../src/scenes/fight/kit/wreck-cracks'

await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())

// Seconds of the scene from the clock folder (the fight helper's), as the kit reads them.
const secondsOf = (at: string): number => exact(at) / GRID.fps
// The frames of a thrown piece's old flight (the body's FLIGHT).
const FLIGHT_LONG = 60
// The four kinds of change under the last beam, all on: the wreck as head ccfa9af0 drew it. Every test of a kind below is made with it; as shipped all four are off.
const ALL_ON = { sight: true, low: true, cap: true, thin: true }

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
  const last = (): ReturnType<typeof makeWreckBody> => makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', ...lastBeam(ALL_ON) })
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
        // A piece kept out of the lens's sight on that frame is not drawn (its own test, below); every other piece of the heap flies as the old film has it.
        const t0 = secondsOf(BURST_HITS[0]), out = new Set(w.hidden.filter((h) => hit + 0.2 - t0 >= h.from && hit + 0.2 - t0 < h.until).map((h) => `${mine.indexOf(h.mesh)}:${h.at}`))
        expect(r.pieces.filter((p) => out.has(`${mine.indexOf(p.mesh)}:${p.at}`)).length).toBeLessThan(r.pieces.length / 2)
        // A piece kept low by the hull on that frame flies as the old film has it, that much lower (its own test, below): fewer than half of any heap.
        const sunk = new Map(w.lowered.filter((h) => hit + 0.2 - t0 >= h.from && hit + 0.2 - t0 < h.until).map((h) => [`${mine.indexOf(h.mesh)}:${h.at}`, h.down] as const))
        expect(r.pieces.filter((p) => sunk.has(`${mine.indexOf(p.mesh)}:${p.at}`)).length).toBeLessThan(r.pieces.length / 2)
        for (const p of r.pieces) if (!out.has(`${mine.indexOf(p.mesh)}:${p.at}`)) {
          const now = piece(p.mesh, p.at), old = piece(olds[mine.indexOf(p.mesh)]!, p.at), drop = sunk.get(`${mine.indexOf(p.mesh)}:${p.at}`)
          if (drop === undefined) expect(now).toEqual(old)
          else { expect(now.filter((_, j) => j < 12 || j === 15)).toEqual(old.filter((_, j) => j < 12 || j === 15)); for (const j of [12, 13, 14]) expect(now[j]! - old[j]!).toBeCloseTo(drop[j - 12]!, 3) }
        }
        // Four seconds on all of it lies: as the old film has it on the frame where all of it lies, or on the floor's own frame when that is later.
        const s = wreckStateAt(hit + 4, secondsOf)
        w.pose(s)
        oldAt(c, Math.max(r.rest, s.floor))
        for (const p of r.pieces) expect(piece(p.mesh, p.at)).toEqual(piece(olds[mine.indexOf(p.mesh)]!, p.at))
      }
    } finally { setFilmFrame(null); w.dispose(); c.dispose() }
  })

  it('throws each piece of the floor on one of the five breaks and none between them: by the machine\'s first place on 52.1, along the torn furrow on 52.4, or on one of the last four at the far end; the few by the cap\'s first place leave it on 54.1 from behind the machine, on a high arc each', () => {
    const w = last(), c = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' })
    try {
      const mine = many(w.object), olds = many(c.object), after = burstsAfter(), far = farAfter(), first = secondsOf(BURST_HITS[0])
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
          // At the far end: on one of the machine's four breaks there (52.4, 53.1, 53.2, the hull on 54.1), no more than three frames after it, and on no other beat.
          const n = far.filter((t) => f.after >= t - 1e-9).pop()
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
      // The cap's way: the pieces of the hull's burst that the old film throws from within CAP_CLEAR pixels of the cap's first place, and only those, leave the floor
      // CAP_BEHIND from their old place, on 54.1 with the rest, each on one arc of its own length; they are few. Every other piece keeps the old flight's sixty frames.
      const lobbed = w.fliers.filter((f) => f.long !== 60)
      expect(lobbed.length).toBeGreaterThan(2)
      expect(lobbed.length).toBeLessThan(8)
      for (const f of w.fliers) expect(f.long !== 60).toBe(f.x >= 1600 && f.after >= far[4]! - 1e-9 && Math.hypot(f.x - (f.long !== 60 ? CAP_BEHIND[0] : 0) - CAP_FROM[0], f.y - (f.long !== 60 ? CAP_BEHIND[1] : 0) - CAP_FROM[1]) < CAP_CLEAR)
      for (const f of lobbed) expect(f.after - far[4]!).toBeLessThan(3.5 / GRID.fps)
      // They leave it 100 pixels behind the machine's last place as the lens of 54.1 sees it (the camera's row FI-09, az -125 degrees: 0.574 right, 0.819 up the page).
      for (const f of lobbed) expect(Math.hypot(f.x - (CAP_FROM[0] + 57.4), f.y - (CAP_FROM[1] - 81.9))).toBeLessThan(12)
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
        g.forEach((f, i) => { if (f.long !== 60) return; oldAt(c, f.born + 12); expect(flown[i]).toEqual(old(f)) })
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
      // The hull's burst keeps its tall stones on the beat: the five that leave the floor by the cap's first place are in the air, the highest over 20 pixels up, on every
      // frame from a tenth of a second after 54.1 to 54.2, and over 100 up on 54.2.
      const fifth = w.fliers.filter((f) => f.x >= 1600 && f.after >= farAfter()[4]! - 1e-9), high = fifth.filter((f) => f.long !== 60)
      expect(high.length).toBe(CAP_LANDS.length)
      const up = (): number[] => high.map((p) => p.mesh.instanceMatrix.array[p.at * 16 + 14]!)
      for (let n = Math.ceil(exact('54.1')) + 6; n < exact('54.2'); n++) { w.pose(wreckStateOn(n)); expect(Math.max(...up())).toBeGreaterThan(20) }
      w.pose(wreckStateOn(Math.ceil(exact('54.2')))); expect(Math.max(...up())).toBeGreaterThan(100)
    } finally { setFilmFrame(null); w.dispose() }
  })

  it('keeps pieces falling through 54.3 and 54.4: the five tall stones of the hull\'s burst come down one by one on 54.3, 54.3+, 54.4, 54.4+ and 55.1 where the old film lays them, no frame of those beats equal to the one before, and none of them in the cap\'s way', () => {
    const w = last(), c = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' })
    try {
      const mine = many(w.object), olds = many(c.object), high = w.fliers.filter((f) => f.long !== 60), t541 = exact('54.1')
      expect(high.length).toBe(CAP_LANDS.length)
      const snap = (n: number): string => { w.pose(wreckStateOn(n)); return high.map((p) => piece(p.mesh, p.at).map((v) => v.toFixed(3)).join(',')).join(';') }
      // No frame of 54.3 and 54.4 equals the one before (the director's polish order 8, point 4).
      let before = snap(Math.ceil(exact('54.3')) - 1)
      for (let n = Math.ceil(exact('54.3')); n < exact('55.1'); n++) { const here = snap(n); expect(here).not.toBe(before); before = here }
      // Each comes down on its own half beat, a different one each, and from there lies where the old film lays it: the same place and turn, to the last number.
      const lands = high.map((f) => f.after * GRID.fps + exact(BURST_HITS[0]) + f.long).sort((a, b) => a - b)
      CAP_LANDS.forEach((at, i) => { expect(lands[i]! - exact(at)).toBeGreaterThanOrEqual(0); expect(lands[i]! - exact(at)).toBeLessThan(5) })
      for (const f of high) {
        const down = Math.round(f.after * GRID.fps + exact(BURST_HITS[0]) + f.long)
        w.pose(wreckStateOn(down - 3)); const air = piece(f.mesh, f.at)
        w.pose(wreckStateOn(down + 2)); const lain = piece(f.mesh, f.at)
        w.pose(wreckStateOn(Math.floor(exact(BORDER)) - 2)); expect(piece(f.mesh, f.at)).toEqual(lain)
        oldAt(c, f.rest); expect(lain).toEqual(piece(olds[mine.indexOf(f.mesh)]!, f.at))
        expect(air).not.toEqual(lain)
      }
      // A stone's own middle in the room (page pixels across and down, true height), through the lean of the old wounds' space.
      const middle = (f: (typeof high)[number]): THREE.Vector3 => {
        if (!f.mesh.geometry.boundingBox) f.mesh.geometry.computeBoundingBox()
        w.object.updateMatrixWorld(true)
        const p = f.mesh.geometry.boundingBox!.getCenter(new THREE.Vector3()).applyMatrix4(new THREE.Matrix4().fromArray(piece(f.mesh, f.at))).applyMatrix4(f.mesh.matrixWorld)
        return new THREE.Vector3(p.x + 960, 540 - p.y, p.z)
      }
      // One arc each under CAP_FALL: half way it is as high as the fall and its length give, and it goes straight across the page, from behind the machine to where it lies.
      for (const f of high) {
        const frames = f.long, go = Math.round(f.after * GRID.fps + exact(BURST_HITS[0]))
        w.pose(wreckStateOn(go)); const a = middle(f)
        w.pose(wreckStateOn(go + frames + 1)); const b = middle(f)
        w.pose(wreckStateOn(go + Math.round(frames / 2))); const m = middle(f)
        expect(Math.hypot(a.x - (CAP_FROM[0] + 57.4), a.y - (CAP_FROM[1] - 81.9))).toBeLessThan(20)
        expect(m.z).toBeGreaterThan(CAP_FALL * (frames - 1) * (frames - 1) / 8 - 40)
        expect(m.z).toBeLessThan(CAP_FALL * frames * frames / 8 + 40)
        expect(Math.hypot(m.x - (a.x + b.x) / 2, m.y - (a.y + b.y) / 2)).toBeLessThan(8)
      }
      // The cap's way (the boss's table of record, STATED 4:46 AM MT: straight in time from (1800,481) on 54.1 to (1180,606) on 55.1, its height 68 and an arc of 300 over
      // it; lying flat about 192 long and 73 short): on no frame is the middle of one of the five inside the cap's own box, 100 pixels thick about its height.
      for (let n = Math.ceil(t541); n < exact('55.1'); n++) {
        w.pose(wreckStateOn(n))
        const u = (n - t541) / (exact('55.1') - t541), cx = 1800 + (1180 - 1800) * u, cy = 481 + (606 - 481) * u, cz = 68 + 4 * u * (1 - u) * 300
        for (const f of high) {
          if (!there(f.mesh.instanceMatrix.array, f.at)) continue
          const m = middle(f)
          expect(Math.abs(m.x - cx) < 96 && Math.abs(m.y - cy) < 36.5 && Math.abs(m.z - cz) < 50).toBe(false)
        }
      }
    } finally { setFilmFrame(null); w.dispose(); c.dispose() }
  })

  it('keeps f4c0423c\'s way aside, selectable and off: asked for by name, the same five fly one beat after the hull\'s burst on the old film\'s own way, and none of them is there before', () => {
    const w = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', ...lastBeam(ALL_ON), cap: capLater() })
    try {
      const capAfter = secondsOf(CAP_HIT) - secondsOf(BURST_HITS[0]), far = farAfter()
      expect(capAfter - far[4]!).toBeCloseTo(secondsOf('54.2') - secondsOf('54.1'), 9)
      expect(w.fliers.every((f) => f.long === 60)).toBe(true)
      const held = w.fliers.filter((f) => f.after >= capAfter - 1e-9)
      expect(held.length).toBe(CAP_LANDS.length)
      for (const f of held) { expect(Math.hypot(f.x - CAP_FROM[0], f.y - CAP_FROM[1])).toBeLessThan(CAP_CLEAR); expect(f.after - capAfter).toBeLessThan(3.5 / GRID.fps) }
      expect(w.fliers.filter((f) => f.x >= 1600 && f.after >= far[4]! - 1e-9 && f.after < capAfter - 1e-9 && Math.hypot(f.x - CAP_FROM[0], f.y - CAP_FROM[1]) < CAP_CLEAR).length).toBe(0)
      for (let n = Math.ceil(exact('54.1')) + 3; n + 3 < exact('54.2'); n += 3) { w.pose(wreckStateOn(n)); for (const p of held) expect(there(p.mesh.instanceMatrix.array, p.at)).toBe(false) }
      for (let n = Math.ceil(exact('54.2')) + 6; n < exact('54.3'); n += 3) { w.pose(wreckStateOn(n)); expect(Math.max(...held.map((p) => p.mesh.instanceMatrix.array[p.at * 16 + 14]!))).toBeGreaterThan(20) }
    } finally { setFilmFrame(null); w.dispose() }
  })

  it('gives the broken pieces the dusk from 23.1 when asked: never lighter than the old film, as dark as its dusk before 23.3+, and the old film\'s own light to the last number before 23.1 and from the frame the old dusk has fallen', () => {
    const w = last(), c = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', ...lastBeam(ALL_ON), dusk: null })
    try {
      const dims = (o: THREE.Object3D): { value: number }[] => { const out = new Set<{ value: number }>(); o.traverse((x) => { const m = (x as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m?.isShaderMaterial && m.uniforms.uKey) out.add(m.uniforms.uDim as { value: number }) }); return [...out] }
      const own = dims(w.object), old = dims(c.object)
      // The pieces of the body that asks read a number of their own; without the ask they read the old film's one number, as every other wound of both bodies does.
      expect(own.length).toBe(1)
      expect(own[0]).not.toBe(woundsNow.dim)
      expect(old.length).toBe(1)
      expect(old[0]).toBe(woundsNow.dim)
      // The ask changes the pieces' light and nothing else: on every frame looked at, each piece of both bodies stands in the same place, to the last number, and the
      // old film's own light is left as the old film has it.
      const sum = (o: THREE.Object3D): string => many(o).map((m) => Array.from(m.instanceMatrix.array as Float32Array).reduce((t, v, k) => t + v * ((k % 7) + 1), 0).toFixed(3)).join(',')
      const at = (n: number): { mine: number; film: number } => {
        const s = wreckStateOn(n)
        c.pose(s); const film = woundsNow.dim.value, places = sum(c.object)
        w.pose(s)
        expect(woundsNow.dim.value).toBe(film)
        expect(sum(w.object)).toBe(places)
        return { mine: own[0]!.value, film }
      }
      const from = Math.ceil(exact(DUSK_HIT))
      // The floor's clock reaches the old power-up on 23.3+ and the old dusk has fallen DUSK_FALLS old frames on, before 24.1: from that frame nothing is changed.
      expect(wreckStateOn(Math.floor(exact('23.3+'))).floor).toBeLessThan(CUE.POWERUP + 1)
      let fallen = from
      while (wreckStateOn(fallen).floor < CUE.POWERUP + DUSK_FALLS) fallen++
      expect(fallen).toBeLessThan(exact('24.1'))
      expect(fallen).toBeGreaterThan(exact('23.4'))
      // Before 23.1 and from there on: the old film's light, the very number.
      for (let n = Math.ceil(exact('5.1')); n < from; n += 37) { const a = at(n); expect(a.mine).toBe(a.film) }
      { const a = at(from - 1); expect(a.mine).toBe(a.film) }
      for (let n = fallen; n < exact(BORDER) + 4; n += n < exact('24.3') ? 1 : 41) { const a = at(n); expect(a.mine).toBe(a.film) }
      // Between: never lighter than the old film, never lighter than the frame before, and at the dusk's own dark from 23.3, two beats after 23.1, while the old film's room is still light until 23.3+.
      const dark = at(Math.ceil(exact('24.1'))).film
      let before = at(from - 1).mine
      for (let n = from; n < fallen; n++) {
        const a = at(n)
        expect(a.mine).toBeLessThanOrEqual(a.film)
        expect(a.mine).toBeLessThanOrEqual(before + 1e-12)
        if (n >= exact('23.3')) expect(a.mine).toBeCloseTo(dark, 9)
        before = a.mine
      }
      expect(at(from - 1).film).toBeGreaterThan(2.5 * dark)
      expect(at(Math.ceil(exact('23.3'))).film).toBeGreaterThan(2.5 * dark)
      expect(at(Math.ceil(exact('23.3'))).mine).toBeCloseTo(dark, 9)
      expect(at(from + 8).mine).toBeLessThan(at(from + 8).film)
    } finally { setFilmFrame(null); w.dispose(); c.dispose() }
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

  it('keeps no memory under the last beam either, and bears the dust of each old burst on the floor\'s frame of the hit its stones fly on there', () => {
    const a = last(), b = last(), plain = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' }), whole = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', ...lastBeam(ALL_ON), dust: null })
    try {
      for (const at of ['52.1', '52.3', '53.2', '54.1', '54.3', '55.3+']) {
        for (const before of [BORDER, '54.4+', '13.3', '52.4', '55.4']) a.pose(wreckStateAt(secondsOf(before) + 0.1, secondsOf))
        a.pose(wreckStateAt(secondsOf(at) + 0.25, secondsOf))
        b.pose(wreckStateAt(secondsOf(at) + 0.25, secondsOf))
        expect(all(a.object)).toEqual(all(b.object))
      }
      // The old puffs of each dust shape lie first in its lists, as many as the plain body's shape holds; the smaller parts a split puff is drawn as lie after them
      // and are held by the test of the thinned dust.
      const puffs = (o: THREE.Object3D): number[] => { const out: number[] = []; o.traverse((x) => { const g = (x as THREE.Mesh).geometry, at = g?.getAttribute?.('aLife'); if (at && at.itemSize === 4 && g.getAttribute('aWay')) out.push(at.count) }); return out }
      const olds = puffs(plain.object)
      expect(puffs(a.object).length).toBe(olds.length)
      puffs(a.object).forEach((n, k) => expect(n).toBeGreaterThanOrEqual(olds[k]!))
      expect(puffs(whole.object)).toEqual(olds)
      const dust = (o: THREE.Object3D): number[] => { const out: number[] = []; let k = 0; o.traverse((x) => { const g = (x as THREE.Mesh).geometry, at = g?.getAttribute?.('aLife'); if (at && at.itemSize === 4 && g.getAttribute('aWay')) { for (let i = 0; i < olds[k]!; i++) if (at.getY(i) < 0.5) out.push(at.getX(i)); k++ } }); return out }
      const place = (o: THREE.Object3D): number[][] => { const out: number[][] = []; let k = 0; o.traverse((x) => { const g = (x as THREE.Mesh).geometry, at = g?.getAttribute?.('aLife'), p = g?.getAttribute?.('aAt'); if (at && at.itemSize === 4 && g.getAttribute('aWay')) { for (let i = 0; i < olds[k]!; i++) if (at.getY(i) < 0.5) out.push([p.getX(i) + 960, 540 - p.getY(i)]); k++ } }); return out }
      const A = dust(plain.object), B = dust(a.object), W = dust(whole.object), P = place(a.object), hits = burstsAt(), far = farAt()
      expect(B.length).toBe(A.length)
      expect(W.length).toBe(A.length)
      expect(P.length).toBe(A.length)
      const dx = MACHINE_CARRY.to[0] - MACHINE_CARRY.from[0], dy = MACHINE_CARRY.to[1] - MACHINE_CARRY.from[1]
      const along = (x: number, y: number): number => Math.min(1, Math.max(0, ((x - MACHINE_CARRY.from[0]) * dx + (y - MACHINE_CARRY.from[1]) * dy) / (dx * dx + dy * dy)))
      // The births lie in a list of 32-bit numbers, and a hit's floor frame is no longer a whole number: each is held to the nearest number such a list can hold.
      // By its place: left of 1600 on 52.1 within the first quarter of the machine's way and on 52.4 further along; from 1600 on, on the far hit of its old burst: the rule of
      // the thrown stones. Without the option: each on its old burst's own new hit, wherever it lies.
      let moved = 0
      const on = new Set<number>()
      A.forEach((x, i) => {
        const n = (BREAKS as readonly number[]).indexOf(x)
        if (n < 0) { expect(B[i]).toBe(x); expect(W[i]).toBe(x); return }
        const [px, py] = P[i]!
        const want = px! < 1600 ? hits[along(px!, py!) < 0.25 ? 0 : 1]! : far[n]!
        expect(B[i]).toBeCloseTo(Math.fround(want), 4)
        expect(W[i]).toBeCloseTo(Math.fround(hits[n]!), 4)
        on.add(Math.fround(want)); moved++
      })
      expect(moved).toBeGreaterThanOrEqual(BREAKS.length * 4)
      // No puff of an old burst is born on a frame that is not the floor's frame of one of the five hits.
      for (const f of on) expect(hits.some((h) => Math.abs(Math.fround(h) - f) < 1e-3)).toBe(true)
      expect(far.every((f, i) => f === floorFrameAt(secondsOf(['52.4', '53.1', '53.2', '53.2', '54.1'][i]!), secondsOf))).toBe(true)
    } finally { setFilmFrame(null); a.dispose(); b.dispose(); plain.dispose(); whole.dispose() }
  })

  it('thins the dust born from 53.3 on, to half the width and three tenths of the strength, with the smoke and every earlier puff as the old film has them; a body made without it is not touched', () => {
    const thick = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', ...lastBeam(ALL_ON), dust: { far: farAt() } }), thin = last(), plain = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' })
    try {
      const from = dustThin().from
      expect(from).toBeCloseTo(floorFrameAt(secondsOf(DUST_THIN_HIT), secondsOf), 6)
      expect(from).toBeGreaterThan(BREAKS[0]!)
      expect(from).toBeLessThan(BREAKS[BREAKS.length - 1]!)
      expect(DUST_BY).toBeGreaterThan(0)
      expect(DUST_BY).toBeLessThanOrEqual(0.35)
      expect(DUST_SIZE).toBeLessThanOrEqual(0.5)
      const puffs = (o: THREE.Object3D): number[][] => { const out: number[][] = []; o.traverse((x) => { const g = (x as THREE.Mesh).geometry, at = g?.getAttribute?.('aLife'), p = g?.getAttribute?.('aAt'); if (at && at.itemSize === 4 && g.getAttribute('aWay')) for (let i = 0; i < at.count; i++) out.push([at.getX(i), at.getY(i), at.getZ(i), at.getW(i), p.getX(i) + 960, 540 - p.getY(i), p.getZ(i), p.getW(i)]) }); return out }
      const shaders = (o: THREE.Object3D): string[] => { const out = new Set<string>(); o.traverse((x) => { const m = (x as THREE.Mesh).material as THREE.ShaderMaterial | undefined, g = (x as THREE.Mesh).geometry; if (m?.isShaderMaterial && g?.getAttribute?.('aWay')) out.add(m.vertexShader) }); return [...out] }
      // Every puff of the old film stands first in its own shape, in its old order; the parts split off the thinned ones come after them there (counted below).
      const sets = (o: THREE.Object3D): number[] => { const out: number[] = []; o.traverse((x) => { const g = (x as THREE.Mesh).geometry, at = g?.getAttribute?.('aLife'); if (at && at.itemSize === 4 && g.getAttribute('aWay')) out.push(at.count) }); return out }
      const sizeA = sets(thick.object), sizeB = sets(thin.object), allB = puffs(thin.object)
      expect(sizeB.length).toBe(sizeA.length)
      const A = puffs(thick.object), B: number[][] = [], parts: number[][] = []
      { let at = 0; sizeB.forEach((n, k) => { B.push(...allB.slice(at, at + sizeA[k]!)); parts.push(...allB.slice(at + sizeA[k]!, at + n)); at += n }) }
      expect(B.length).toBe(A.length)
      let thinned = 0, byCap = 0, byHim = 0, smoke = 0, early = 0
      A.forEach((a, i) => {
        const b = B[i]!
        // Its birth, its seed, its reach and its place are never changed.
        expect([b[0], b[2], b[3], b[4], b[5], b[6]]).toEqual([a[0], a[2], a[3], a[4], a[5], a[6]])
        if (a[1]! >= 0.5) { smoke++; expect(b).toEqual(a); return }
        expect(a[1]).toBe(0)
        if (a[0]! < from) { early++; expect(b).toEqual(a); return }
        thinned++
        expect(b[1]).toBeCloseTo((1 - DUST_BY) / 2, 6)
        expect(b[1]).toBeLessThan(0.5)
        expect(b[7]).toBeCloseTo(a[7]! * DUST_SIZE, 4)
        if (Math.hypot(a[4]! - CAP_FROM[0], a[5]! - CAP_FROM[1]) < 260) byCap++
        if (Math.hypot(a[4]! - 760, a[5]! - 680) < 160) byHim++
      })
      // The puffs of the fifth break by the machine's last place, and the ones in front of him, are among the thinned; smoke and earlier dust exist and are whole.
      expect(byCap).toBeGreaterThanOrEqual(5)
      expect(byHim).toBeGreaterThanOrEqual(5)
      expect(smoke).toBeGreaterThan(0)
      expect(early).toBeGreaterThan(thinned)
      // EACH THINNED PUFF AS THREE SMALLER ONES SET APART: beside each, DUST_PARTS - 1 more, and none beside any other puff. Each part is DUST_LESS times as wide as the one
      // before it, DUST_APART of that one's width from it, DUST_LATE frames later, as thin as the first, and it is dust, not smoke.
      expect(DUST_PARTS).toBe(3)
      expect(parts.length).toBe(thinned * (DUST_PARTS - 1))
      const first = A.map((_, i) => i).filter((i) => A[i]![1]! < 0.5 && A[i]![0]! >= from)
      expect(first.length).toBe(thinned)
      first.forEach((i, n) => {
        let before = B[i]!
        for (let k = 1; k < DUST_PARTS; k++) {
          const part = parts[n * (DUST_PARTS - 1) + k - 1]!
          expect(part[0]).toBeCloseTo(B[i]![0]! + k * DUST_LATE, 4)
          expect(part[1]).toBeCloseTo(B[i]![1]!, 6)
          expect(part[3]).toBeCloseTo(B[i]![3]!, 4)
          expect(part[6]).toBeCloseTo(B[i]![6]!, 4)
          expect(part[7]).toBeCloseTo(before[7]! * DUST_LESS, 3)
          expect(Math.hypot(part[4]! - before[4]!, part[5]! - before[5]!)).toBeCloseTo(before[7]! * DUST_APART, 2)
          expect(part[2]).not.toBe(B[i]![2])
          before = part
        }
      })
      expect(puffs(thick.object).length).toBe(puffs(plain.object).length)
      // The strength is read by the thinned body's own stuff only: the other bodies, made before and after it, keep the old film's line.
      const line = 'a = 0.55 * pow( max( 0.0, 1.0 - age / 1.6 ), 1.6 );', own = 'a = 0.55 * ( 1.0 - 2.0 * aLife.y ) * pow( max( 0.0, 1.0 - age / 1.6 ), 1.6 );'
      expect(shaders(thin.object).length).toBeGreaterThan(0)
      for (const s of shaders(thin.object)) { expect(s.includes(own)).toBe(true); expect(s.includes(line)).toBe(false) }
      for (const o of [thick, plain]) { expect(shaders(o.object).length).toBeGreaterThan(0); for (const s of shaders(o.object)) { expect(s.includes(line)).toBe(true); expect(s.includes('aLife.y )')).toBe(false) } }
      // The old film's own dust: no second number but 0 or 1 in a body made without the option.
      for (const a of puffs(plain.object)) expect(a[1] === 0 || a[1] === 1).toBe(true)
      expect(() => makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', ...lastBeam(ALL_ON), dust: { far: farAt(), thin: { from, by: 0, size: 0.5 } } })).toThrow()
    } finally { thick.dispose(); thin.dispose(); plain.dispose() }
  })

  it('keeps the lens\'s sight on the kill clear: a large piece of the wreck that stands in it on a frame of the camera\'s five views, 52.1 to 54.2, is not drawn while that lens holds, and every other piece on every frame is as it was', () => {
    const open = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', ...lastBeam(ALL_ON), sight: null }), clear = last()
    try {
      // Each eye where the camera's own rig puts it: the old film's rigOf and poseOf, called with the row as the camera's heads a4eba4e9 and 21199c76 (53.1 to 53.2) write it.
      for (const r of KILL_EYES) {
        const e = poseOf(rigOf({ on: 'arena', at: r.at, az: r.az, el: r.el, lift: r.lift, tall: r.tall, fov: r.fov, open: 0 }, [0, 0, 0], [0, 0, 0])).eye, mine = killEye(r)
        expect(Math.abs(mine[0] - (e[0] + 960))).toBeLessThan(0.01)
        expect(Math.abs(mine[1] - (540 - e[1]))).toBeLessThan(0.01)
        expect(Math.abs(mine[2] - e[2])).toBeLessThan(0.01)
        // The place the lens looks at is in the middle of its own picture, and a place behind the eye is not in it.
        expect(killSees(r, [r.at[0], r.at[1], r.lift])).toBe(true)
        expect(killSees(r, [2 * mine[0] - r.at[0], 2 * mine[1] - r.at[1], 2 * mine[2] - r.lift])).toBe(false)
      }
      expect(killMachine(exact('52.1'))).toEqual([870, 665])
      expect(killMachine(exact('53.2') + 1)).toEqual([1770, 487])
      expect(killMachine(exact('54.1') + 1)).toEqual([1800, 481])
      // One line of sight a frame through the camera's five views of the kill, 52.1 to 54.2, cut to cut.
      expect(KILL_EYES.map((r) => [...r.shot])).toEqual([['52.1', '52.4'], ['52.4', '53.1'], ['53.1', '53.2'], ['53.2', '53.3'], ['53.3', '54.2']])
      const sight = killSight(), t0 = secondsOf(BURST_HITS[0]), holds = KILL_EYES.map((r) => [secondsOf(r.shot[0]) - t0, secondsOf(r.shot[1]) - t0])
      expect(sight.lines.length).toBe(KILL_EYES.reduce((t, r) => t + Math.ceil(exact(r.shot[1])) - Math.ceil(exact(r.shot[0])), 0))
      expect(sight.lines.every((l) => l.to.length >= 1 && l.core <= 2 && l.round.length === l.to.length)).toBe(true)
      console.log(`EYES: ${KILL_EYES.map((r, k) => { const mine = sight.lines.filter((l) => l.from === holds[k]![0]); return `${r.shot.join(' to ')}: eye page (${killEye(r).map((v) => v.toFixed(0)).join(', ')}), ${mine.length} lines, places seen ${Math.min(...mine.map((l) => l.to.length))} to ${Math.max(...mine.map((l) => l.to.length))}, core ${Math.min(...mine.map((l) => l.core))} to ${Math.max(...mine.map((l) => l.core))}, he in it ${killSees(r, [515, 650, 150])}, the machine in it first ${killSees(r, [...killMachine(Math.ceil(exact(r.shot[0]))), 68])} last ${killSees(r, [...killMachine(Math.ceil(exact(r.shot[1])) - 1), 68])}` }).join('; ')}`)
      expect(open.hidden.length).toBe(0)
      const hid = clear.hidden
      const a = many(open.object), b = many(clear.object), where = new Map(b.map((m, n) => [m, n] as const))
      expect(b.length).toBe(a.length)
      console.log(`SIGHT: ${hid.length} pieces kept out of the lens's sight: ${hid.map((h) => `mesh ${where.get(h.mesh)} ${h.mesh.parent?.name} #${h.at} ${h.from.toFixed(3)}-${h.until.toFixed(3)} s, reach ${h.reach.toFixed(0)}, first found at page (${h.x.toFixed(0)},${h.y.toFixed(0)}) ${h.up.toFixed(0)} up`).join('; ')}`)
      // Some, and few for five views: the bursts keep their stones.
      expect(hid.length).toBeGreaterThan(0)
      expect(hid.length).toBeLessThanOrEqual(40)
      for (const h of hid) { expect(holds).toContainEqual([h.from, h.until]); expect(h.reach).toBeGreaterThanOrEqual(sight.least) }
      let gone = 0
      for (const at of ['51.4', '52.1', '52.2', '52.3', '52.4', '52.4+', '53.1', '53.1+', '53.2', '53.2+', '53.3', '53.3+', '54.1', '54.1+', '54.2', '54.3', '55.1']) for (const more of [0.02, 0.2]) {
        const sec = secondsOf(at) + more, s = wreckStateAt(sec, secondsOf)
        open.pose(s); clear.pose(s)
        const out = new Set(hid.filter((h) => sec - t0 >= h.from && sec - t0 < h.until).map((h) => `${where.get(h.mesh)}:${h.at}`))
        gone += out.size
        b.forEach((m, n) => {
          const x = a[n]!.instanceMatrix.array, y = m.instanceMatrix.array
          for (let i = 0; i < m.count; i++) {
            // While its lens holds: nothing of it. Every other piece, and it on every other frame: the same as in the body made without the sight.
            if (out.has(`${n}:${i}`)) { for (const k of [0, 1, 2, 4, 5, 6, 8, 9, 10]) if (y[i * 16 + k] !== 0) throw new Error(`a hidden piece is drawn: mesh ${n} #${i} at ${at} + ${more}`) }
            else for (let j = 0; j < 16; j++) if (x[i * 16 + j] !== y[i * 16 + j]) throw new Error(`a piece differs: mesh ${n} #${i} at ${at} + ${more}`)
          }
        })
      }
      expect(gone).toBeGreaterThan(0)
    } finally { open.dispose(); clear.dispose() }
  })

  it('keeps the rubble by the hull low from 52.4 to the cut of 54.2: a piece at rest within one machine\'s width of the hull stands no higher than LOW_TALL, sunk straight down and not otherwise changed; what flies, and every piece on every other frame, is as it was', () => {
    const high = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', ...lastBeam(ALL_ON), low: null }), flat = last()
    try {
      const low = killLow(), t0 = secondsOf(BURST_HITS[0])
      expect([...LOW_HITS]).toEqual(['52.4', '54.2'])
      expect(low.from).toBeCloseTo(secondsOf('52.4') - t0, 9)
      expect(low.until).toBeCloseTo(secondsOf('54.2') - t0, 9)
      expect(low.lines.length).toBe(Math.ceil(exact('54.2')) - Math.ceil(exact('52.4')))
      // The hull's place on every frame of it is the far end's: the machine has been carried there.
      for (const l of low.lines) expect(Math.hypot(l.at[0] - 1800, l.at[1] - 481)).toBeLessThanOrEqual(102)
      expect(high.lowered.length).toBe(0)
      const sunk = flat.lowered
      const a = many(high.object), b = many(flat.object), where = new Map(b.map((m, n) => [m, n] as const))
      expect(b.length).toBe(a.length)
      console.log(`LOW: ${sunk.length} pieces kept low by the hull: ${sunk.map((h) => `mesh ${where.get(h.mesh)} ${h.mesh.parent?.name} #${h.at} at page (${h.x.toFixed(0)},${h.y.toFixed(0)}), top ${h.top.toFixed(0)}, sunk ${h.drop.toFixed(0)}`).join('; ')}`)
      // Some, and no more than the far end holds; each stood over LOW_TALL within LOW_WIDE of the hull, and is sunk by what it stood over it.
      expect(sunk.length).toBeGreaterThan(0)
      expect(sunk.length).toBeLessThanOrEqual(150)
      for (const h of sunk) {
        expect(h.top).toBeGreaterThan(LOW_TALL)
        expect(h.drop).toBeCloseTo(h.top - LOW_TALL, 6)
        // Down, in its mesh's own space: by its drop where the slab under it lies flat, by a little more where that slab leans, and never upward.
        expect(Math.hypot(...h.down)).toBeGreaterThan(h.drop * 0.99)
        expect(Math.hypot(...h.down)).toBeLessThan(h.drop * 1.5 + 1)
        expect(h.down[2]).toBeLessThan(0)
        expect(Math.hypot(h.x - 1750, h.y - 491)).toBeLessThan(LOW_WIDE + 50)
        expect([h.from, h.until]).toEqual([low.from, low.until])
      }
      // No thrown piece of the five breaks' bursts flies lower for it unless it comes to stand there: the bursts keep their stones (counted).
      const keys = new Set(sunk.map((h) => `${where.get(h.mesh)}:${h.at}`)), fly = flat.fliers.filter((f) => keys.has(`${where.get(f.mesh)}:${f.at}`)).length
      console.log(`LOW: ${fly} of ${flat.fliers.length} thrown pieces among them`)
      expect(fly).toBeLessThan(flat.fliers.length / 10)
      let low2 = 0
      for (const at of ['51.4', '52.1', '52.3', '52.4', '52.4+', '53.1', '53.1+', '53.2', '53.2+', '53.3', '53.3+', '54.1', '54.1+', '54.2', '54.3', '55.1']) for (const more of [0.02, 0.2]) {
        const sec = secondsOf(at) + more, s = wreckStateAt(sec, secondsOf), on = sec - t0 >= low.from && sec - t0 < low.until
        high.pose(s); flat.pose(s)
        b.forEach((m, n) => {
          const x = a[n]!.instanceMatrix.array, y = m.instanceMatrix.array
          for (let i = 0; i < m.count; i++) {
            const h = on && keys.has(`${n}:${i}`) ? sunk.find((q) => q.mesh === m && q.at === i)! : null
            if (h && there(x, i)) {
              // In the stretch: where it is drawn, the same turn and size, and its place lower by its drop and no other way.
              for (let j = 0; j < 16; j++) if (j < 12 || j === 15) { if (x[i * 16 + j] !== y[i * 16 + j]) throw new Error(`a piece kept low is turned: mesh ${n} #${i} at ${at} + ${more}`) }
              if ([12, 13, 14].some((j) => Math.abs(y[i * 16 + j]! - x[i * 16 + j]! - h.down[j - 12]!) > 1e-3)) throw new Error(`a piece kept low is not sunk by its drop: mesh ${n} #${i} at ${at} + ${more}: ${[12, 13, 14].map((j) => (y[i * 16 + j]! - x[i * 16 + j]!).toFixed(3)).join(', ')} against ${h.drop.toFixed(3)}, down ${h.down.map((v) => v.toFixed(3)).join(', ')}, flier ${flat.fliers.some((f) => f.mesh === m && f.at === i)}, ride ${flat.rides.filter((r) => r.pieces.some((q) => q.mesh === m && q.at === i)).map((r) => `${r.heap ? 'heap' : 'burst'} ${r.index}`).join('/')}, high at ${[12, 13, 14].map((j) => x[i * 16 + j]!.toFixed(2)).join(', ')}`)
              low2++
            } else if (!flat.hidden.some((q) => q.mesh === m && q.at === i) && !high.hidden.some((q) => q.mesh === a[n] && q.at === i)) for (let j = 0; j < 16; j++) if (x[i * 16 + j] !== y[i * 16 + j]) throw new Error(`a piece differs: mesh ${n} #${i} at ${at} + ${more}`)
          }
        })
      }
      expect(low2).toBeGreaterThan(0)
      // Kept low, fewer pieces stand in the lens's way: the sight hides no more than it did.
      console.log(`LOW: the sight hides ${flat.hidden.length} with the rubble kept low, ${high.hidden.length} without`)
      expect(flat.hidden.length).toBeLessThanOrEqual(high.hidden.length)
    } finally { high.dispose(); flat.dispose() }
  })

  it('leaves a fallen pillar\'s stump out while the room has faded that pillar out of the lens\'s way, and draws it when the room hands no list', () => {
    const slabs = Array.from({ length: 9 }, () => new THREE.Matrix4())
    const maker = parts[PART]!
    const stumps = (o: THREE.Object3D): number => { let n = 0; o.traverse((x) => { if (x.children.length === 2 && Math.abs(x.position.x - (563 - 960)) < 1e-6 && Math.abs(x.position.y - (540 - 925)) < 1e-6) { let on = true; for (let p: THREE.Object3D | null = x; p; p = p.parent) if (!p.visible) on = false; if (on) n++ } }); return n }
    let o: THREE.Object3D | null = null, faded: Record<string, number> | null = null
    try {
      wreckRoomIs(() => ({ kit: kit(), slabs, faded }))
      o = maker.make(wreckShape(0), {} as never)
      // Pillar 3 falls on 37.2: on 55.1 its stump lies in the end eye's way.
      maker.pose!(o, wreckShape(exact('55.1')), {} as never)
      const whole = stumps(o)
      expect(whole).toBeGreaterThan(0)
      faded = { 'pillar.3': 1 }
      maker.pose!(o, wreckShape(exact('55.1')), {} as never)
      expect(stumps(o)).toBe(0)
      // Another pillar faded: pillar 3's stump is drawn. And with no list again: drawn.
      faded = { 'pillar.7': 1 }
      maker.pose!(o, wreckShape(exact('55.1')), {} as never)
      expect(stumps(o)).toBe(whole)
      faded = null
      maker.pose!(o, wreckShape(exact('55.1')), {} as never)
      expect(stumps(o)).toBe(whole)
    } finally { wreckRoomIs(null); setFilmFrame(null); if (o) maker.drop?.(o) }
  })
  it('keeps the four kinds of change under the last beam each behind a switch of its own, all four off as shipped: off, no piece is kept out or sunk, the last spray leaves the floor where and as the old film throws it and the dust is the old film\'s; each alone on does its own kind and touches nothing else; all four on is the body head ccfa9af0 made', () => {
    const OFF = { sight: false, low: false, cap: false, thin: false }, kinds = ['sight', 'low', 'cap', 'thin'] as const
    // As shipped: all four off.
    expect(WRECK_ON).toEqual(OFF)
    const off = lastBeam(OFF), on = lastBeam(ALL_ON)
    expect(lastBeam()).toEqual(off)
    expect([off.sight, off.low, off.cap, off.dust.thin]).toEqual([null, null, null, null])
    // All four on: what the last beam was before the switches, field by field.
    expect(on).toEqual({ burstsAt: burstsAt(), after: burstsAfter(), far: farAfter(), carry: MACHINE_CARRY, stone: 'side', cap: capClear(), dust: { far: farAt(), thin: dustThin() }, dusk: duskFrom(), sight: killSight(), low: killLow() })
    // Nothing else of the last beam hangs on a switch.
    for (const k of ['burstsAt', 'after', 'far', 'carry', 'stone', 'dusk'] as const) expect(off[k]).toEqual(on[k])
    expect(off.dust.far).toEqual(on.dust.far)
    // Each alone on gives its own field and no other.
    for (const k of kinds) { const one = lastBeam({ ...OFF, [k]: true }); expect([one.sight !== null, one.low !== null, one.cap !== null, one.dust.thin !== null]).toEqual(kinds.map((x) => x === k)) }
    const make = (o: typeof OFF): ReturnType<typeof makeWreckBody> => makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', ...lastBeam(o) })
    const none = make(OFF), all = make(ALL_ON), alone = kinds.map((k) => make({ ...OFF, [k]: true })), plain = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' })
    try {
      const lobbed = (w: typeof none): typeof none.fliers => w.fliers.filter((f) => f.long !== FLIGHT_LONG)
      // The dust: how many puffs, and how many of them thinned (a whole puff of dust has 0 in the second number of its life, a puff of smoke 1).
      const dust = (o: THREE.Object3D): [number, number] => { let n = 0, thin = 0; o.traverse((x) => { const g = (x as THREE.Mesh).geometry, at = g?.getAttribute?.('aLife'); if (at && at.itemSize === 4 && g.getAttribute('aWay')) for (let i = 0; i < at.count; i++) { n++; const y = at.getY(i); if (y !== 0 && y !== 1) thin++ } }); return [n, thin] }
      const count = (w: typeof none): number[] => [w.hidden.length, w.lowered.length, lobbed(w).length, dust(w.object)[1]]
      // OFF: none kept out, none sunk, no stone on an arc of its own, no puff thinned or split; the five tall stones of the last spray leave the floor at their old place, on the old flight.
      expect(count(none)).toEqual([0, 0, 0, 0])
      expect(dust(none.object)[0]).toBe(dust(plain.object)[0])
      const far = farAfter(), by = none.fliers.filter((f) => f.x >= 1600 && f.after >= far[4]! - 1e-9 && Math.hypot(f.x - CAP_FROM[0], f.y - CAP_FROM[1]) < CAP_CLEAR)
      expect(by.length).toBe(CAP_LANDS.length)
      for (const f of by) expect(f.long).toBe(FLIGHT_LONG)
      // ALL ON: the counts of head ccfa9af0 (MEASURED 8:13 AM MT, December 4: 17 kept out, 107 sunk; five stones on arcs of their own).
      const whole = count(all)
      expect(whole.slice(0, 3)).toEqual([17, 107, CAP_LANDS.length])
      expect(whole[3]).toBeGreaterThan(0)
      expect(dust(all.object)[0]).toBeGreaterThan(dust(none.object)[0])
      // EACH ALONE: its own kind and none of the other three. (The rubble kept low is read before the sight, so the sight alone finds more in its way than with it.)
      const each = alone.map(count)
      expect(each[0]![0]).toBeGreaterThanOrEqual(whole[0]!); expect([each[0]![1], each[0]![2], each[0]![3]]).toEqual([0, 0, 0])
      expect(each[1]).toEqual([0, whole[1], 0, 0])
      expect(each[2]).toEqual([0, 0, whole[2], 0])
      expect(each[3]).toEqual([0, 0, 0, whole[3]])
      expect(dust(alone[3]!.object)[0]).toBe(dust(all.object)[0])
      for (const w of [alone[0]!, alone[1]!, alone[2]!]) expect(dust(w.object)[0]).toBe(dust(none.object)[0])
      // THE PICTURE: through the last beam, a body with a kind on differs from the body with all off in the pieces of that kind and in no other piece of the wreck.
      const meshes = [none, all, ...alone].map((w) => many(w.object)), keyOf = (w: number, h: { mesh: THREE.InstancedMesh; at: number }): string => `${meshes[w]!.indexOf(h.mesh)}:${h.at}`
      const own = [none, all, ...alone].map((w, k) => new Set([...w.hidden, ...w.lowered, ...lobbed(w)].map((h) => keyOf(k, h))))
      expect(own[0]!.size).toBe(0)
      for (const m of meshes) expect(m.length).toBe(meshes[0]!.length)
      const other = [none, all, ...alone].map(() => 0)
      for (let n = Math.ceil(exact('52.1')); n < exact('55.1'); n += 5) {
        const s = wreckStateOn(n)
        ;[none, all, ...alone].forEach((w) => w.pose(s))
        meshes[0]!.forEach((mesh, j) => {
          const a = mesh.instanceMatrix.array
          for (let k = 1; k < meshes.length; k++) {
            const b = meshes[k]![j]!.instanceMatrix.array
            expect(b.length).toBe(a.length)
            for (let i = 0; i < mesh.count; i++) {
              let same = true
              for (let q = 0; q < 16 && same; q++) if (a[i * 16 + q] !== b[i * 16 + q]) same = false
              if (same) continue
              expect(own[k]!.has(`${j}:${i}`)).toBe(true)
              other[k]!++
            }
          }
        })
      }
      // Each kind that moves or hides a piece does so on those frames (the dust's is not a piece's place); with none on, nothing does.
      expect(other[0]).toBe(0)
      expect(other[1]).toBeGreaterThan(0)
      expect(other[2]).toBeGreaterThan(0)
      expect(other[3]).toBeGreaterThan(0)
      expect(other[4]).toBeGreaterThan(0)
      expect(other[5]).toBe(0)
      console.log(`SWITCHES: off ${count(none).join(', ')}; all on ${whole.join(', ')}; sight alone ${each[0]!.join(', ')}; low alone ${each[1]!.join(', ')}; cap alone ${each[2]!.join(', ')}; thin alone ${each[3]!.join(', ')} (kept out, sunk, stones on their own arc, puffs thinned); puffs ${dust(none.object)[0]} off, ${dust(all.object)[0]} on; pieces differing from off on the sampled frames: all ${other[1]}, sight ${other[2]}, low ${other[3]}, cap ${other[4]}, thin ${other[5]}`)
    } finally { setFilmFrame(null); for (const w of [none, all, plain, ...alone]) w.dispose() }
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
    const old = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first' }), side = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', ...lastBeam(ALL_ON) })
    try {
      expect(lastBeam(ALL_ON).stone).toBe('side')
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
    const w = makeWreckBody(7, kit(), new THREE.Group(), { sweep: 'left-first', ...lastBeam(ALL_ON) }), old = makeFilmWounds(7, kit(), new THREE.Group())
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
