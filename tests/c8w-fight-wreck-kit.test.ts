// The wreck's kit for the fight scene: the ledger as data, the layer's state as a plain function of the place in the track, and the body that draws the old wreck from that state.
import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { PILLARS } from '../src/arena/layout'
import { makeFilmWounds } from '../src/arena/wounds'
import { halfAt, landed, paneCuts, pillarCuts } from '../src/arena/wounds/cuts'
import { CUE, cueEnd, filmFrameNow, setFilmFrame } from '../src/boss/film/cues'
import { GRID, exact } from '../src/scenes/fight/clock'
import { PART, parts, wreckRoomIs, wreckShape, wreckStateOn } from '../src/scenes/fight/kit/wreck'
import { BORDER, LEDGER, SETTLED, downAt, eighthOf, gunsAt } from '../src/scenes/fight/kit/wreck-ledger'
import { FLOOR_CLOCK, floorClockOrdered, floorFrameAt, packState, unpackState, wreckStateAt } from '../src/scenes/fight/kit/wreck-layer'
import { makeWreckBody } from '../src/scenes/fight/kit/wreck-body'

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
})

describe('the wreck cells', () => {
  it('put one shape of the wreck on the list for every frame, the same for the same frame, and it carries the state whole', () => {
    for (const n of [0, 517.25, exact('13.3'), exact('16.2+') + 7, exact('27.3+') + 30, exact('40.3') + 2, exact('51.3'), exact(SETTLED), GRID.frames - 1]) {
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
})
