// The room's blows by list (src/scenes/fight/kit/room.ts, roomBlowsAt): rocks and round dust at any number of places at once, frames in the asker's count.
import { describe, expect, it } from 'vitest'
import { ROOM_BLOW, ROOM_BLOWS, ROOM_PIN, ROOM_SHADOW, roomBlowsAt, roomDustAt, roomRocksAt, roomShadowOf, roomStateAt, type RoomBlow } from '../src/scenes/fight/kit/room'

const A: RoomBlow = { at: 1000, x: 600, y: 500 }
const B: RoomBlow = { at: 1000, x: 1300, y: 640 }

describe('the room answers a list of blows', () => {
  it('the list of the 55 bar film is empty and adds nothing', () => {
    expect(ROOM_BLOWS.length).toBe(0)
    for (let n = 0; n < 5829; n += 7) {
      expect(roomBlowsAt(ROOM_BLOWS, n)).toEqual({ rings: [], rocks: [] })
      expect(roomDustAt(n)?.rings).toBeUndefined()
    }
  })

  it('nothing stands before the strike', () => {
    for (let n = 900; n < 1000 - 2; n++) expect(roomBlowsAt([A, B], n)).toEqual({ rings: [], rocks: [] })
  })

  it('two blows on one frame give two rings and two throws, each about its own place', () => {
    const got = roomBlowsAt([A, B], 1006)
    expect(got.rings.length).toBe(2)
    expect(got.rings[0]!.x).toBe(600)
    expect(got.rings[1]!.x).toBe(1300)
    expect(got.rocks.length).toBeGreaterThan(ROOM_BLOW.rocks.count)
    const near = (r: { x: number; y: number }, b: RoomBlow): boolean => Math.hypot(r.x - b.x, r.y - b.y) < 400
    expect(got.rocks.some((r) => near(r, A))).toBe(true)
    expect(got.rocks.some((r) => near(r, B))).toBe(true)
    expect(got.rocks.every((r) => near(r, A) || near(r, B))).toBe(true)
  })

  it('the room answers within three frames of the strike', () => {
    const got = roomBlowsAt([A], 1003)
    expect(got.rings.length).toBe(1)
    expect(got.rocks.length).toBeGreaterThan(0)
  })

  it('rocks and dust are gone in time, and a blow may leave either out', () => {
    const late = roomBlowsAt([A, B], 1400)
    expect(late).toEqual({ rings: [], rocks: [] })
    expect(roomBlowsAt([{ ...A, dust: false }], 1006).rings.length).toBe(0)
    expect(roomBlowsAt([{ ...A, rocks: false }], 1006).rocks.length).toBe(0)
  })

  it('the 55 bar film has no shadow of his and no pillar that leans', () => {
    expect(ROOM_SHADOW.on).toBe(false)
    expect(ROOM_PIN.on).toBe(false)
    for (let n = 0; n < 5829; n += 11) {
      expect(roomShadowOf({ x: 1007, y: 871, z: 0 }, n)).toEqual([])
      expect(roomStateAt(n).lean).toBeUndefined()
    }
  })

  it('never more rocks than the room has bodies', () => {
    const many: RoomBlow[] = Array.from({ length: 12 }, (_, i) => ({ at: 1000, x: 300 + 110 * i, y: 540 }))
    expect(roomBlowsAt(many, 1006).rocks.length).toBeLessThanOrEqual(44)
  })

  it('a plain function of the frame: the same frame twice gives the same answer', () => {
    expect(roomBlowsAt([A, B], 1010)).toEqual(roomBlowsAt([A, B], 1010))
  })
})
