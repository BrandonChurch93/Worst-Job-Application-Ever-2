import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { stepHz } from '../src/config'
import { arenaSteps, makeArena } from '../src/arena'
import { again, alone, mayWait, slept, slice, whole, type Steps } from '../src/boss/slices'
import { WARM } from '../src/boss/tune'
import { setLive } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { real, warm } from '../src/pages/step4/real'
import { weaponsOnce } from '../src/pages/step4/real/boss-weapons'
import type { RealContext } from '../src/real/types'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import type { Shape } from '../src/stage/types'

// The making in parts (the Builder's ruling of 21:14Z, W4): on the live site the arena, the boss and the weapons are made a few parts a frame under a time budget,
// the film makes each in one go, and either way the thing made is the same. The wall clock here is a counter the test sets: `per` seconds pass at each reading.
const wall = vi.hoisted(() => ({ t: 0, per: 0 }))
vi.mock('../src/ui/clock', () => ({ wallSeconds: (): number => (wall.t += wall.per) }))

const WRAPPED: [string, string][] = [['boss-arena', 'arena'], ['boss-look1', 'boss-look'], ['boss-finish', 'finish-figure']]
const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
stage.frameAt(12)
const crack = stage.events.find((e) => e.name === 'button-crack')!.step / stepHz
const card = stage.frameAt(1).list.filter((s) => s.part === 'verify-card' && s.kind !== 'text')
const fight = stage.frameAt(crack + 0.05).list
const anchor = (id: string): Shape => fight.find((s) => s.id === id)!
const context = (time: number): RealContext => ({ page: 'step4', list: card, byId: new Map(card.map((s) => [s.id, s])), time, scroll: 0, turning: false, width: 1920, top: 0, tall: 1080, light: () => {} })

const sum = (a: ArrayLike<number> | null | undefined): number => {
  let h = 2166136261
  if (a) for (let i = 0; i < a.length; i++) h = Math.imul(h ^ Math.round(a[i]! * 4096), 16777619)
  return h >>> 0
}
// What a thing is, without the ids three gives at each making: every part's name, kind, place and flags, every number of its shape, its material's kind, colour and picture.
const told = (o: THREE.Object3D): string[] => {
  const out: string[] = []
  o.traverse((c) => {
    const m = c as THREE.Mesh
    const row: (string | number | boolean)[] = [c.name, c.type, c.visible, c.renderOrder, c.castShadow, c.receiveShadow, sum([...c.position.toArray(), ...c.quaternion.toArray(), ...c.scale.toArray()]), c.children.length]
    if (m.geometry) {
      for (const name of Object.keys(m.geometry.attributes).sort()) row.push(name, m.geometry.attributes[name]!.count, sum(m.geometry.attributes[name]!.array))
      row.push(sum(m.geometry.index?.array))
    }
    for (const x of m.material ? [m.material].flat() : []) {
      const y = x as THREE.MeshStandardMaterial
      const image = y.map?.image as { data?: ArrayLike<number>; width?: number } | undefined
      row.push(x.type, y.color?.getHex() ?? -1, x.opacity, x.transparent, x.side, image?.width ?? 0, sum(image?.data))
    }
    out.push(row.join(' '))
  })
  return out
}
const steps = <T>(g: Steps<T>): [T, number] => {
  let n = 0
  let r = g.next()
  while (!r.done) {
    n++
    r = g.next()
  }
  return [r.value, n]
}

// `busy`: seconds of the wall clock the page spends each frame between its first question about the seated part and the part's turn.
function visit(busy = 0) {
  const seat = real.parts['verify-card']!
  const things = card.map((s) => ({ s, o: seat.make(s, context(0)) }))
  const calls: THREE.Object3D[] = []
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera()
  const renderer = { info: { programs: [] as string[] }, compileAsync: (o: THREE.Object3D): Promise<THREE.Object3D> => { calls.push(o); return Promise.resolve(o) } }
  const hall = (): THREE.Object3D | undefined => things.map((x) => x.o.getObjectByName('warm-up')).find((x) => x !== undefined)
  const frame = async (time: number): Promise<void> => {
    const ctx = context(time)
    if (busy > 0) {
      seat.key(things[0]!.s, ctx)
      wall.t += busy
    }
    for (const x of things) seat.pose!(x.o, x.s, ctx)
    for (const c of hall()?.children ?? []) (c.onBeforeRender as unknown as (r: unknown, s: unknown, c: unknown) => void)(renderer, scene, camera)
    for (let i = 0; i < 4; i++) await Promise.resolve()
  }
  const leave = async (): Promise<void> => {
    for (const x of things) seat.drop?.(x.o)
    for (let i = 0; i < 4; i++) await Promise.resolve()
  }
  return { frame, leave, calls, scene }
}
const step = 1 / 60
async function run(v: ReturnType<typeof visit>, from: number, until: () => boolean, most = 2000): Promise<number> {
  let n = 0
  while (!until() && n < most) await v.frame(from + step * n++)
  return n
}
const take = (): THREE.Object3D[] => WRAPPED.map(([name, id]) => real.parts[name]!.make(anchor(id), context(9)))
const give = (made: THREE.Object3D[]): void => WRAPPED.forEach(([name], i) => real.parts[name]!.drop?.(made[i]!))
const tellAll = (made: THREE.Object3D[]): string[][] => made.map((o) => [...told(o), ...(o.userData.once as THREE.Object3D[]).flatMap(told)])
const allAhead = (): boolean => warm.state().ahead.every(Boolean)

setLive(false)
const plain = take()
const PLAIN = tellAll(plain)
give(plain)

describe('making in parts', () => {
  it('takes at least one step a frame, stops when the time is up, and in one go is the same making', () => {
    function* five(): Steps<number> {
      let n = 0
      for (let i = 0; i < 5; i++) {
        n += i
        yield
      }
      return n
    }
    expect(whole(five())).toBe(10)
    const g = five()
    let reads = 0
    expect(slice(g, () => true).done).toBe(false)
    expect(slice(g, () => ++reads >= 2).done).toBe(false)
    expect(slice(g, () => false)).toEqual({ done: true, value: 10 })
    expect(steps(five())).toEqual([10, 5])
  })

  it('a making that keeps its parts waits when the time is up, having made at least one, and begins again the next frame until it has run through', () => {
    const kept = new Map<number, number>()
    let made = 0
    const make = (): number => {
      let all = 0
      for (let i = 0; i < 6; i++) {
        if (!kept.has(i)) {
          mayWait()
          made++
          kept.set(i, i * i)
        }
        all += kept.get(i)!
      }
      return all
    }
    const g = again(make)
    for (let n = 1; n <= 5; n++) {
      expect(slice(g, () => true).done, `frame ${n}`).toBe(false)
      expect(made, `frame ${n}`).toBe(n)
    }
    expect(slice(g, () => true)).toEqual({ done: true, value: 55 })
    kept.clear()
    made = 0
    expect(whole(again(make))).toBe(55)
    expect(made).toBe(6)
    kept.clear()
    expect(make()).toBe(55)
    // Outside a making begun by `again` nothing waits, whatever the clock says.
    kept.clear()
    function* bare(): Steps<number> {
      return make()
    }
    expect(slice(bare(), () => true)).toEqual({ done: true, value: 55 })
  })

  it('a part said to be long is the first of its frame though the time is not up, and a pause before a long part ends the frame\'s share', () => {
    const kept = new Set<number>()
    const order: string[] = []
    const make = (): void => {
      for (let i = 0; i < 5; i++) {
        if (kept.has(i)) continue
        mayWait(i === 2 || i === 3)
        kept.add(i)
        order.push(`${i}`)
      }
    }
    function* all(): Steps<void> {
      yield* again(make)
      order.push('a')
      yield* alone()
      order.push('b')
      yield
      order.push('c')
    }
    const g = all()
    const frames: string[] = []
    for (let n = 0; n < 9; n++) {
      const from = order.length
      const r = slice(g, () => false)
      frames.push(order.slice(from).join(''))
      if (r.done) break
    }
    expect(frames).toEqual(['01', '2', '34a', 'bc'])
    order.length = 0
    kept.clear()
    whole(all())
    expect(order.join('')).toBe('01234abc')
  })

  it('a making taken in one go inside a frame\'s share does not wait though the time is up', () => {
    const kept = new Set<number>()
    const make = (): number => {
      for (let i = 0; i < 4; i++) {
        if (kept.has(i)) continue
        mayWait()
        kept.add(i)
      }
      return kept.size
    }
    function* outer(): Steps<number> {
      yield
      return whole(again(make))
    }
    const g = outer()
    expect(slice(g, () => true).done).toBe(false)
    expect(slice(g, () => true)).toEqual({ done: true, value: 4 })
  })

  it('in a busy frame no long part is begun, in a full one nothing is made, and the frame after one without a part makes one part and no more', () => {
    const kept = new Set<number>()
    const order: string[] = []
    const make = (): void => {
      for (let i = 0; i < 5; i++) {
        if (kept.has(i)) continue
        mayWait(i === 2 || i === 3)
        kept.add(i)
        order.push(`${i}`)
      }
    }
    function* all(): Steps<void> {
      yield* again(make)
      order.push('a')
      yield* alone()
      order.push('b')
      yield
      order.push('c')
    }
    const g = all()
    const frames: string[] = []
    let idle = false
    for (let n = 0; n < 20; n++) {
      const from = order.length
      const r = slice(g, () => false, idle ? 'one' : n === 8 ? 'none' : 'light')
      idle = slept()
      frames.push(order.slice(from).join(''))
      if (r.done) break
    }
    expect(frames).toEqual(['01', '', '2', '', '3', '4a', '', 'b', '', 'c'])
    expect(slept()).toBe(false)
    order.length = 0
    kept.clear()
    whole(all())
    expect(order.join('')).toBe('01234abc')
  })

  it('makes the same arena a step at a time as in one go', () => {
    const [parts, n] = steps(arenaSteps())
    const one = makeArena()
    expect(n).toBeGreaterThanOrEqual(8)
    expect(told(parts.object).length).toBeGreaterThan(40)
    expect(told(parts.object)).toEqual(told(one.object))
    parts.dispose()
    one.dispose()
  })

  it('makes the same boss from shapes made one a frame as from shapes made in one go, and the same pictures for the weapons a few rows at a time', async () => {
    vi.resetModules()
    const a = { slices: await import('../src/boss/slices'), model: await import('../src/boss/look1/model'), look: await import('../src/boss/look1'), fx: await import('../src/pages/step1/real/turret-fx') }
    const g = a.slices.again(() => { a.model.buildModel() })
    let frames = 1
    while (!a.slices.slice(g, () => true).done) frames++
    expect(frames).toBeGreaterThan(10)
    const sliced = told(a.look.makeBoss().object)
    const [kit, rows] = steps(a.fx.fxSteps())
    expect(rows).toBeGreaterThan(10)
    expect(a.fx.fx()).toBe(kit)
    const pictures = (f: { star: THREE.DataTexture; puff: THREE.DataTexture; scorch: THREE.DataTexture; halo: THREE.DataTexture }): number[] => [f.star, f.puff, f.scorch, f.halo].map((x) => sum((x.image as { data: ArrayLike<number> }).data))
    vi.resetModules()
    const b = { look: await import('../src/boss/look1'), fx: await import('../src/pages/step1/real/turret-fx') }
    expect(sliced.length).toBeGreaterThan(100)
    expect(sliced).toEqual(told(b.look.makeBoss().object))
    expect(b.fx.fx()).not.toBe(kit)
    expect(new Set(pictures(kit)).size).toBe(4)
    expect(pictures(kit)).toEqual(pictures(b.fx.fx()))
  })
})

describe('the warm-up of the boss page, made in parts', () => {
  // Frames from the seat until all three things are made ahead, with the wall clock passing `per` seconds at each reading.
  const frames = async (per: number, live: boolean, busy = 0): Promise<[number, string[][]]> => {
    setLive(live)
    wall.per = per
    const v = visit(busy)
    const n = await run(v, 0, allAhead)
    expect(allAhead()).toBe(true)
    const made = take()
    const all = tellAll(made)
    give(made)
    await v.leave()
    setLive(false)
    return [n, all]
  }

  it('the film makes one thing a frame whatever the clock says; the live site makes as many parts as fit in WARM.slice seconds and at least one a frame; the things handed over are the same', async () => {
    const wait = Math.ceil(WARM.after * 60)
    const film = await frames(1, false)
    const still = await frames(0, true)
    const slow = await frames(1, true)
    const paced = await frames(WARM.slice / 8, true)
    expect(film[0]).toBeGreaterThanOrEqual(wait + 3)
    expect(film[0]).toBeLessThanOrEqual(wait + 4)
    // With a clock that stands still a thing is made in one frame but for the pauses before its long parts: two in the arena, one in the boss, whose shapes are already kept here.
    expect(still[0]).toBe(film[0] + 3)
    expect(slow[0]).toBeGreaterThan(film[0] + 60)
    expect(paced[0]).toBeGreaterThan(film[0] + 4)
    expect(paced[0]).toBeLessThan(film[0] + (slow[0] - film[0]) / 3)
    for (const x of [film, still, slow, paced]) expect(x[1]).toEqual(PLAIN)
  })

  it('counts the time from the page\'s first question about the seated part: a frame in which the page has spent the share before the part\'s turn begins no long part, one in which it has spent WARM.full makes nothing, the frame after such a one makes one part, and the film does not look at it', async () => {
    const film = await frames(0, false)
    const still = await frames(0, true)
    const light = await frames(0, true, WARM.slice / 2)
    const heavy = await frames(0, true, WARM.slice * 1.5)
    const full = await frames(0, true, WARM.full * 1.5)
    const filmed = await frames(0, false, WARM.full * 1.5)
    expect(light[0]).toBe(still[0])
    // Each of the three long parts waits one frame more: the frame it would have been the first part of makes nothing, the next makes it alone.
    expect(heavy[0]).toBe(still[0] + 3 + 3)
    expect(full[0]).toBeGreaterThan(film[0] + 120)
    expect(filmed[0]).toBe(film[0])
    for (const x of [light, heavy, full, filmed]) expect(x[1]).toEqual(PLAIN)
  })

  it('a press that comes while a thing is being made finishes it and the rest in one go: no thing is handed over with a part missing', async () => {
    setLive(true)
    wall.per = 1
    const v = visit()
    await run(v, 0, () => warm.state().making)
    for (let k = 0; k < 6; k++) await v.frame(3 + k * step)
    expect(warm.state().making).toBe(true)
    expect(warm.state().ahead).toEqual([false, false, false])
    expect(warm.state().queued).toBe(0)
    const made = take()
    expect(warm.state().making).toBe(false)
    expect(warm.state().ahead).toEqual([false, false, false])
    expect(tellAll(made)).toEqual(PLAIN)
    expect((made[0]!.userData.once as THREE.Object3D[]).length).toBe(weaponsOnce.make().length)
    expect(warm.state().queued).toBeGreaterThan(20)
    await run(v, 4, () => warm.state().done)
    expect(warm.state().done).toBe(true)
    give(made)
    await v.leave()
    setLive(false)
  })

  it('a visitor who leaves while a thing is being made leaves nothing behind, and the next visit starts anew and makes everything', async () => {
    setLive(true)
    wall.per = 1
    const v = visit()
    await run(v, 0, () => warm.state().ahead[0] === true && warm.state().making)
    expect(warm.state().making).toBe(true)
    expect(warm.state().ahead).toEqual([true, false, false])
    let gone = 0
    const queued = warm.state().queued
    expect(queued).toBeGreaterThan(10)
    await v.leave()
    expect(warm.state()).toEqual({ ahead: [false, false, false], making: false, queued: 0, asked: 0, waiting: 0, shown: 0, frames: 0, done: false })
    wall.per = WARM.slice / 8
    const w = visit()
    await run(w, 0, () => warm.state().done)
    expect(warm.state().done).toBe(true)
    const made = take()
    expect(tellAll(made)).toEqual(PLAIN)
    for (const o of made) o.traverse((c) => { for (const m of (c as THREE.Mesh).material ? [(c as THREE.Mesh).material].flat() : []) m.addEventListener('dispose', () => { gone++ }) })
    give(made)
    expect(gone).toBeGreaterThan(20)
    await w.leave()
    setLive(false)
  })

  it('queues a stand-in for each of the arrow\'s own effects in the scene once the things are made, and for nothing else there', async () => {
    setLive(false)
    const v = visit()
    const effect = (shadow: boolean): THREE.InstancedMesh => {
      const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 4, 3), new THREE.MeshBasicMaterial(), 4)
      m.userData.part = 'cursor-effects'
      m.castShadow = shadow
      m.visible = false
      m.count = 0
      return m
    }
    const mine = [effect(true), effect(false)]
    const other = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial())
    v.scene.add(...mine, other)
    await run(v, 0, () => warm.state().done)
    expect(warm.state().done).toBe(true)
    const of = (m: THREE.Material | THREE.Material[]): THREE.Object3D[] => v.calls.filter((c) => (c as THREE.Mesh).material === m)
    for (const m of mine) {
      const t = of(m.material)
      expect(t.length).toBe(1)
      expect((t[0] as THREE.InstancedMesh).isInstancedMesh).toBe(true)
      expect(t[0]!.castShadow).toBe(m.castShadow)
      expect((t[0] as THREE.Mesh).geometry.drawRange.count).toBe(0)
    }
    expect(of(other.material).length).toBe(0)
    give(take())
    await v.leave()
  })
})
