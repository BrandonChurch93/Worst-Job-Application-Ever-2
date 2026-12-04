import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { BLOWS, BLOW_ID, CHIPS, LIGHT, PAIRS, PART, STRIKE, lightOfBlows, lightsOf, lightsOfBlows, parts, seenBy, strikesOf, type Blow, type Strike } from '../src/scenes/fight/kit/beams'

// Where the numbers of the white and of the sparks lie in the shape's list (the kit's own order: two beams of 9, the ball, the dome, the white).
const WHITE = 30, SPARKS = 48, HITS = 63
const numbers = (shape: unknown): number[] => (shape as { v: number[] }).v
const blow: Strike = { frame: 1000, x: 700, y: 600, z: 40, from: { x: 900, y: 600 } }

describe('the light of a blow', () => {
  it('shows nothing before the strike and nothing where no strike is named', () => {
    expect(strikesOf(999, 60, [blow])).toBeNull()
    expect(strikesOf(1000, 60, [])).toBeNull()
  })
  it('is white at the place of contact on the frame of the strike and the next, and on no other', () => {
    for (const [n, alpha] of [[1000, STRIKE.flash.alpha[0]], [1001, STRIKE.flash.alpha[1]]] as const) {
      const v = numbers(strikesOf(n, 60, [blow]))
      expect(v.slice(WHITE, WHITE + 4)).toEqual([1, blow.x, blow.y, blow.z])
      expect(v[WHITE + 5]).toBe(alpha)
    }
    expect(numbers(strikesOf(1002, 60, [blow]))[WHITE]).toBe(0)
  })
  it('throws its sparks at once from the contact, away from the striker, and they are gone when their life is over', () => {
    const v = numbers(strikesOf(1000, 60, [blow]))
    expect(v.slice(SPARKS, SPARKS + 4)).toEqual([1, blow.x, blow.y, blow.z])
    expect(v[SPARKS + 4]).toBe(0)
    // The striker stands to the right of the contact: the blow's line runs on to the left.
    expect(Math.cos(v[SPARKS + 6]!)).toBeCloseTo(-1, 6)
    expect(v[HITS]).toBe(1)
    expect(numbers(strikesOf(1000 + STRIKE.sparks.frames - 1, 60, [blow]))[SPARKS]).toBe(1)
    expect(strikesOf(1000 + STRIKE.sparks.frames, 60, [blow])).toBeNull()
  })
  it('shows the last blow that has landed, and the flash keeps its size in the picture under a nearer lens', () => {
    const second: Strike = { ...blow, frame: 1010, x: 500 }
    expect(numbers(strikesOf(1010, 60, [blow, second]))[WHITE + 1]).toBe(500)
    expect(numbers(strikesOf(1009, 60, [blow, second]))[SPARKS + 1]).toBe(blow.x)
    const far = numbers(strikesOf(1000, 60, [blow], () => 1))[WHITE + 4]!, near = numbers(strikesOf(1000, 60, [blow], () => 2))[WHITE + 4]!
    expect(near * 2).toBeCloseTo(far, 6)
    expect(seenBy(null, blow)).toBe(1)
  })
  it('is a plain function of the frame', () => {
    expect(strikesOf(1003, 60, [blow])).toEqual(strikesOf(1003, 60, [blow]))
  })
  it('is off as it stands, so the thin cell that calls it draws nothing on any frame', () => {
    const clock = { at: (): number => 1000, fps: 60 }
    expect(LIGHT.on).toBe(false)
    for (let n = 0; n <= 5828; n++) expect(lightOfBlows(n, clock)).toBeNull()
  })
  it('names the blows of round one, each on him but the sole on the slab, on places the clock can read', () => {
    const PLACES: Record<string, number> = { '9.3': 514, '10.2+': 614, '11.2': 714, '11.3': 743, '11.4': 772, '13.1e': 922, '13.1+': 929, '14.4': 1114, '17.1': 1372, '20.2+': 1757 }
    expect(BLOWS.map((b) => b.on)).toEqual(Object.keys(PLACES))
    for (const b of BLOWS) { expect(!!b.him).toBe(b.on !== '17.1'); expect(b.on).toMatch(/^[0-9]+\.[1-4][+ea]?$/) }
    // Under the 53-bar clock those places are these scene frames (the clock keeper's table); here a clock that says so.
    const clock = { at: (place: string): number => PLACES[place] ?? -1, fps: 60 }
    const lit: number[] = []
    for (let n = 0; n <= 5600; n++) if (lightsOfBlows(n, clock, null, BLOWS, true).length) lit.push(n)
    // Each is alight from its own frame and on no frame before it; between two blows the light is out, so a gap shows.
    for (const f of Object.values(PLACES)) { expect(lit).toContain(f); expect(lit).toContain(f + STRIKE.sparks.frames - 1) }
    expect(lit[0]).toBe(514)
    for (const f of [513, 613, 713, 742, 771, 913, 1113, 1371, 1756]) expect(lit).not.toContain(f)
    // The beam's taking him and his strike on the pillar are seven frames apart: both are alight together, each a shape of its own.
    expect(lightsOfBlows(930, clock, null, BLOWS, true).length).toBe(2)
    // The single-shape call still gives the last landed alone.
    expect(lightOfBlows(1757, clock, null, BLOWS, true)).not.toBeNull()
  })
  it('puts the lamp of the white out where the blow lands on him, and leaves every other list as long as it was', () => {
    const onHim = numbers(strikesOf(1000, 60, [{ ...blow, him: true }])), onIt = numbers(strikesOf(1000, 60, [blow]))
    expect(onHim.length).toBe(onIt.length + 1)
    expect(onHim[onIt.length]).toBe(1)
    expect(onHim.slice(0, onIt.length)).toEqual(onIt)
  })
  it('throws the sparks of a swept blow on along its way, and of any other blow square to it', () => {
    const HITS = 63
    const swept = numbers(strikesOf(1000, 60, [{ ...blow, sweep: true }])), plain = numbers(strikesOf(1000, 60, [blow]))
    expect(plain[HITS + 4]).toBeCloseTo(Math.PI / 2)
    expect(swept[HITS + 4]).toBeLessThan(0.01)
    expect(swept[HITS + 7]).toBe(STRIKE.sparks.sweep)
    const down = BLOWS.find((b) => b.on === '20.2+')!
    expect(down.sweep).toBe(true)
    // The knockdown's sparks head for the left of the page and up it, the way the foot is travelling.
    expect(down.from.x).toBeGreaterThan(down.x)
    expect(down.from.y).toBeGreaterThan(down.y)
  })
  it('lets a blow say how long its sparks live', () => {
    const quick: Strike = { ...blow, frames: 12 }
    expect(strikesOf(1011, 60, [quick])).not.toBeNull()
    expect(strikesOf(1012, 60, [quick])).toBeNull()
  })
  it('switched on with a blow named by its place in the music, it stands on the frame the clock gives for that place', () => {
    const named: Blow = { on: '10.2', x: blow.x, y: blow.y, z: blow.z, from: blow.from }
    const clock = { at: (place: string): number => (place === '10.2' ? 1000 : -1), fps: 60 }
    expect(lightOfBlows(999, clock, null, [named], true)).toBeNull()
    expect(lightOfBlows(1000, clock, null, [named], true)).toEqual(strikesOf(1000, 60, [blow], () => 1))
    expect(lightOfBlows(1000, clock, null, [named], false)).toBeNull()
  })
})

describe('the second pair: two contacts on one frame', () => {
  const foot: Strike = { frame: 1000, x: 773, y: 460, z: 0, from: { x: 773, y: 360 } }
  const edge: Strike = { frame: 1000, x: 900, y: 470, z: 20, from: { x: 800, y: 470 }, him: true }
  it('gives each blow alight a shape of its own, under its own name, drawn by the beams part', () => {
    const both = lightsOf(1000, 60, [foot, edge])
    expect(both.length).toBe(2)
    expect(both.map((s) => s.id)).toEqual([BLOW_ID + '0', BLOW_ID + '1'])
    for (const s of both) { expect(s.part).toBe(PART); expect(s.id).not.toBe(PART) }
    expect([numbers(both[0])[WHITE + 1], numbers(both[0])[WHITE + 2]]).toEqual([773, 460])
    expect([numbers(both[1])[WHITE + 1], numbers(both[1])[WHITE + 2]]).toEqual([900, 470])
    // The one on him has its lamp out; the one on the floor keeps it.
    expect(numbers(both[1]).length).toBe(numbers(both[0]).length + 1)
  })
  it('each is the very light the single blow has, to the last number', () => {
    for (const n of [1000, 1001, 1007, 1015]) {
      expect(numbers(lightsOf(n, 60, [foot, edge])[0])).toEqual(numbers(strikesOf(n, 60, [foot])))
      expect(numbers(lightsOf(n, 60, [foot, edge])[1])).toEqual(numbers(strikesOf(n, 60, [edge])))
    }
  })
  it('shows the last landed first, never more than the pair, and none once their sparks are out', () => {
    const later: Strike = { ...blow, frame: 1004 }, last: Strike = { ...blow, frame: 1006, x: 300 }
    expect(lightsOf(999, 60, [foot, edge]).length).toBe(0)
    const three = lightsOf(1006, 60, [foot, later, last])
    expect(three.length).toBe(PAIRS)
    expect(numbers(three[0])[SPARKS + 1]).toBe(300)
    expect(numbers(three[1])[SPARKS + 1]).toBe(later.x)
    expect(lightsOf(1000 + STRIKE.sparks.frames, 60, [foot, edge]).length).toBe(0)
    // A blow whose sparks are out leaves its place to an older one still alight.
    const quick: Strike = { ...last, frames: 2 }
    expect(lightsOf(1008, 60, [foot, later, quick]).map((s) => numbers(s)[SPARKS + 1])).toEqual([later.x, foot.x])
  })
  it('throws up chips of the floor in place of sparks where a rocket lands by him: the same lumps, laid over the picture in the floor\'s grey, no light in them', () => {
    expect(BLOWS.filter((b) => b.chips).map((b) => b.on)).toEqual(['11.2', '11.3', '11.4'])
    for (const b of BLOWS) if (b.chips) expect([...b.chips]).toEqual([...CHIPS.grey])
    const LENGTH = 78
    const sparks = numbers(strikesOf(1004, 60, [blow])), chips = numbers(strikesOf(1004, 60, [{ ...blow, chips: CHIPS.grey }]))
    // A blow with sparks keeps its list to the last number; one with chips has the same list and seven numbers more, its grey last.
    expect(sparks.length).toBe(LENGTH)
    expect(chips.length).toBe(LENGTH + 7)
    expect(chips.slice(0, LENGTH)).toEqual(sparks)
    expect(chips.slice(LENGTH + 4)).toEqual([...CHIPS.grey])
    expect(chips[LENGTH]).toBe(0)
    // On him with no lamp, the lamp's own number stays as it was.
    expect(numbers(strikesOf(1000, 60, [{ ...blow, him: true, chips: CHIPS.grey }]))[LENGTH]).toBe(1)
    // As the part draws them: every lump alight is a body in the grey, no brighter than it; a spark is light in its own hot colour.
    const maker = parts[PART]!, ctx = { time: 0, light: () => undefined } as never
    const lumps = (list: number[]): { body: number; k: number; colour: number[] }[] => {
      const o = maker.make({} as never, ctx)
      maker.pose!(o, { id: PART, part: PART, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v: list } as never, ctx)
      const out: { body: number; k: number; colour: number[] }[] = []
      o.traverse((m) => {
        const u = ((m as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms
        if (m.visible && u?.uBody && u.uWay && (u.uWay.value as THREE.Vector3).length() > 0) out.push({ body: u.uBody.value as number, k: u.uK!.value as number, colour: (u.uColour!.value as THREE.Color).toArray().map((c) => Math.round(c * 100) / 100) })
      })
      maker.drop?.(o)
      return out
    }
    const lit = lumps(sparks), grey = lumps(chips)
    expect(lit.length).toBeGreaterThan(3)
    expect(grey.length).toBe(lit.length)
    for (const l of lit) { expect(l.body).toBe(0); expect(l.colour).not.toEqual([...CHIPS.grey]) }
    for (const g of grey) { expect(g.body).toBe(1); expect(g.colour).toEqual([...CHIPS.grey]); expect(g.k).toBeLessThanOrEqual(CHIPS.thick) }
    expect(Math.max(...CHIPS.grey)).toBeLessThan(0.6)
  })
  it('is off as it stands, and switched on gives the named blows one at a time', () => {
    const clock = { at: (place: string): number => ({ '10.2+': 614, '20.2+': 1757 })[place] ?? -1, fps: 60 }
    for (let n = 600; n <= 1800; n += 1) expect(lightsOfBlows(n, clock)).toEqual([])
    expect(lightsOfBlows(614, clock, null, BLOWS, true).length).toBe(1)
    expect(numbers(lightsOfBlows(614, clock, null, BLOWS, true)[0])).toEqual(numbers(lightOfBlows(614, clock, null, BLOWS, true)))
  })
})
