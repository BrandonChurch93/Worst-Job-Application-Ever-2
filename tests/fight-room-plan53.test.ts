// The room on the second clock of the fight, the cut of 53 bars (src/scenes/fight/kit/room.ts read with clock/plan.json naming "plan53").
// The 55 bar cut's own film is proved unchanged elsewhere (by value on every scene frame and by hash on drawn frames); this file reads the second lay.
import * as THREE from 'three'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { slabPose } from '../src/arena/lava/slabs'
import { CUE } from '../src/boss/film/cues'

type RoomFile = typeof import('../src/scenes/fight/kit/room')
type ClockFile = typeof import('../src/scenes/fight/clock/plan53')
let room: RoomFile, clock: ClockFile

beforeAll(async () => {
  vi.resetModules()
  vi.doMock('../src/scenes/fight/clock/plan.json', () => ({ default: { plan: 'plan53' } }))
  room = await import('../src/scenes/fight/kit/room')
  clock = await import('../src/scenes/fight/clock/plan53')
})

const first = (cue: string, early = 0): number => Math.ceil(clock.exact(cue) - early)
// How far a place on the page stands above the floor's rest once its slab is posed.
const heightAt = (slabs: ReturnType<RoomFile['roomSlabsAt']>, slab: number, x: number, y: number): number =>
  new THREE.Vector3(x - 960, 540 - y, 0).applyMatrix4(room.roomSlabMatrix(slab, slabs?.[slab])).z

describe('the room on the cut of 53 bars', () => {
  it('each standing piece is spent once, on its own place of the music', () => {
    const spent: [string, string, number][] = [
      ['pillar.1', '14.4', 0], ['pane.0', '21.1', 4], ['pillar.2', '21.1', 0], ['pillar.0', '32.1', 0], ['pane.1', '34.4', 0],
      ['pillar.6', '37.4', 0], ['pillar.3', '37.4+', -36], ['pillar.4', '46.1', 0], ['pillar.5', '50.4', 0], ['pillar.7', '52.1', 0]
    ]
    expect(room.ROOM_FALLS.length).toBe(10)
    for (const [id, cue, early] of spent) {
      const n = first(cue, early)
      expect((room.roomStateAt(n - 1).down ?? []).includes(id), `${id} stands before ${cue}`).toBe(false)
      expect((room.roomStateAt(n).down ?? []).includes(id), `${id} is down from ${cue}`).toBe(true)
    }
    expect(room.roomStateAt(first('9.1')).down).toEqual([])
    expect(room.roomStateAt(first('21.1') - 4).down).toEqual(['pillar.1', 'pane.0'])
  })

  it('the guns: gun 2 dead on 31.3 and still standing, gun 0 gone on 36.2+, guns 1 and 3 dead on 52.3 and 52.4', () => {
    const g = (cue: string, back = 0) => room.roomStateAt(first(cue) - back).guns!
    expect(g('31.3', 1)[2].dead).toBe(false)
    expect(g('31.3')[2].dead).toBe(true)
    expect([g('31.3')[2].gone, g('52.4')[2].gone, g('52.4')[2].dead]).toEqual([false, false, true])
    expect(g('36.2+', 1)[0].gone).toBe(false)
    expect(g('36.2+')[0].gone).toBe(true)
    expect(g('52.3', 1)[1].dead).toBe(false)
    expect(g('52.3')[1].dead).toBe(true)
    expect(g('52.4', 1)[3].dead).toBe(false)
    expect(g('52.4')[3].dead).toBe(true)
  })

  it('the floor lies at rest from the page break to the slam, and nothing of the 55 bar cut is left in round one', () => {
    for (let n = first('5.4+') + 1; n < clock.at('10.2+'); n++) expect(room.roomSlabsAt(n)).toBeUndefined()
    for (let n = first('12.1') + 1; n < first('16.3'); n++) expect(room.roomSlabsAt(n)).toBeUndefined()
  })

  it('the fling of bar 9: dust and three small rocks where his tip bites, dust where he comes down flat and with his slide, and no slab moves', () => {
    expect(clock.at('9.3')).toBe(514)
    const at = (frame: number, x: number, y: number) => (room.roomDustAt(frame)?.rings ?? []).some((r) => r.x === x && r.y === y)
    expect((room.roomDustAt(520)?.rings ?? []).length).toBe(0)
    expect([at(520, 1117, 745), at(521, 1117, 745)]).toEqual([false, true])
    const rocks = room.roomRocksAt(524) ?? []
    expect(rocks.length).toBe(3)
    // No rock flies toward the cap's side of the bite.
    const toCap = Math.atan2(590 - 745, 1220 - 1117)
    for (const r of rocks) expect(Math.abs(Math.atan2(Math.sin(Math.atan2(r.y - 745, r.x - 1117) - toCap), Math.cos(Math.atan2(r.y - 745, r.x - 1117) - toCap)))).toBeGreaterThan(1)
    expect([at(524, 1075, 714), at(525, 1075, 714)]).toEqual([false, true])
    // The slide's dust is laid at his own places on his own frames, the last two frames before he rests on 539.
    const slide: [number, number, number][] = [[528, 1041, 683], [531, 1019, 654], [534, 1007, 631], [537, 1001, 616]]
    for (const [frame, x, y] of slide) expect([at(frame - 1, x, y), at(frame, x, y)], `slide ${frame}`).toEqual([false, true])
    for (let n = 510; n < 560; n++) expect(room.roomSlabsAt(n)).toBeUndefined()
  })

  it('the slam of 10.2+ drives its slab down at the place within three frames, holds it, and lets it back by 11.1', () => {
    const n = first('10.2+'), slab = room.roomDriven(1000, 612, 22, 0.5).slab
    expect(heightAt(room.roomSlabsAt(n + 3), slab, 1000, 612)).toBeLessThan(-20)
    // The floor gives from the whole frame of the contact, not the frame after, and not before.
    expect(clock.at('10.2+')).toBe(614)
    expect(room.roomSlabsAt(613)).toBeUndefined()
    expect(heightAt(room.roomSlabsAt(614), slab, 1000, 612)).toBeLessThan(-3)
    expect(heightAt(room.roomSlabsAt(first('10.4') - 1), slab, 1000, 612)).toBeLessThan(-20)
    expect(room.roomSlabsAt(first('11.1') + 1)).toBeUndefined()
    const dust = room.roomDustAt(n + 3), rocks = room.roomRocksAt(n + 3)
    expect(dust?.rings?.length).toBe(1)
    expect(rocks?.length ?? 0).toBeGreaterThan(0)
  })

  it('the three rockets of bar 11, a beat apart: the room answers the first two within three frames where he lies, the third under its burst on its own frame, and dust where he lands flat', () => {
    // The contacts as the clock names them (the whole frame nearest the beat): the room is there within three frames of each.
    expect([clock.at('11.2'), clock.at('11.3'), clock.at('11.4')]).toEqual([714, 743, 772])
    const rings = (cue: string) => room.roomDustAt(clock.at(cue) + 3)?.rings ?? []
    expect(rings('11.2').some((r) => r.x === 920 && r.y === 585)).toBe(true)
    expect(rings('11.3').some((r) => r.x === 914 && r.y === 584.5)).toBe(true)
    const third = (frame: number) => (room.roomRocksAt(frame) ?? []).length
    expect(third(clock.at('11.4'))).toBeGreaterThan(third(clock.at('11.4') - 1))
    expect((room.roomDustAt(clock.at('11.4') + 5)?.rings ?? []).some((r) => r.x === 731 && r.y === 410)).toBe(false)
    expect(room.roomDriven(788, 510, 7, 0.5).slab).toBe(0)
    const lands = (frame: number) => (room.roomDustAt(frame)?.rings ?? []).some((r) => r.x === 749 && r.y === 450)
    expect([lands(794), lands(795)]).toEqual([false, true])
    expect(room.roomDustAt(clock.at('11.2') - 1)?.rings ?? []).toEqual([])
    // Dust runs with him as the second rocket knocks him along, between the two ends, and is at the far end when he rests.
    expect((room.roomDustAt(750)?.rings ?? []).some((r) => r.x < 914 && r.x > 788 && r.y < 584.5 && r.y > 510)).toBe(true)
    expect((room.roomDustAt(757)?.rings ?? []).some((r) => r.x === 788 && r.y === 510)).toBe(true)
    expect(heightAt(room.roomSlabsAt(clock.at('11.2') + 3), 0, 920, 585)).toBeLessThan(-6)
    const both = room.roomSlabsAt(first('11.4') + 6)
    for (const [x, y] of [[920, 585], [788, 510]] as const) {
      expect(heightAt(both, 0, x, y)).toBeLessThan(-6)
      expect(heightAt(both, 0, x, y)).toBeGreaterThan(-20)
    }
    expect(heightAt(room.roomSlabsAt(first('12.1')), 0, 788, 510)).toBeCloseTo(0, 5)
    expect((room.roomRocksAt(first('11.4') + 3) ?? []).length).toBeLessThanOrEqual(44)
  })

  it('the seesaw of 17.1: the foot end of the middle slab goes down 20 and its far edge kicks up, the slab whole', () => {
    const s = room.roomSlabsAt(first('17.1') + 6)
    expect(heightAt(s, 0, 773, 460)).toBeLessThan(-18)
    expect(heightAt(s, 0, 1300, 700)).toBeGreaterThan(25)
    expect(s?.filter((p, i) => i !== 0 && (p.lift !== 0 || p.tiltX !== 0 || p.tiltY !== 0)).length).toBe(0)
  })

  it('the middle slab bows from 48.3, is about 20 down on 48.4, and is flat again by 49.1', () => {
    expect(room.roomSlabsAt(first('48.3') - 1)).toBeUndefined()
    const mid = heightAt(room.roomSlabsAt(first('48.3') + 14), 0, 829, 544)
    expect(mid).toBeLessThan(-5)
    expect(mid).toBeGreaterThan(-20)
    expect(heightAt(room.roomSlabsAt(first('48.4')), 0, 829, 544)).toBeLessThan(-19)
    expect(room.roomSlabsAt(first('49.1') + 1)).toBeUndefined()
  })

  it('the ladder of the pin: dust drops off the top of pillar 1 on 13.2+, chips fly off it on 13.4, it leans on 14.1 toward where its top will lie', () => {
    const top = (cue: string, after: number) => (room.roomDustAt(clock.at(cue) + after)?.rings ?? []).find((r) => r.x === 577 && r.y === 352)
    expect(top('13.2+', -1)).toBeUndefined()
    expect(top('13.2+', 3)!.up!).toBeGreaterThan(180)
    expect(top('13.2+', 20)!.up!).toBeLessThan(top('13.2+', 3)!.up!)
    expect(top('13.4', 3)!.up!).toBeGreaterThan(180)
    const chips = (after: number) => (room.roomRocksAt(clock.at('13.4') + after) ?? []).filter((r) => Math.hypot(r.x - 577, r.y - 352) < 160 && r.z > 60)
    expect(chips(-3).length).toBe(0)
    expect(chips(3).length).toBeGreaterThan(3)
    expect(chips(3).every((r) => Math.max(...r.size) <= 13)).toBe(true)
    expect(room.roomStateAt(first('14.1') - 1).lean).toBeUndefined()
    const tip = room.roomStateAt(first('14.1') + 3).lean!['pillar.1']!
    expect(Math.hypot(tip[0], tip[1]) * 180 / Math.PI).toBeCloseTo(room.ROOM_PIN.lean.degrees, 5)
    // Its top goes left and up the page: toward (483,308) from its foot at (577,352).
    expect(tip[1]).toBeLessThan(0)
    expect(tip[0]).toBeLessThan(0)
    expect(room.roomStateAt(first('13.1')).slabs).toEqual(room.roomStateAt(first('14.3')).slabs)
  })

  it('his shadow, a trial: a dark soft disc beside him in bar 19 alone, wider and fainter the higher he is, and none without his cell', () => {
    const mid = Math.round((first('19.1') + first('20.1')) / 2)
    const low = room.roomShadowOf({ x: 1007, y: 871, z: 0 }, mid), high = room.roomShadowOf({ x: 1007, y: 871, z: 300 }, mid)
    expect(low).toEqual([1007 + 8, 871 + 12, room.ROOM_SHADOW.wide, room.ROOM_SHADOW.dark])
    expect(high[2]!).toBeGreaterThan(low[2]!)
    expect(high[3]!).toBeLessThan(low[3]! / 2)
    expect(room.roomShadowOf({ x: 1007, y: 871, z: 0 }, first('19.1') - 1)).toEqual([])
    expect(room.roomShadowOf({ x: 1007, y: 871, z: 0 }, first('20.1'))).toEqual([])
    expect(room.roomShadowOf({ x: 1007, y: 871, z: 0 }, first('19.1'))[3]!).toBeLessThan(room.ROOM_SHADOW.dark / 2)
    expect(room.roomShadowOf({ x: 1007, y: 871, z: 0 }, first('16.3'))).toEqual([])
    expect(room.roomStateAt(mid).shadow).toBeUndefined()
  })

  it('he comes down on 42.1 on flat floor: dust in a ring round his first touch, no rock thrown and no slab moved', () => {
    const n = clock.at('42.1') + 3
    expect((room.roomDustAt(n)?.rings ?? []).some((r) => r.x === 350 && r.y === 517)).toBe(true)
    expect(room.roomRocksAt(n)).toBeUndefined()
    expect(room.roomSlabsAt(n)).toBeUndefined()
  })

  it('bars 29 to 34: the slabs under the skid, the pin and the stamp go down on their beats, are held and come back; pillar 0 leaves on 32.1', () => {
    const rows: [string, number, number, string, string][] = [['30.3', 1048.5, 568, '31.3', '32.1'], ['32.4+', 442, 548, '33.2+', '33.3'], ['33.4+', 484, 561, '34.1', '34.2']]
    for (const [cue, x, y, holds, back] of rows) {
      const slab = room.roomDriven(x, y, 12, 0.5).slab
      expect(heightAt(room.roomSlabsAt(first(cue) - (cue === '32.4+' ? 2 : 1)), slab, x, y), `flat before ${cue}`).toBeCloseTo(0, 5)
      expect(heightAt(room.roomSlabsAt(first(cue) + 3), slab, x, y), `down on ${cue}`).toBeLessThan(-10)
      expect(heightAt(room.roomSlabsAt(first(holds) - 1), slab, x, y), `held to ${holds}`).toBeLessThan(-10)
      expect(heightAt(room.roomSlabsAt(first(back) + 1), slab, x, y), `flat by ${back}`).toBeCloseTo(0, 5)
    }
    const dust = (cue: string, x: number, y: number) => (room.roomDustAt(first(cue) + 3)?.rings ?? []).some((r) => r.x === x && r.y === y)
    expect([(room.roomDustAt(first('29.1') + 4)?.rings ?? []).some((r) => r.y === 530 && r.x >= 701 && r.x <= 741), dust('30.3', 1021, 767), dust('30.3', 1076, 369), dust('32.1', 185, 372), dust('33.2+', 442, 548)]).toEqual([true, true, true, true, true])
    // The skid's end: both hind prints go down about 12 and the forefeet keep the floor within 3.
    const held = room.roomSlabsAt(first('30.3') + 12), mid = room.roomDriven(1048.5, 568, 12, 0.18).slab
    for (const [x, y] of [[1021, 767], [1076, 369]] as const) { expect(room.roomDriven(x, y, 0, 0).slab).toBe(mid); expect(heightAt(held, mid, x, y)).toBeLessThan(-10); expect(heightAt(held, mid, x, y)).toBeGreaterThan(-14) }
    for (const [x, y] of [[701, 711], [646, 426]] as const) { expect(room.roomDriven(x, y, 0, 0).slab).toBe(mid); expect(Math.abs(heightAt(held, mid, x, y))).toBeLessThan(3) }
    expect(dust('29.1+', 740, 535)).toBe(false)
    expect((room.roomDustAt(Math.round((first('30.2+') + first('30.3')) / 2))?.rings ?? []).length).toBeGreaterThan(0)
  })

  it('bars 33 and 37: dust with the hull as it is blasted and driven back, a puff where the plate lands, pillar 6 and the two hind slabs of the lean', () => {
    const rings = (frame: number) => room.roomDustAt(frame)?.rings ?? []
    const at = (frame: number, x: number, y: number) => rings(frame).some((r) => r.x === x && r.y === y)
    // The blast of 33.4: nothing of the ride on the beat's own frame, dust between its two ends after it.
    expect(clock.at('33.4')).toBe(3286)
    expect(rings(3286).some((r) => r.y === 704)).toBe(false)
    expect(rings(3292).some((r) => r.y === 704 && r.x >= 660 && r.x <= 700)).toBe(true)
    expect([at(3303, 680, 1010), at(3306, 680, 1010)]).toEqual([false, true])
    // The drive back of 37.3: ten footfalls and the first, eleven places from (800,691) to (1200,722), none before the frame after the blow.
    expect(clock.at('37.3')).toBe(3715)
    expect(rings(3715).some((r) => r.y >= 691 && r.y <= 722 && r.x >= 800 && r.x <= 1200)).toBe(false)
    expect(rings(3718).some((r) => r.y >= 691 && r.y < 702 && r.x >= 800 && r.x < 900)).toBe(true)
    expect(at(3752, 1200, 722)).toBe(true)
    // Pillar 6 on 37.4, and the lean of 37.4+: each hind foot on its own slab, down and held to 38.1, flat again after.
    expect(at(clock.at('37.4') + 3, 1397, 722)).toBe(true)
    const left = room.roomDriven(1348, 926, 12, 0.5).slab, right = room.roomDriven(1348, 531, 12, 0.5).slab
    expect(left).not.toBe(right)
    const held = room.roomSlabsAt(first('38.1') - 1)
    expect(heightAt(held, left, 1348, 926)).toBeLessThan(-10)
    expect(heightAt(held, right, 1348, 531)).toBeLessThan(-10)
    expect(room.roomSlabsAt(first('37.4+') - 1)).toBeUndefined()
    expect(room.roomSlabsAt(first('38.1+') + 1)).toBeUndefined()
  })

  it('bars 36 and 37: dust under the three feet the burst drives, dust and small rocks where each of the six heavy shots lands, a small puff under each stamped foot, no slab moved, all of it low, and nothing left on 40.4+', () => {
    const rings = (frame: number) => room.roomDustAt(frame)?.rings ?? []
    const at = (frame: number, x: number, y: number) => rings(frame).some((r) => r.x === x && r.y === y && r.thick > 0)
    // The burst of 36.1: nothing on the beat's own frame; dust under each driven foot from the frame after, along its way, and all of it gone by 36.2.
    expect(clock.at('36.1')).toBe(3543)
    expect(rings(3543)).toEqual([])
    for (const [x, y] of [[484, 558], [890, 894], [887, 515]] as const) expect([at(3543, x, y), at(3544, x, y)]).toEqual([false, true])
    expect([at(3546, 486, 542), at(3547, 486, 542), at(3547, 861, 884), at(3544, 899, 523), at(3545, 899, 523)]).toEqual([false, true, true, false, true])
    expect(rings(clock.at('36.2'))).toEqual([])
    // The six heavy shots: on each landing frame dust at its place and rocks in the air, neither a frame sooner.
    expect(clock.at('36.3')).toBe(3600)
    const shots = [[3600, 1316, 369], [3612, 1283, 771], [3624, 457, 701], [3636, 1115, 895], [3648, 1004, 258], [3661, 676, 269]] as const
    expect(room.roomRocksAt(3599) ?? []).toEqual([])
    shots.forEach(([n, x, y]) => {
      expect([at(n - 1, x, y), at(n, x, y)], `the shot of ${n}`).toEqual([false, true])
      const by = (frame: number): number => (room.roomRocksAt(frame) ?? []).filter((q) => Math.hypot(q.x - x, q.y - y) < 60).length
      expect([by(n - 1), by(n)], `rocks of the shot of ${n}`).toEqual([0, 5])
      // No rock of a shot is thrown toward the middle of the machine.
      const toward = Math.atan2(692 - y, 790 - x)
      for (const r of (room.roomRocksAt(n + 6) ?? []).filter((q) => Math.hypot(q.x - x, q.y - y) < 60)) expect(Math.abs(Math.atan2(Math.sin(Math.atan2(r.y - y, r.x - x) - toward), Math.cos(Math.atan2(r.y - y, r.x - x) - toward)))).toBeGreaterThan(1)
    })
    // The pawing: a puff under each stamped foot on its half-beat, not before, and gone before the same foot comes down again.
    const stamps = [['36.4+', 879, 538], ['37.1', 829, 487], ['37.1+', 879, 538], ['37.2', 829, 487], ['37.2+', 879, 538]] as const
    expect(stamps.map(([cue]) => clock.at(cue))).toEqual([3643, 3658, 3672, 3686, 3700])
    for (const [cue, fore, hind] of stamps) {
      const n = clock.at(cue)
      expect([at(n - 1, 661, fore), at(n, 661, fore), at(n + 15, 661, fore)], `left fore on ${cue}`).toEqual([false, true, false])
      expect([at(n - 1, 1036, hind), at(n, 1036, hind), at(n + 15, 1036, hind)], `right hind on ${cue}`).toEqual([false, true, false])
    }
    // Low and short: from the burst to the blow of 37.3 no dust stands higher than 50, no rock rises over 70, never more than fifteen rocks, no slab moves.
    for (let n = 3543; n < clock.at('37.3'); n++) {
      for (const r of rings(n)) expect(r.wide, `dust on ${n}`).toBeLessThanOrEqual(50)
      const rocks = room.roomRocksAt(n) ?? []
      expect(rocks.length, `rocks on ${n}`).toBeLessThanOrEqual(15)
      for (const r of rocks) expect(r.z, `a rock on ${n}`).toBeLessThanOrEqual(70)
      expect(room.roomSlabsAt(n), `slabs on ${n}`).toBeUndefined()
    }
    expect(rings(clock.at('37.3'))).toEqual([])
    // The row that stood on 40.4+ is the second shot's now: nothing of the room answers there, and its slab lies flat.
    expect(clock.at('40.4+')).toBe(4101)
    for (let n = 4101; n <= clock.at('41.3'); n++) { expect(rings(n).some((r) => r.x === 1283 && r.y === 771), `dust on ${n}`).toBe(false); expect(room.roomRocksAt(n) ?? [], `rocks on ${n}`).toEqual([]); expect(room.roomSlabsAt(n), `slabs on ${n}`).toBeUndefined() }
  })

  it('both slams: the slab is down on the contact frame and the dust starts on that frame, not before; his landings of bar 38 raise dust', () => {
    const rings = (frame: number) => room.roomDustAt(frame)?.rings ?? []
    const at = (frame: number, x: number, y: number) => rings(frame).some((r) => r.x === x && r.y === y)
    expect([at(613, 1000, 612), at(614, 1000, 612)]).toEqual([false, true])
    expect(clock.at('32.4+')).toBe(3186)
    const slab = room.roomDriven(442, 548, 22, 0.5).slab
    expect(heightAt(room.roomSlabsAt(3185), slab, 442, 548)).toBeCloseTo(0, 5)
    expect(heightAt(room.roomSlabsAt(3186), slab, 442, 548)).toBeLessThan(-15)
    expect(heightAt(room.roomSlabsAt(clock.at('33.2+') - 1), slab, 442, 548)).toBeLessThan(-21)
    // The dust of the second slam starts at the edge of the sole's print, on the contact frame, and runs out.
    expect([at(3185, 446, 544), at(3186, 446, 544), at(3186, 442, 548)]).toEqual([false, true, false])
    // The dust of the heave starts on the frame the sole lifts, not on the frame before.
    expect([at(3243, 442, 548), at(3244, 442, 548)]).toEqual([false, true])
    const sole = (frame: number) => rings(frame).find((r) => r.x === 446 && r.y === 544)!.r
    expect(sole(3186)).toBe(40)
    expect(sole(3190)).toBeGreaterThan(sole(3186) + 50)
    expect(clock.at('38.2')).toBe(3800)
    expect([at(3800, 1470, 640), at(3801, 1470, 640)]).toEqual([false, true])
    expect(at(clock.at('38.4'), 1470, 640)).toBe(true)
  })

  it('bars 31 and 32: dust under the thirteenth, the pieces of pillar 0 fly to its far side, the slab shakes where its top lands', () => {
    const rings = (frame: number) => room.roomDustAt(frame)?.rings ?? []
    const at = (frame: number, x: number, y: number) => rings(frame).some((r) => r.x === x && r.y === y)
    expect([at(3071, 483, 308), at(3072, 483, 308)]).toEqual([false, true])
    expect([at(3085, 185, 372), at(3086, 185, 372)]).toEqual([false, true])
    // Every rock of the pillar that is out of its foot lies on the far side of it from where he came: left of the pillar.
    const far = (room.roomRocksAt(3094) ?? []).filter((r) => Math.hypot(r.x - 185, r.y - 372) < 260 && Math.hypot(r.x - 483, r.y - 308) > 260)
    expect(far.length).toBeGreaterThan(5)
    expect(far.every((r) => r.x < 185)).toBe(true)
    expect([at(3110, 101, 325), at(3111, 101, 325)]).toEqual([false, true])
    const low = room.roomDriven(101, 325, 4, 0.5).slab, top = room.roomDriven(483, 308, 8, 0.5).slab
    expect(low).not.toBe(top)
    expect(heightAt(room.roomSlabsAt(3110), low, 101, 325)).toBeCloseTo(0, 5)
    expect(heightAt(room.roomSlabsAt(3114), low, 101, 325)).toBeLessThan(-3)
    expect(heightAt(room.roomSlabsAt(3131), low, 101, 325)).toBeCloseTo(0, 5)
    // The other eleven rockets: a low puff at each hole on its own landing frame, and no slab moved by them.
    const puffs: [number, number, number][] = [[2972, 1465, 563], [2982, 1782, 740], [2992, 82, 987], [2997, 77, 203], [3002, 1831, 82], [3007, 1838, 237], [3012, 1318, 197], [3017, 1269, 716], [3022, 1121, 474], [3027, 593, 228], [2977, 558, 477]]
    for (const [frame, x, y] of puffs) expect([at(frame - 1, x, y), at(frame, x, y)], `puff ${frame}`).toEqual([false, true])
    // The walk in: thirty footfalls, dust at each on its own frame; the last two strides end on 3115 and 3143.
    const walk: [number, number, number][] = [[2972, 652, 759], [2972, 1027, 417], [2980, 653, 466], [2980, 1028, 808], [2988, 653, 798], [2988, 1028, 457], [2995, 654, 507], [2995, 1029, 849], [3003, 654, 839], [3003, 1029, 498],
      [3014, 607, 547], [3014, 981, 889], [3021, 613, 831], [3021, 987, 489], [3039, 565, 545], [3039, 940, 887], [3057, 572, 831], [3057, 947, 489], [3075, 525, 545], [3075, 900, 887], [3094, 533, 831], [3094, 907, 489],
      [3114, 490, 547], [3114, 865, 889], [3115, 492, 831], [3115, 867, 489], [3142, 445, 541], [3142, 820, 882], [3143, 501, 879], [3143, 875, 538]]
    expect(room.ROOM_DRIVES.filter((d) => /^walk in/.test(d.name)).length).toBe(walk.length)
    for (const [frame, x, y] of walk) expect([at(frame - 1, x, y), at(frame, x, y)], `footfall ${frame} at ${x},${y}`).toEqual([false, true])
    expect(room.ROOM_DRIVES.filter((d) => /^(rocket puff|walk in)/.test(d.name)).every((d) => d.deep === 0)).toBe(true)
    // On each of the two beats the slab under the forefoot that lands on it is level and down on that frame, not before, with rocks from that frame, and back within the half beat.
    for (const [frame, x, y, back] of [[3115, 492, 831, '32.2+'], [3143, 501, 879, '32.3+']] as const) {
      const under = room.roomDriven(x, y, 5, 0).slab
      expect(heightAt(room.roomSlabsAt(frame - 1), under, x, y), `before ${frame}`).toBeCloseTo(0, 5)
      expect(heightAt(room.roomSlabsAt(frame), under, x, y), `on ${frame}`).toBeLessThan(-4)
      expect(heightAt(room.roomSlabsAt(frame + 1), under, x + 80, y), `level on ${frame}`).toBeCloseTo(heightAt(room.roomSlabsAt(frame + 1), under, x, y), 5)
      expect(heightAt(room.roomSlabsAt(first(back) + 1), under, x, y), `back after ${frame}`).toBeCloseTo(0, 5)
      const near = (n: number) => (room.roomRocksAt(n) ?? []).filter((r) => Math.hypot(r.x - x, r.y - y) < 200).length
      expect(near(frame), `rocks ${frame}`).toBeGreaterThan(near(frame - 1))
    }
    // His own falls and take-offs, and the low dust with his slide down pillar 0 and his roll to his rest on 3114.
    const his: [number, number, number][] = [[2994, 312, 522], [3092, 223, 424], [3095, 198, 430], [3098, 175, 433], [3100, 161, 434], [3106, 126, 436], [3110, 110, 437], [3114, 98, 437], [3173, 112, 470]]
    // He runs past the fallen top on the floor: no dust where he once took off and landed, on those frames or the frame after.
    expect([at(3012, 472, 360), at(3013, 472, 360), at(3018, 537, 282), at(3019, 537, 282)]).toEqual([false, false, false, false])
    for (const [frame, x, y] of his) expect([at(frame - 1, x, y), at(frame, x, y)], `his dust ${frame}`).toEqual([false, true])
    expect(room.ROOM_DRIVES.filter((d) => /^his (fall|tumble)/.test(d.name)).every((d) => d.deep === 0)).toBe(true)
    // The knock on 31.1+ and the throw on 31.3: the slab under each goes down on the burst with dust; the slab under the thirteenth is held to 32.4.
    expect(clock.at('31.1+')).toBe(2986)
    expect(heightAt(room.roomSlabsAt(2985), low, 408, 674)).toBeCloseTo(0, 5)
    expect([at(2985, 408, 674), at(2986, 408, 674), at(3028, 521, 211), at(3029, 521, 211)]).toEqual([false, true, false, true])
    expect(heightAt(room.roomSlabsAt(2990), low, 408, 674)).toBeLessThan(-7)
    expect(heightAt(room.roomSlabsAt(3033), top, 521, 211)).toBeLessThan(-7)
    expect(heightAt(room.roomSlabsAt(3140), top, 483, 308)).toBeLessThan(-7)
    expect(heightAt(room.roomSlabsAt(3140), low, 408, 674)).toBeCloseTo(0, 5)
  })

  it('bars 30 and 34: dust where he touches down, turns in a skid, takes off, lands and slides back, and where he leaves the floor', () => {
    const rings = (frame: number) => room.roomDustAt(frame)?.rings ?? []
    const at = (frame: number, x: number, y: number) => rings(frame).some((r) => r.x === x && r.y === y)
    expect([at(2857, 569, 535), at(2858, 569, 535)]).toEqual([false, false])
    expect([at(2872, 241, 568), at(2873, 241, 568), at(2876, 222.7, 567)]).toEqual([false, true, true])
    expect([at(2886, 232.7, 567), at(2887, 232.7, 567)]).toEqual([false, true])
    expect([at(2914, 458, 567), at(2915, 458, 567)]).toEqual([false, true])
    expect(rings(2918).some((r) => r.y === 567 && r.x > 409.5 && r.x < 458)).toBe(true)
    expect(at(2920, 409.5, 567)).toBe(true)
    // His touch-down off the third fist and the slide that follows it.
    expect([at(2851, 427.7, 572.9), at(2852, 427.7, 572.9), at(2857, 393.7, 572.9)]).toEqual([false, true, true])
    expect(rings(2855).some((r) => r.y === 572.9 && r.x > 393.7 && r.x < 427.7)).toBe(true)
    expect([at(3342, 680, 924), at(3343, 680, 924)]).toEqual([false, true])
    // His skid clear on 33.4+: dust with him from its first frame to its last.
    expect([at(3299, 402, 623), at(3300, 402, 623), at(3303, 395, 636)]).toEqual([false, true, true])
    // The machine's footfalls at its two bucks, under the second and third fists, on to the kick and in its stagger after it: dust on each footfall's own frame.
    const steps: [number, number, number][] = [[2782, 581, 669], [2782, 956, 328], [2794, 527, 387], [2794, 901, 728], [2831, 581, 719], [2831, 956, 378], [2836, 527, 427], [2836, 901, 768], [2845, 581, 759], [2845, 956, 417], [2848, 527, 467], [2848, 901, 808],
      [2854, 527, 419], [2854, 901, 760], [2857, 581, 710], [2857, 956, 369], [2871, 532, 711], [2871, 907, 369], [2872, 533, 426], [2893, 582, 711], [2893, 957, 369],
      [2921, 695, 426], [2921, 1069, 767], [2925, 742, 711], [2925, 1117, 369], [2935, 694, 711], [2935, 1068, 369], [2939, 645, 426], [2939, 1020, 767]]
    for (const [frame, x, y] of steps) expect([at(frame - 1, x, y), at(frame, x, y)], `footfall ${frame} at ${x},${y}`).toEqual([false, true])
    // The lighter paw after the bucks comes down where the first buck did: a second ring there from its own frame.
    const there = (frame: number) => rings(frame).filter((r) => r.x === 581 && r.y === 669).length
    expect([there(2806), there(2807)]).toEqual([1, 2])
    // None of these moves a slab: the floor under him is as the other rows leave it.
    const names = ['he touches down', 'he takes off', 'he lands in a skid', 'he leaves the floor']
    expect(room.ROOM_DRIVES.filter((d) => names.includes(d.name)).map((d) => d.deep)).toEqual([0, 0, 0, 0])
  })

  it('the seesaw of 16.3: the upper end of the middle slab dips, the far end lifts, and it is held to the slam of 17.1', () => {
    const slab = room.roomDriven(1290, 700, 0, 0).slab
    // Both forefeet stand on the middle slab, on the half that dips.
    for (const [x, y] of [[1128, 488], [714, 491]] as const) expect(room.roomDriven(x, y, 0, 0).slab).toBe(slab)
    expect(room.roomSlabsAt(first('16.3') - 1)).toBeUndefined()
    const held = room.roomSlabsAt(first('17.1') - 1)
    for (const [x, y] of [[1128, 488], [714, 491]] as const) { expect(heightAt(held, slab, x, y)).toBeLessThan(-5); expect(heightAt(held, slab, x, y)).toBeGreaterThan(-10) }
    expect(heightAt(held, slab, 1290, 700)).toBeGreaterThan(6)
    expect((room.roomDustAt(first('16.3') + 3)?.rings ?? []).some((r) => r.x === 1290 && r.y === 700)).toBe(true)
    // Pillar 3 is cut by the swept beam thirty-six frames after 37.4+, some frames before 38.2.
    expect(first('37.4+', -36)).toBe(clock.at('37.4+') + 36)
    expect(clock.at('38.2') - first('37.4+', -36)).toBeGreaterThanOrEqual(5)
  })

  it('both fire on 46.1: eight slabs jump less the one he stands on', () => {
    const s = room.roomSlabsAt(first('46.1') + 4)!, his = room.roomDriven(275, 517, 0, 0).slab
    expect(his).not.toBe(0)
    expect(s[his]!.lift).toBe(0)
    expect(s.filter((p) => (p.lift ?? 0) > 0).length).toBe(7)
  })

  it('the walk finds the floor as the 55 bar cut leaves it: every row is over and the nine lie at the old lay', () => {
    const s = room.roomSlabsAt(first('54.1') - 1)!
    for (let i = 0; i < 9; i++) {
      const p = slabPose(i, CUE.WALK)
      expect(s[i]!.lift).toBeCloseTo(p.lift, 9)
      expect(s[i]!.tiltX).toBeCloseTo(p.tiltX, 9)
      expect(s[i]!.tiltY).toBeCloseTo(p.tiltY, 9)
    }
    const last = room.roomStateAt(first('54.1') - 1)
    expect(last.down?.length).toBe(10)
    expect(last.bed).toBe(1)
    expect(last.lava).not.toBeUndefined()
    expect(room.roomStateAt(first('52.1') - 1).lava).toBeUndefined()
  })

  it('the rocks of the power-up hang four bars on, and the list of blows is the driven slabs that ask for one', () => {
    expect(room.roomRocksAt(first('28.3'))?.length).toBe(44)
    expect(room.roomRocksAt(first('27.3'))).toBeUndefined()
    expect(room.ROOM_BLOWS.length).toBeGreaterThanOrEqual(room.ROOM_DRIVES.filter((d) => d.on && d.blow !== false).length)
  })

  it('the beam of 13.1 and the pin: rocks and dust along the run within the eighth, then dust at the foot of pillar 1 on each kick', () => {
    expect(room.ROOM_RIDES.map((r) => [r.name, r.on])).toEqual([['beam run', true], ['his flight', true], ['knocked along', true], ['recoil', true], ['skid', true], ['his slide on', true], ['his skid turn', true], ['his slide back', true], ['blasted back', true], ['his skid clear', true], ['the burst drives its right forefoot', true], ['the burst drives its left hind foot', true], ['the burst drives its right hind foot', true], ['driven back', true], ['his slide', true]])
    const n = first('13.1')
    expect((room.roomRocksAt(n + 3) ?? []).length).toBeGreaterThan(0)
    expect((room.roomDustAt(n + 3)?.rings ?? []).length).toBeGreaterThan(0)
    const foot = (frame: number) => (room.roomDustAt(frame)?.rings ?? []).some((r) => r.x === 617 && r.y === 366)
    // The beam fires on 13.1, takes him at the mark on 13.1e and he slaps onto the pillar on 13.1+: the floor answers under the beam's head from the
    // first kick, at the mark when it takes him, and the first dust at the pillar's foot is on the second kick, not before.
    expect([clock.at('13.1'), clock.at('13.1e'), clock.at('13.1+')]).toEqual([914, 922, 929])
    const mark = (frame: number) => (room.roomDustAt(frame)?.rings ?? []).some((r) => r.x === 715 && r.y === 399)
    expect(mark(clock.at('13.1e') - 1)).toBe(false)
    expect(mark(clock.at('13.1e') + 3)).toBe(true)
    expect(foot(clock.at('13.1+') - 1)).toBe(false)
    expect(foot(clock.at('13.1+') + 3)).toBe(true)
    for (const cue of ['13.4', '14.1', '14.2+']) expect(foot(clock.at(cue) + 3)).toBe(true)
    expect(room.roomSlabsAt(first('13.4') + 3)).toEqual(room.roomSlabsAt(first('13.1') - 1))
    expect((room.roomRocksAt(first('14.2+') + 3) ?? []).length).toBeLessThanOrEqual(44)
    expect(room.roomRocksAt(first('16.4'))).toBeUndefined()
  })

  it('the rule that no rock hangs between the lens and him has a switch of its own: on as the file stands, and off every rock is handed on whole', () => {
    expect(room.ROOM_SIGHT).toEqual({ on: true, clear: 50, whole: 130 })
    const n = first('33.1') + 4, list: { v: number[] }[] = []
    room.roomShapes({ n, scene: n, seq: 'n4' } as unknown as Parameters<RoomFile['roomShapes']>[0], list as never)
    const v = [...list[list.length - 1]!.v]
    const whole = room.roomStateAt(n, v[1], v.slice(10, 10 + room.ROOM_IDS.length)).rocks!
    expect(whole.length).toBeGreaterThanOrEqual(2)
    // He and a lens are set by hand, his light on: the first rock hangs half way on the line from the lens's eye to him.
    const r = whole[0]!, he = [r.x - 300, r.y + 200, 40]
    v.splice(2, 8, he[0]!, he[1]!, he[2]!, 1, 2 * (r.x - 960) - (he[0]! - 960), 2 * (540 - r.y) - (540 - he[1]!), 2 * r.z - he[2]!, 1)
    const posed = (): { size: readonly number[] }[] => {
      let got: { rocks?: { size: readonly number[] }[] } = {}
      const body = { userData: { room: { pose: (state: typeof got) => { got = state } } } }
      ;(room.parts[room.ROOM_PART]!.pose as unknown as (o: unknown, s: unknown, ctx: unknown) => void)(body, { v }, { time: n / clock.GRID.fps, light: () => undefined })
      return got.rocks!
    }
    const on = posed()
    expect(on.length).toBe(whole.length)
    expect(on[0]!.size).toEqual([0, 0, 0])
    expect(on.every((x, i) => x.size[0]! <= whole[i]!.size[0])).toBe(true)
    const rule = room.ROOM_SIGHT as { on: boolean }
    rule.on = false
    try { expect(posed()).toEqual(whole) } finally { rule.on = true }
    expect(posed()).toEqual(on)
  })
})

describe('the crust under tipped slabs, a trial behind its own switch', () => {
  const frames = 5829
  const lowest = async (slabs: ReturnType<RoomFile['roomSlabsAt']>): Promise<number> => {
    const { SLABS } = await import('../src/arena/layout')
    const v = new THREE.Vector3()
    let low = 0
    SLABS.forEach((slab, i) => {
      const m = room.roomSlabMatrix(i, slabs?.[i])
      for (const q of slab.outline) low = Math.min(low, v.set(q.x - 960, 540 - q.y, 0).applyMatrix4(m).z)
    })
    return low
  }

  it('is off as the file stands, and off the crust lies at its one depth on every frame', () => {
    expect(room.ROOM_CRUST.on).toBe(false)
    for (let n = 0; n <= frames; n++) expect(room.roomCrustDepth(room.roomSlabsAt(n), room.roomLavaAt(n)), `frame ${n}`).toBe(-25)
  })

  it('on, it lies under every rim on every frame without lava, at its one depth wherever no rim is deeper than 24, and it is left alone where lava is laid', async () => {
    let lowered = 0
    for (let n = 0; n <= frames; n++) {
      const slabs = room.roomSlabsAt(n), lava = room.roomLavaAt(n)
      const z = room.roomCrustDepth(slabs, lava, true)
      if (lava != null || !slabs) { expect(z, `frame ${n}`).toBe(-25); continue }
      const low = await lowest(slabs)
      expect(z, `frame ${n}`).toBeLessThan(low)
      if (low >= -24) expect(z, `frame ${n}`).toBe(-25)
      else { expect(z, `frame ${n}`).toBeCloseTo(low - 1, 9); lowered++ }
    }
    expect(lowered).toBeGreaterThan(0)
    // The slam of 10.2+ and the seesaw of bar 17 are among them.
    expect(room.roomCrustDepth(room.roomSlabsAt(615), room.roomLavaAt(615), true)).toBeLessThan(-40)
    expect(room.roomCrustDepth(room.roomSlabsAt(1374), room.roomLavaAt(1374), true)).toBeLessThan(-50)
  })
})

describe('the corner guns wear the stuff of the machine itself', () => {
  it('the room makes no copies for its guns: it has no switch for them and no maker of them, and the guns of a built room wear the three of the kit', async () => {
    expect('ROOM_GUN_STUFF' in room).toBe(false)
    expect('roomGunsOwn' in room).toBe(false)
    const { lookKit } = await import('../src/boss/look1/kit')
    const kit = lookKit()
    const built = room.makeRoom()
    const worn = (m: THREE.Material) => { let n = 0; built.object.traverse((o) => { if ((o as THREE.Mesh).material === m) n++ }); return n }
    // Four guns, each with its cradle, its body and its base.
    expect([kit.limb, kit.gunBody, kit.gunBase].map((m) => worn(m) >= 4)).toEqual([true, true, true])
  })

  it('the throw over the hole is off as kept; asked, his skid dust gives way to dust where he leaves the floor, where he lands and with his slide, and none rises under him in the air', () => {
    const T = room.ROOM_THROWN, stamp = clock.exact('33.4+')
    expect(T.on).toBe(false)
    expect(JSON.stringify(room.ROOM_BLOWS)).toBe(JSON.stringify(room.roomBlowsOf(false)))
    const said = (list: readonly { at: number; x: number; y: number }[]): string[] => list.map((b) => JSON.stringify(b)).sort()
    const less = (a: string[], b: string[]): string[] => { const rest = [...b]; return a.filter((s) => { const i = rest.indexOf(s); if (i < 0) return true; rest.splice(i, 1); return false }) }
    const off = said(room.roomBlowsOf(false)), on = said(room.roomBlowsOf(true))
    // Without the throw his skid clear rises on the stamp's frame and three frames on. With it the second of the two is gone and nothing else is.
    const gone = less(off, on).map((s) => JSON.parse(s) as { at: number; x: number; y: number })
    expect(gone.map((b) => [b.at - stamp, b.x, b.y])).toEqual([[3, 395, 636]])
    // What the throw brings: the landing's dust on the frame he lands, low dust with the slide from that frame to its last, and no rock.
    const more = less(on, off).map((s) => JSON.parse(s) as { at: number; x: number; y: number; rocks?: unknown; dust?: { reach?: number } })
    expect(more.map((b) => [b.at - stamp, b.x, b.y, b.dust?.reach]).sort((a, b) => a[0]! - b[0]! || b[3]! - a[3]!)).toEqual([[11, 426.5, 774.1, 90], [11, 426.5, 774.1, 60], [14, 431.9, 799.7, 60]])
    expect(more.every((b) => b.rocks === false)).toBe(true)
    // Where he leaves the floor the dust is the same either way, on the stamp's own frame.
    const leaves = (list: readonly { at: number; x: number; y: number }[]): number => list.filter((b) => b.at === stamp && b.x === 402 && b.y === 623).length
    expect([leaves(room.roomBlowsOf(false)), leaves(room.roomBlowsOf(true))]).toEqual([1, 1])
    // Nothing of the throw's rows is born on the ten frames he is in the air, and no slab is driven by them.
    const rows = [...T.drives.map((d) => clock.exact(d.at) + (d.after ?? 0)), ...T.rides.map((r) => clock.exact(r.from) + (r.after ?? 0))]
    expect(rows.every((f) => f === stamp || f >= stamp + 11)).toBe(true)
    expect(room.roomBlowsOf(true).filter((b) => b.at > stamp && b.at < stamp + 11 && Math.hypot(b.x - 415, b.y - 700) < 160)).toEqual([])
    expect(T.drives.every((d) => d.deep === 0)).toBe(true)
    // The rings of the frames before he lands are those of the kept room, but for the one that is gone.
    const rings = (list: readonly unknown[], n: number): string[] => room.roomBlowsAt(list as never, n).rings.map((r) => JSON.stringify(r)).sort()
    for (const n of [stamp - 1, stamp, stamp + 1, stamp + 2]) expect(rings(room.roomBlowsOf(true), n)).toEqual(rings(room.roomBlowsOf(false), n))
    // The room's first answer to his landing stands on the frame he lands, not before.
    const lands = (n: number): boolean => room.roomBlowsAt(room.roomBlowsOf(true) as never, n).rings.some((r) => r.x === 426.5 && r.y === 774.1)
    expect([lands(stamp + 10), lands(stamp + 11), lands(stamp + 12)]).toEqual([false, true, true])
  })
})
