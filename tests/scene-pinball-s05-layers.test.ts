import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { ALL_BREAK, EV, FULL, type Breaks } from '../src/scenes/pinball/kit/s05-shape'
import { FLIGHT, S, spanTake as take, standInTake as stand } from '../src/scenes/pinball/kit/s05-standin-take'
import { DOOR, hero } from '../src/scenes/pinball/kit/s05-hero'
import { machine } from '../src/scenes/pinball/kit/s05-machine'
import { FX, fx } from '../src/scenes/pinball/kit/s05-fx'
import { room } from '../src/scenes/pinball/kit/s05-room'
import { CUES, cuesOf } from '../src/scenes/pinball/kit/s05-cues'

const first = take.frameOf(EV.in)
const end = take.frameOf(EV.cutPage)
const all = (n: number, breaks: Breaks = ALL_BREAK) => ({ hero: hero(n, take), machine: machine(n, take, breaks), fx: fx(n, take, breaks), room: room(n, take) })
const finite = (v: unknown): boolean => (typeof v === 'number' ? Number.isFinite(v) : v === null || typeof v !== 'object' ? true : Object.values(v as object).every(finite))

// Once the builder's take holds the span the take's own tests prove the lawful way, and the stand-in no longer carries him.
const lawful = take !== stand
// The stand-in's own laws (its paces, its order) hang on the names of the take it stands in for, so they are proved on the take it last carried
// him on, kept beside the tests: the stand-in is built anew over that file, on every run, and the scene's own take is given back after.
const KEPT = ['tests', 'takes', 'take.adee39da.json'] as const
const kept = async () => {
  vi.resetModules()
  vi.doMock('../src/scenes/pinball/take.json', () => ({ default: JSON.parse(fs.readFileSync(path.join(process.cwd(), ...KEPT), 'utf8')) }))
  const shape = await import('../src/scenes/pinball/kit/s05-shape')
  const own = await import('../src/scenes/pinball/kit/s05-standin-take')
  vi.doUnmock('../src/scenes/pinball/take.json')
  vi.resetModules()
  return { stand: own.standInTake, S: own.S, FLIGHT: own.FLIGHT, EV: shape.EV, FULL: shape.FULL }
}

describe('pinball scene, sequence 5, on the stand-in take', () => {
  it('gives every layer at every frame of its span, in finite numbers', () => {
    for (let n = first; n < end; n++) expect(finite(all(n)), `frame ${n}`).toBe(true)
  })

  it('keeps no memory: a frame asked alone, late or twice is the same frame', () => {
    const forward: string[] = []
    for (let n = first; n < end; n += 7) forward.push(JSON.stringify(all(n)))
    const back: string[] = []
    for (let n = first + 7 * (forward.length - 1); n >= first; n -= 7) back.unshift(JSON.stringify(all(n)))
    expect(back).toEqual(forward)
  })

  it('types no frame of the scene: the layer files read every frame from the take by name', () => {
    for (const file of ['kit/s05-hero.ts', 'kit/s05-machine.ts', 'kit/s05-fx.ts', 'kit/s05-room.ts', 'kit/s05-cues.ts', 'kit/s05-shape.ts', 's05/table.ts', 's05/ball.ts', 's05/hero.ts', 's05/effects.ts', 's05/cues.ts']) {
      const code = fs.readFileSync(path.join(__dirname, '../src/scenes/pinball', file), 'utf8').replace(/\/\/.*$/gm, '')
      expect(code.match(/\b\d{3,}\b/g) ?? [], file).toEqual([])
    }
  })

  it('starts on the border as sequence 4 leaves it', () => {
    const s = all(first)
    expect(take.ballAt(first).st).toBe('roll')
    if (!lawful) expect(take.ballAt(first).fire).toBe('roar')
    expect(s.hero).toMatchObject({ seen: true, today: false, act: 'pointFirst', want: 0 })
    expect(s.machine.lamps).toEqual({ street: 1, office: 0, corporate: 0 })
    expect(s.machine).toMatchObject({ plate: 1, doorLamp: { lit: 1, gold: 0 }, firedSign: true, coilLip: { broken: false, shards: 0 }, revolving: { turned: take.trackAt('door', first), torn: false, flung: 0 }, hqDoors: { open: 0 }, windows: 0, strobe: 0, paying: false })
    expect(s.fx.map((c) => c.name).sort()).toEqual([FX.comet, FX.dark].sort())
  })

  it('lights the boards in the order he passes over them, each on its own event, and never puts one out', () => {
    const on = (bank: 'street' | 'office' | 'corporate'): number => {
      let at = -1
      for (let n = first; n < end; n++) {
        const lit = machine(n, take).lamps[bank]
        if (lit && at < 0) at = n
        if (at >= 0) expect(lit, `${bank} at ${n}`).toBe(1)
      }
      return at
    }
    expect(on('street')).toBe(take.frameOf(EV.street))
    expect(on('office')).toBe(take.frameOf(EV.office))
    expect(on('corporate')).toBe(take.frameOf(EV.corporate))
  })

  it('turns the lamp over the door gold at the blow and not before', () => {
    expect(machine(take.frameOf(EV.blow) - 1, take).doorLamp.gold).toBe(0)
    expect(machine(take.frameOf(EV.blow) + 3, take).doorLamp.gold).toBe(1)
  })

  it('holds his tip on HQ`s doors over the top of the arc and gives it back to his heading by the cut to the carpet', () => {
    const top = hero(take.frameOf(EV.top), take)
    expect(top.want).toBe(1)
    expect(top.aim).toEqual(DOOR)
    expect(hero(take.frameOf(EV.cutLow), take).want).toBe(0)
    expect(hero(take.frameOf(EV.cutSide) - 1, take).want).toBe(0)
  })

  it('draws him on every frame of the span, in the tower too (ruling T93 a)', () => {
    for (let n = first; n < take.frameOf(EV.cutPage); n++) expect(hero(n, take).seen, `at ${n}`).toBe(true)
  })

  it('never cuts him from one place to another but on the cut into the pipe, never stands, and HQ carries him at 2 to 3 of 10', async () => {
    const { stand, S, FLIGHT, EV, FULL } = await kept()
    const step = (n: number): number => { const a = stand.ballAt(n - 1); const b = stand.ballAt(n); return Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) }
    const ten = FULL / S.fps
    for (let n = stand.frameOf(EV.in) + 1; n < stand.frameOf(EV.cutPage); n++) {
      if (n === stand.frameOf(EV.cutRide)) continue
      expect(step(n), `at ${n}`).toBeLessThan(0.8)
      if (n > stand.frameOf(EV.window) && n <= stand.frameOf(EV.roof)) {
        expect(stand.ballAt(n - 1).st).toBe('house')
        expect(step(n) / ten).toBeGreaterThan(0.2)
        expect(step(n) / ten).toBeLessThan(0.3)
      } else expect(step(n), `at ${n}`).toBeGreaterThan(0.15)
    }
    // On the cut's two sides his speed is his own side's: never the leap's.
    for (const n of [stand.frameOf(EV.cutRide) - 1, stand.frameOf(EV.cutRide)]) expect(stand.ballAt(n).speed).toBeLessThan(FULL * 1.01)
  })

  it('throws him from the ramp at 10 of 10 under the win`s one pull, to HQ`s door out of the air at 8 of 10 or more', async () => {
    const { stand, S, FLIGHT, EV, FULL } = await kept()
    expect(FLIGHT.pull).toBe(S.pull)
    const off = stand.ballAt(stand.frameOf(EV.throw) + 1)
    expect(off.st).toBe('air')
    expect(off.speed / FULL).toBeGreaterThan(0.9)
    expect(FLIGHT.atDoor).toBeGreaterThanOrEqual(8)
    expect(FLIGHT.overCarpet).toBeGreaterThanOrEqual(0)
    expect(FLIGHT.overCarpet).toBeLessThan(1)
    // The pull alone: over the flight his height's second step is the pull's, frame after frame.
    for (let n = stand.frameOf(EV.throw) + 2; n < stand.frameOf(EV.blow) - 1; n++) {
      const bend = stand.ballAt(n + 1).z - 2 * stand.ballAt(n).z + stand.ballAt(n - 1).z
      expect(bend).toBeCloseTo(-S.pull / (S.fps * S.fps), 6)
    }
  })

  it('orders the burst, the cut and the blow as ruled: the one cut lies on Corporate`s burst`s own frame, well before the blow; the Office bursts after the throw`s flash; he goes in at 8 or more and the lift takes 4 frames a floor', async () => {
    const { stand, S, FLIGHT, EV, FULL } = await kept()
    const corp = stand.frameOf(EV.corporate)
    const cut = stand.frameOf(EV.cutLow)
    const blow = stand.frameOf(EV.blow)
    expect(cut).toBe(corp)
    expect(blow - cut).toBeGreaterThanOrEqual(8)
    expect(stand.frameOf(EV.office) - stand.frameOf(EV.throw)).toBeGreaterThanOrEqual(2)
    expect(stand.frameOf(EV.roof) - stand.frameOf(EV.window)).toBe(S.floor * S.floors)
    expect(S.floor).toBe(4)
    const ten = FULL / S.fps
    for (let n = blow + 1; n <= stand.frameOf(EV.window); n++) {
      const a = stand.ballAt(n - 1), b = stand.ballAt(n)
      expect(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / ten, `at ${n}`).toBeGreaterThanOrEqual(0.79)
    }
    expect(stand.frameOf(EV.drain) % 2).toBe(0)
    expect(stand.frameOf(EV.cutRide) - stand.frameOf(EV.drain)).toBeGreaterThanOrEqual(3)
  })

  it('switches each of the three breakings of its span off alone, with the rest as it was', () => {
    const frames = [EV.throw, EV.torn, EV.doorsIn].map((e) => take.frameOf(e) + 2)
    for (const n of frames) {
      const whole = all(n)
      const noLip = all(n, { ...ALL_BREAK, coilLip: false })
      expect(noLip.machine.coilLip).toEqual({ broken: false, shards: 0 })
      expect(noLip.fx.find((c) => c.name === FX.glassBurst)).toBeUndefined()
      expect({ ...noLip.machine, coilLip: 0 }).toEqual({ ...whole.machine, coilLip: 0 })
      const noDoor = all(n, { ...ALL_BREAK, revolvingDoor: false })
      expect(noDoor.machine.revolving.torn).toBe(false)
      expect(noDoor.fx.find((c) => c.name === FX.doorWreck)).toBeUndefined()
      expect({ ...noDoor.machine, revolving: 0 }).toEqual({ ...whole.machine, revolving: 0 })
      const noHq = all(n, { ...ALL_BREAK, hqDoors: false })
      expect(noHq.machine.hqDoors.blown).toBe(false)
      expect({ ...noHq.machine, hqDoors: 0 }).toEqual({ ...whole.machine, hqDoors: 0 })
      expect(all(n, { ...ALL_BREAK, firedSign: false }).machine.firedSign).toBe(false)
    }
  })

  it('has every fire and smoke off him before the cut to the white page, and calls nothing after it', () => {
    const cut = take.frameOf(EV.cutPage)
    // The chase and the stripping are off him six frames before the cut; his fire itself holds to four frames before it and is none on the span's last
    // frame (ruling T91 C 7 ii of 6:29 AM MT Dec 4, which takes the place of R3 c for the fire).
    for (let n = cut - 6; n < cut; n++) expect(fx(n, take).filter((c) => c.name === FX.chase || c.name === FX.strip), `frame ${n}`).toEqual([])
    expect(fx(cut - 5, take).find((c) => c.name === FX.comet)?.level).toBe(1)
    expect(fx(cut - 1, take).filter((c) => c.name === FX.comet)).toEqual([])
    for (let n = cut; n < end; n++) {
      expect(fx(n, take)).toEqual([])
      expect(hero(n, take).today && machine(n, take).today && room(n, take).today).toBe(true)
    }
  })

  it('hangs every sound on an event of the take, in order, inside the span', () => {
    const list = cuesOf(take)
    expect(list.length).toBe(CUES.length)
    for (const c of list) {
      expect(c.from).toBeGreaterThanOrEqual(first)
      expect(c.to).toBeGreaterThanOrEqual(c.from)
      expect(c.to).toBeLessThanOrEqual(end)
    }
    // No cut to silence (rulings 2, T22 a): the roar is one bed that follows his speed from the border to the tube ride.
    expect(list.some((c) => c.sound === 'true-silence')).toBe(false)
    expect(list.find((c) => c.sound === 'roar-full')!.follows).toBe('speed')
  })
})
