import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { BEYOND, boltOf, pulses, stormOf } from '../src/arena/beyond'
import { ROOM, roomLight, setRoomStroke } from '../src/arena/roomlight'
import { CUE, filmFrameNow, setFilmFrame } from '../src/boss/film/cues'
import { GRID, at, exact } from '../src/scenes/fight/clock'
import { SKY, groundOf, lampAt, oldFrameAt, parts, roomStrokeNow, skyAt, skyLow, skyShape, viewFor } from '../src/scenes/fight/kit/sky'

describe('the sky of the fight scene: a plain function of the frame', () => {
  it('is day before the storm comes and, once it has, the old film\'s dusk of round one or the least dusk of the storm, whichever is darker', () => {
    expect(skyAt(at(SKY.comes[0]) - 1)).toMatchObject({ storm: 0, dark: 0, flash: 0, ring: 0, stroke: -1 })
    const s = skyAt(at(SKY.comes[1]) + 1)
    expect(s.storm).toBe(1)
    expect(s.dark).toBeCloseTo(Math.max(roomLight(CUE.ROUND1), SKY.least), 3)
    for (let n = at(SKY.comes[1]) + 1; n < at('54.1'); n += 11) expect(skyAt(n).dark).toBeGreaterThanOrEqual(SKY.least - 1e-9)
  })
  it('never grows lighter from the hush to the last white, is night between them, and ends on the dusk of the first fixed frame', () => {
    let was = 0
    for (let n = at('43.1'); n < at('54.1'); n += 7) { const d = skyAt(n).dark; expect(d).toBeGreaterThanOrEqual(was - 1e-9); was = d }
    expect(skyAt(at('44.1') + 1).dark).toBe(1)
    expect(skyAt(at('54.1') - 1).dark).toBe(1)
    expect(skyAt(at('56.1') - 1).dark).toBeCloseTo(roomLight(CUE.WALK), 6)
  })
  it('is never darker than night nor lighter than day, and has no jump of the dusk from one frame to the next', () => {
    let was = skyAt(at('5.1')).dark
    for (let n = at('5.1'); n < at('56.1'); n++) {
      const d = skyAt(n).dark
      expect(d).toBeGreaterThanOrEqual(0)
      expect(d).toBeLessThanOrEqual(1)
      expect(Math.abs(d - was), `frame ${n}`).toBeLessThan(0.03)
      was = d
    }
  })
  it('strikes on each white at its strength, over its place, and on no frame before the first', () => {
    for (const [i, w] of SKY.whites.entries()) {
      const s = skyAt(at(w.at))
      expect(s.flash).toBeCloseTo(w.strong, 6)
      expect([s.stroke, s.x, s.y]).toEqual([i, w.over[0], w.over[1]])
    }
    expect(skyAt(at(SKY.whites[0]!.at) - 1)).toMatchObject({ flash: 0, stroke: -1 })
    expect(skyAt(at('56.1') - 1).flash).toBeLessThan(0.05)
  })
  it('gives the same answer for a frame whenever it is asked, in any order', () => {
    const a = skyAt(at('24.2')), b = skyAt(at('43.2'))
    expect(skyAt(at('43.2'))).toEqual(b)
    expect(skyAt(at('24.2'))).toEqual(a)
  })
  it('names its places in the order of the clock, so that a dropped bar leaves them in order', () => {
    for (const names of [[...SKY.dusk.map((k) => k[0]), SKY.settles[0]], SKY.whites.map((w) => w.at), [...SKY.comes], [...SKY.ring.opens, ...SKY.ring.closes]])
      for (let i = 1; i < names.length; i++) expect(exact(names[i]!), names[i]).toBeGreaterThanOrEqual(exact(names[i - 1]!))
  })
  it('wears the storm\'s own slate through round one, takes it back as the dusk deepens, and holds the old film\'s cloud from the night to the last frame', () => {
    expect(skyAt(at(SKY.comes[0]) - 1)).toMatchObject({ heavy: 0, hard: 0 })
    for (const p of ['9.3', '12.2', '15.2', '23.3', '36.1', '43.1']) expect(skyAt(at(p)).heavy, p).toBeCloseTo(1, 6)
    expect(skyAt(at('24.2')).heavy).toBeLessThan(0.2)
    for (let n = at(SKY.night[1]) + 1; n < at('56.1'); n += 5) expect(skyAt(n).heavy, `frame ${n}`).toBe(0)
    expect(skyAt(at(SKY.leaves[0]) - 1).hard).toBe(1)
    for (let n = at(SKY.leaves[1]) + 1; n < at('56.1'); n += 5) expect(skyAt(n).hard, `frame ${n}`).toBe(0)
    let was = skyAt(at('5.1'))
    for (let n = at('5.1'); n < at('56.1'); n++) {
      const s = skyAt(n)
      expect(Math.abs(s.heavy - was.heavy), `frame ${n}`).toBeLessThan(0.08)
      expect(Math.abs(s.hard - was.hard), `frame ${n}`).toBeLessThan(0.08)
      was = s
    }
    expect(SKY.edge[1] - SKY.edge[0]).toBeLessThan(BEYOND.deck.open[1] - BEYOND.deck.open[0])
    expect(Math.max(...SKY.slate)).toBeLessThan(Math.min(...BEYOND.day.gap))
    expect(SKY.warm).toBeLessThan(1)
  })
  it('asks the old sky for the storm it means', () => {
    for (const k of [0, 0.2, 0.5, 0.8, 1]) expect(stormOf(viewFor(k, 0)).amount).toBeCloseTo(k, 3)
  })
  it('lays one shape of its own part, and looks straight down where the camera gives no lens', () => {
    const s = skyShape({ n: at('10.1'), seq: 's0' } as never)
    expect(s.part).toBe('fight-sky')
    expect(s.v).toHaveLength(14)
    expect(skyLow({ n: 0, seq: 's0' } as never)).toBe(0)
  })
})

describe('the bolt of the fight\'s sky: the old film\'s frame around the sky\'s own posing', () => {
  const marked = SKY.whites.filter((w) => w.bolt)
  const stands = Math.round(SKY.strike.stands * GRID.fps), again = Math.round(SKY.strike.again * GRID.fps)
  const first = (w: (typeof marked)[number], i: number): number => at(w.at) + i * again
  it('gives the old film\'s frame of the stroke each strike borrows on the frames its bolt stands, and none on any other frame', () => {
    expect(stands).toBeGreaterThan(0)
    expect(again).toBeGreaterThan(stands)
    for (const w of marked) w.bolt!.forEach((old, i) => {
      for (let f = 0; f < stands; f++) expect(oldFrameAt(first(w, i) + f)).toBe(pulses()[old]! + f)
      expect(oldFrameAt(first(w, i) - 1)).toBe(-1)
      expect(oldFrameAt(first(w, i) + stands)).toBe(-1)
    })
    let on = 0
    for (let n = at('1.1'); n < at('56.1'); n++) if (oldFrameAt(n) >= 0) on++
    expect(on).toBe(marked.reduce((sum, w) => sum + w.bolt!.length, 0) * stands)
    for (const w of SKY.whites) if (!w.bolt) expect(oldFrameAt(at(w.at))).toBe(-1)
  })
  it('lights the cloud with every white: each names a cell of its own, lifts the old film\'s cap on a lit cloud, and hardens the low dark layer', () => {
    expect(new Set(SKY.whites.map((w) => w.cell.join())).size).toBe(SKY.whites.length)
    expect(SKY.cloud).toBeGreaterThan(BEYOND.deck.wide)
    expect(SKY.lifts).toBeGreaterThan(0)
    expect(SKY.scud.open[1] - SKY.scud.open[0]).toBeLessThan(BEYOND.depth.scud.open[1] - BEYOND.depth.scud.open[0])
    const src = readFileSync(path.resolve(__dirname, '../src/scenes/fight/kit/sky.ts'), 'utf8')
    expect(src).toContain('u.uFlared.value = Math.max(u.uFlared.value, lowLens ? Math.min(1, flash * SKY.lifts) : 0)')
  })
  it('keeps the bolt\'s light on the things beside him alight after the bolt is out: from the bolt\'s last frame it dies as the white dies, and no frame cuts it off', () => {
    for (const w of marked) w.bolt!.forEach((old, i) => {
      const share = SKY.strike.share[i]!, step = Math.exp(-1 / GRID.fps / w.dies)
      for (let f = 0; f < stands; f++) expect(lampAt(first(w, i) + f)).toEqual({ k: share, of: pulses()[old]! + f })
      const last = pulses()[old]! + stands - 1
      expect(boltOf(last, viewFor(1, 0)).k).toBeGreaterThan(0)
      for (let f = stands; f < again && oldFrameAt(first(w, i) + f) < 0; f++) {
        const now = lampAt(first(w, i) + f)
        expect(now.of).toBe(last)
        expect(now.k).toBeCloseTo(share * step ** (f - stands + 1), 9)
      }
    })
    expect(lampAt(at(marked[0]!.at) - 1)).toEqual({ k: 0, of: -1 })
    for (let n = at('1.1'); n < at('56.1'); n++) {
      const a = lampAt(n), b = lampAt(n + 1)
      if (oldFrameAt(n) >= 0 || oldFrameAt(n + 1) >= 0) continue
      expect(b.k).toBeLessThanOrEqual(a.k)
      expect(a.k - b.k).toBeLessThan(0.1)
    }
    for (const w of SKY.whites) if (!w.bolt) expect(lampAt(at(w.at)).k).toBe(0)
    const src = readFileSync(path.resolve(__dirname, '../src/scenes/fight/kit/sky.ts'), 'utf8')
    expect(src).toContain('lit.intensity = lamp.k * BEYOND.bolt.near.rim')
  })
  it('strikes twice with two lines: the second strike borrows another old stroke than the first and is the weaker', () => {
    for (const w of marked) {
      expect(w.bolt!.length).toBe(SKY.strike.share.length)
      expect(new Set(w.bolt).size).toBe(w.bolt!.length)
      expect(skyAt(first(w, 1)).flash).toBeGreaterThan(skyAt(first(w, 1) - 1).flash)
      expect(skyAt(first(w, 1)).flash).toBeLessThan(skyAt(first(w, 0)).flash)
    }
  })
  it('borrows frames of the old power-up only, where the old sky strikes beside him and nothing else of the old film begins', () => {
    for (let n = at('1.1'); n < at('56.1'); n++) {
      const f = oldFrameAt(n)
      if (f >= 0) { expect(f).toBeGreaterThan(CUE.POWERUP); expect(f).toBeLessThan(CUE.ROUND2) }
    }
    for (const w of marked) w.bolt!.forEach((_, i) => {
      const s = boltOf(oldFrameAt(first(w, i)), viewFor(1, 0))
      expect(s.live).toBe(true)
      expect(s.k).toBe(1)
      expect(Math.hypot(s.x - SKY.wake[0], s.y - SKY.wake[1])).toBeLessThan(300)
    })
  })
  it('sets the old film\'s frame in the kit maker alone, inside one posing, and puts it back in a finally', () => {
    const src = readFileSync(path.resolve(__dirname, '../src/scenes/fight/kit/sky.ts'), 'utf8')
    expect(src.match(/setFilmFrame\(/g)?.length).toBe(2)
    expect(src).toMatch(/const was = filmFrameNow\(\)\s+setFilmFrame\(old\)\s+const lit = roomStrokeNow\(\)\s+try \{ sky\?\.pose\(view, low\) \} finally \{ setFilmFrame\(was\); setRoomStroke\(lit\) \}/)
    expect(src.match(/setRoomStroke\(/g)?.length).toBe(1)
    const root = path.resolve(__dirname, '../src/scenes/fight')
    for (const d of readdirSync(root)) if (/^s\d-/.test(d)) for (const f of readdirSync(path.join(root, d))) if (f === 'sky.ts' || f === 'words.ts') expect(readFileSync(path.join(root, d, f), 'utf8')).not.toContain('setFilmFrame')
    expect(readFileSync(path.join(root, 'kit/words.ts'), 'utf8')).not.toContain('setFilmFrame')
  })
  it('leaves the room\'s stroke light as it found it on a frame with a bolt, whatever it stood at', () => {
    const made = parts['fight-sky']!
    const o = made.make({} as never, {} as never)
    const shape = skyShape({ n: at(marked[0]!.at), seq: 's3' } as never)
    expect(shape.v?.[9]).toBe(pulses()[marked[0]!.bolt![0]!])
    for (let n = at('1.1'); n < at('56.1'); n++) { const f = oldFrameAt(n); if (f >= 0) expect(roomLight(f)).toBeGreaterThan(0.5) }
    for (const stood of [0, 0.2, 0.55, 0.8, 1]) {
      setRoomStroke(stood)
      made.pose?.(o, shape, {} as never)
      expect(filmFrameNow()).toBeNull()
      setFilmFrame(pulses()[0]!)
      try { if (stood === 0) expect(roomStrokeNow()).toBe(0); else expect(roomStrokeNow()).toBeCloseTo(stood, 9) } finally { setFilmFrame(null) }
    }
    setRoomStroke(0)
    made.drop?.(o)
  })
  it('differs on a frame with a bolt from the frame after it by the bolt alone: the broken ground beyond the floor keeps the day\'s light and the cold lamp burns on', () => {
    const made = parts['fight-sky']!
    const o = made.make({} as never, {} as never)
    const ground = groundOf(o)!
    expect(Object.keys(ground)).toEqual(expect.arrayContaining(['uHazeK', 'uLitK', 'uFoot']))
    const lamps: THREE.DirectionalLight[] = []
    o.traverse((m) => { const l = m as THREE.DirectionalLight; if (l.isDirectionalLight && l.color.equals(new THREE.Color(...ROOM.rim.colour))) lamps.push(l) })
    expect(lamps).toHaveLength(1)
    const lamp = lamps[0]!, where = new THREE.Vector3()
    const pose = (n: number): { k: number; way: number[]; ground: number[]; on: boolean } => {
      const shape = skyShape({ n, seq: 's3' } as never)
      shape.v![5] = 1
      made.pose?.(o, shape, {} as never)
      where.copy(lamp.position).normalize()
      return { k: lamp.visible ? lamp.intensity : 0, way: where.toArray().map((v) => Math.round(v * 1e6) / 1e6), ground: [ground.uHazeK!.value, ground.uLitK!.value, ground.uFoot!.value.z], on: lamp.visible }
    }
    for (const w of marked) w.bolt!.forEach((_, i) => {
      const last = pose(first(w, i) + stands - 1), after = pose(first(w, i) + stands), before = pose(first(w, 0) - 1)
      expect(last.ground).toEqual([0, 0, 0])
      expect(after.ground).toEqual(last.ground)
      expect(last.on && after.on).toBe(true)
      expect(after.way).toEqual(last.way)
      expect(after.k).toBeLessThan(last.k)
      expect(after.k).toBeCloseTo(last.k * Math.exp(-1 / GRID.fps / w.dies), 6)
      expect(pose(first(w, i)).k).toBeCloseTo(BEYOND.bolt.near.rim * SKY.strike.share[i]!, 6)
      if (i === 0 && w === marked[0]) expect(before.on).toBe(false)
    })
    made.drop?.(o)
  })
  it('draws the bolt from the cloud down: larger about its foot on the frames it stands under a low lens, and at the old sky\'s own size on every other frame', () => {
    const made = parts['fight-sky']!
    const o = made.make({} as never, {} as never)
    const bolts: THREE.Object3D[] = []
    o.traverse((m) => { const u = ((m as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms; if (u?.uHard && u.uSharp) bolts.push(m) })
    expect(bolts.length).toBeGreaterThan(0)
    const pose = (n: number, low: number): void => { const shape = skyShape({ n, seq: 's3' } as never); shape.v![5] = low; made.pose?.(o, shape, {} as never) }
    const plain = (): void => { for (const m of bolts) { expect(m.scale.toArray()).toEqual([1, 1, 1]); expect(m.position.toArray()).toEqual([0, 0, 0]) } }
    for (const w of marked) w.bolt!.forEach((stroke, i) => {
      const n = first(w, i), old = oldFrameAt(n), s = skyAt(n), struck = boltOf(old, viewFor(s.storm, s.seconds))
      expect(struck.high).toBeGreaterThan(0)
      expect(struck.high).toBeLessThan(SKY.strike.from)
      pose(n, 1)
      const by = SKY.strike.from / struck.high, foot = new THREE.Vector3(struck.x - 960, 540 - struck.y, 0)
      for (const m of bolts) {
        expect(m.scale.x).toBeCloseTo(by, 9)
        expect(m.scale.z).toBeCloseTo(by, 9)
        m.updateMatrix()
        const stays = foot.clone().applyMatrix4(m.matrix), top = new THREE.Vector3(foot.x, foot.y, struck.high).applyMatrix4(m.matrix)
        expect(stays.distanceTo(foot)).toBeLessThan(1e-6)
        expect(top.z).toBeCloseTo(SKY.strike.from, 6)
      }
      pose(n + stands, 1)
      plain()
      pose(n, 0)
      plain()
      expect(stroke).toBeGreaterThanOrEqual(0)
    })
    pose(first(marked[0]!, 0) - 1, 1)
    plain()
    made.drop?.(o)
  })
  it('has shut the ring over his power-up by the first frame of 25.1, and holds it open while he powers up', () => {
    expect(skyAt(at('25.1')).ring).toBe(0)
    expect(skyAt(at('25.1') + 40).ring).toBe(0)
    expect(skyAt(at('24.3') - 1).ring).toBe(1)
    expect(skyAt(at('24.3') + 10).ring).toBeGreaterThan(0)
    expect(skyAt(at('24.3') + 10).ring).toBeLessThan(1)
  })
  it('leaves the old film\'s frame as it found it, on a frame with a bolt and on a frame without', () => {
    expect(filmFrameNow()).toBeNull()
    const made = parts['fight-sky']!
    const o = made.make({} as never, {} as never)
    for (const p of ['10.1', marked[0]!.at, '43.3']) {
      const shape = skyShape({ n: at(p), seq: 's3' } as never)
      expect((shape.v?.[9] ?? -1) >= 0, p).toBe(p === marked[0]!.at)
      made.pose?.(o, shape, {} as never)
      expect(filmFrameNow(), p).toBeNull()
    }
    made.drop?.(o)
    expect(filmFrameNow()).toBeNull()
  })
})
