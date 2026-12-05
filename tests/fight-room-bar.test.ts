// The health bar's rectangle over the room's own lava body: off as shipped, with the old text; on, the body reads a holder on every picture, the
// rectangle is not cut up to the fastest frame of the lens's last ease and is cut as ever from there; the keep-out round the Submit button is the same.
import * as THREE from 'three'
import { beforeAll, describe, expect, it, vi } from 'vitest'

type RoomFile = typeof import('../src/scenes/fight/kit/room')
type ClockFile = typeof import('../src/scenes/fight/clock/plan53')
type BarFile = typeof import('../src/arena/lava/bar')
let room: RoomFile, clock: ClockFile, bar: BarFile

beforeAll(async () => {
  vi.resetModules()
  vi.doMock('../src/scenes/fight/clock/plan.json', () => ({ default: { plan: 'plan53' } }))
  room = await import('../src/scenes/fight/kit/room')
  clock = await import('../src/scenes/fight/clock/plan53')
  bar = await import('../src/arena/lava/bar')
})

// The shader text a material gets from the old file, and the name its program is kept under.
const textOf = (m: THREE.Material): { vertex: string; fragment: string; key: string } => {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: 'void main() {\n}', fragmentShader: 'void main() {\n}' }
  m.onBeforeCompile(shader as never, null as never)
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader, key: m.customProgramCacheKey() }
}
const plain = (): THREE.Material => new THREE.MeshBasicMaterial()
const CUT = 'if ( true && barFar', HELD = 'if ( uBarCut > 0.5 && barFar', NEVER = 'if ( false && barFar'

describe('the old lava file: a body made with a switch for the health bar', () => {
  it('outside the making, and inside it with no holder, a material gets the very text and name it had', () => {
    const before = textOf(bar.clearOfBar(plain()))
    expect(before.fragment.split(CUT).length).toBe(2)
    expect(before.fragment.includes('uBarCut')).toBe(false)
    expect(before.key.endsWith('-clear-of-bar')).toBe(true)
    expect(textOf(bar.madeWithBarSwitch(null, () => bar.clearOfBar(plain())))).toEqual(before)
  })

  it('inside the making the cut of the rectangle hangs on the holder: one line more and one word other; the rest, with the keep-out of the button, is the same', () => {
    const before = textOf(bar.clearOfBar(plain()))
    const holder = { value: 1 }
    const stuff = bar.madeWithBarSwitch(holder, () => bar.clearOfBar(plain()))
    const shader = { uniforms: {} as Record<string, unknown>, vertexShader: 'void main() {\n}', fragmentShader: 'void main() {\n}' }
    stuff.onBeforeCompile(shader as never, null as never)
    expect(shader.uniforms.uBarCut).toBe(holder)
    expect(shader.fragmentShader.split(HELD).length).toBe(2)
    expect(shader.fragmentShader.replace('uniform float uBarCut;\n', '').replace(HELD, CUT)).toBe(before.fragment)
    expect(shader.vertexShader).toBe(before.vertex)
    expect(shader.fragmentShader.includes('uKeepAt.z > 0.5')).toBe(true)
    expect(stuff.customProgramCacheKey()).toBe(`${before.key}-bar-switch`)
  })

  it('what was already made without the rectangle is made so within the making too, with no holder', () => {
    const never = textOf(bar.clearOfBar(plain(), false))
    expect(never.fragment.split(NEVER).length).toBe(2)
    expect(never.key.endsWith('-no-bar')).toBe(true)
    expect(textOf(bar.madeWithBarSwitch({ value: 0 }, () => bar.clearOfBar(plain(), false)))).toEqual(never)
  })

  it('nothing is kept after the making, whether it ends or throws, and a making inside a making leaves the outer one as it was', () => {
    const before = textOf(bar.clearOfBar(plain()))
    bar.madeWithBarSwitch({ value: 0 }, () => 0)
    expect(textOf(bar.clearOfBar(plain()))).toEqual(before)
    expect(() => bar.madeWithBarSwitch({ value: 0 }, () => { throw new Error('stop') })).toThrow('stop')
    expect(textOf(bar.clearOfBar(plain()))).toEqual(before)
    const inner = bar.madeWithBarSwitch({ value: 0 }, () => { bar.madeWithBarSwitch(null, () => 0); return textOf(bar.clearOfBar(plain())) })
    expect(inner.key.endsWith('-bar-switch')).toBe(true)
  })
})

describe("the room's own lava body and the health bar's rectangle", () => {
  // The room's lava body posed on a frame: the names of its programs that keep clear of the bar, and what their holders read (one holder for all).
  const body = (n: number): { keys: string[]; reads: number[] } => {
    const built = room.makeRoom()
    built.pose(room.roomStateAt(n))
    const keys: string[] = [], reads = new Set<number>()
    built.object.traverse((o) => {
      const m = (o as THREE.Mesh).material
      for (const one of Array.isArray(m) ? m : m ? [m] : []) {
        const k = one.customProgramCacheKey()
        if (!k.includes('-clear-of-bar')) continue
        keys.push(k)
        const shader = { uniforms: {} as Record<string, { value: number }>, vertexShader: 'void main() {\n}', fragmentShader: 'void main() {\n}' }
        one.onBeforeCompile(shader as never, null as never)
        if (shader.uniforms.uBarCut) reads.add(shader.uniforms.uBarCut.value)
      }
    })
    built.dispose()
    return { keys, reads: [...reads] }
  }
  const switched = <T,>(run: () => T): T => { room.ROOM_BAR.free = true; try { return run() } finally { room.ROOM_BAR.free = false } }

  it('the switch is off as shipped, the film draws no health bar, and off no frame of the scene asks for the rectangle to go', async () => {
    const { SCREEN } = await import('../src/boss/film/screen')
    expect(room.ROOM_BAR.free).toBe(false)
    expect(SCREEN.bar).toBe(false)
    const last = Math.ceil(clock.exact('54.1')) - 1
    for (let n = 0; n <= last; n++) { expect(room.roomBarFreeAt(n), `frame ${n}`).toBe(false); expect('bar' in room.roomStateAt(n), `frame ${n}`).toBe(false) }
  })

  it('on, the rectangle goes only while the lava body stands and only up to the fastest frame of the last ease of the lens; from there to the last frame it is cut as ever', () => {
    const cut = room.ROOM_BAR.until, last = Math.ceil(clock.exact('54.1')) - 1
    let from = 0
    while (room.roomLavaAt(from) === undefined) from++
    expect([from, cut, last]).toEqual([5373, 5590, 5600])
    const free = switched(() => Array.from({ length: last + 1 }, (_, n) => room.roomStateAt(n).bar === true))
    for (let n = 0; n <= last; n++) expect(free[n], `frame ${n}`).toBe(n >= from && n < cut)
    // Frame for frame the state of the frames from there on is the state with the switch off.
    for (let n = cut; n <= last; n++) expect(switched(() => room.roomStateAt(n)), `frame ${n}`).toEqual(room.roomStateAt(n))
  })

  it('off, the body is made as ever; on, every material of it that was cut at the rectangle hangs on one holder, which reads 0 up to that frame and 1 from it', () => {
    const mid = room.ROOM_BAR.until - 1, cut = room.ROOM_BAR.until
    const off = body(mid)
    const wasCut = off.keys.filter((k) => !k.endsWith('-no-bar')).length
    expect(wasCut).toBeGreaterThan(6)
    expect(off.keys.some((k) => k.endsWith('-bar-switch'))).toBe(false)
    expect(off.reads).toEqual([])
    const on = switched(() => body(mid)), after = switched(() => body(cut)), end = switched(() => body(Math.ceil(clock.exact('54.1')) - 1))
    expect(on.keys.length).toBe(off.keys.length)
    expect(on.keys.filter((k) => k.endsWith('-bar-switch')).length).toBe(wasCut)
    expect(on.keys.filter((k) => k.endsWith('-no-bar')).length).toBe(off.keys.length - wasCut)
    expect([on.reads, after.reads, end.reads]).toEqual([[0], [1], [1]])
    // Off again, a new body is made as ever.
    expect(body(mid)).toEqual(off)
  })
})

describe('the same switch under the cut of 55 bars', () => {
  it('the rectangle is back on the same frame of the last ease of the lens, which sits 229 frames later there, and the frames from it on are as with the switch off', async () => {
    vi.resetModules()
    vi.doMock('../src/scenes/fight/clock/plan.json', () => ({ default: { plan: 'cut55' } }))
    const old = await import('../src/scenes/fight/kit/room')
    const last = 5828
    expect(old.ROOM_BAR.free).toBe(false)
    expect(old.ROOM_BAR.until).toBe(room.ROOM_BAR.until + 229)
    let from = 0
    while (old.roomLavaAt(from) === undefined) from++
    for (let n = 0; n <= last; n++) expect('bar' in old.roomStateAt(n), `frame ${n}`).toBe(false)
    const off = Array.from({ length: last + 1 - old.ROOM_BAR.until }, (_, i) => old.roomStateAt(old.ROOM_BAR.until + i))
    old.ROOM_BAR.free = true
    try {
      for (let n = 0; n <= last; n++) expect(old.roomStateAt(n).bar === true, `frame ${n}`).toBe(n >= from && n < old.ROOM_BAR.until)
      off.forEach((state, i) => expect(old.roomStateAt(old.ROOM_BAR.until + i), `frame ${old.ROOM_BAR.until + i}`).toEqual(state))
    } finally { old.ROOM_BAR.free = false }
  })
})
