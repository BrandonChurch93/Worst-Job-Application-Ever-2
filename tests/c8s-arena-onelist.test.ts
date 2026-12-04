// The arena's tables that are made once a session are the same tables whatever frame the session began on (the Builder, 11:29 AM MT Dec 2: the film is drawn in
// slices, each a fresh session). The fault, MEASURED by the boss helper at 19:10Z Dec 2: the list of jets made on played 12050 had 19 jets, 6 rows other.
import { describe, expect, it, vi } from 'vitest'
await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())

// The frames a session is begun on here: none; the boss helper's own six (in its tree 12050 and 12950 gave another list); and played 9567, which gives another
// list in THIS tree when the list is made as it used to be (MEASURED Dec 2 on 7b4c3150 with the lengths on: the frame of the file 8987 is held there, the arrow
// stands 8 px from the jet of the slam at (588, 510) on that played frame and 164 px from it on the last played frame of 8987, so the jet was dropped).
const STARTS: readonly (number | null)[] = [null, 9430, 9560, 9567, 10000, 10720, 12050, 12950]

// A fresh session begun on a played frame: the modules loaded anew, the played frame set as the app sets it, then the tables made.
async function session(start: number | null) {
  vi.resetModules()
  const clock = await import('../src/film/fight')
  const { ownFrame, sourceFrame } = await import('../src/config')
  const own = start === null ? null : ownFrame(start)
  const cues = await import('../src/boss/film/cues')
  // As the app sets a drawn frame: the frame of the file for the scenes, the played frame and its count for the clock.
  cues.setFilmFrame(start === null ? null : sourceFrame(start, true))
  clock.setPlayedFrame(start, own)
  const lava = await import('../src/arena/lava')
  const slabs = await import('../src/arena/lava/slabs')
  const { POWER_BURST } = await import('../src/cursor/act/aura')
  const { SLABS } = await import('../src/arena/layout')
  const jets = lava.geysers().map((g) => [g.why, g.event, g.frame, g.x, g.y, g.height, g.width, g.jet, g.stays].join(' '))
  const spat = lava.spits(1).map((s) => [s.born, s.x, s.y, s.vx, s.vy, s.vz, s.r].join(' '))
  const poses = SLABS.map((_, i) => JSON.stringify(slabs.slabPose(i, POWER_BURST + 20)))
  const kept = { played: clock.playedFrameNow(), own: clock.ownFrameNow() }
  cues.setFilmFrame(null)
  clock.setPlayedFrame(null)
  return { jets, spat, poses, on: clock.FIGHT_ON, ...kept, asked: own }
}

describe('the tables made once a session', () => {
  it('are the same whatever frame the session began on: the list of jets, the sparks of the power-up, the slabs under its rings', async () => {
    const none = await session(null)
    expect(none.on).toBe(true)
    expect(none.jets.length).toBeGreaterThanOrEqual(12)
    for (const start of STARTS) {
      const s = await session(start)
      console.log(`begun on ${start}: ${s.jets.length} jets, ${s.jets.filter((j, i) => j !== none.jets[i]).length} rows other; ${s.spat.filter((j, i) => j !== none.spat[i]).length} of ${s.spat.length} sparks other`)
      expect(s.jets, `jets, begun on ${start}`).toEqual(none.jets)
      expect(s.spat, `sparks, begun on ${start}`).toEqual(none.spat)
      expect(s.poses, `slabs, begun on ${start}`).toEqual(none.poses)
      // The played frame is given back as it was found.
      expect(s.played).toBe(start)
      expect(s.own).toBe(s.asked)
    }
  }, 300000)

  it('the fault is real here: on a held frame the arrow stands elsewhere than on no frame, and inside asOnNoFrame it stands as on no frame', async () => {
    vi.resetModules()
    const clock = await import('../src/film/fight')
    const { ownFrame } = await import('../src/config')
    const { arrowAt } = await import('../src/boss/film/path')
    const { asOnNoFrame } = await import('../src/arena/lava/once')
    const own = ownFrame(9567), file = clock.fileFilm(own)
    expect(clock.fightFilm(file)).toBeGreaterThan(own)
    const none = arrowAt(file)!
    clock.setPlayedFrame(9567, own)
    const held = arrowAt(file)!
    const made = asOnNoFrame(() => arrowAt(file))!
    clock.setPlayedFrame(null)
    expect(Math.hypot(held.x - none.x, held.y - none.y)).toBeGreaterThan(100)
    expect(made).toEqual(none)
  })

  it('asOnNoFrame gives the played frame back when the making throws too', async () => {
    vi.resetModules()
    const clock = await import('../src/film/fight')
    const { asOnNoFrame } = await import('../src/arena/lava/once')
    clock.setPlayedFrame(12050, 11000)
    let seen: number | null = -1
    expect(() => asOnNoFrame(() => { seen = clock.playedFrameNow(); throw new Error('no') })).toThrow('no')
    expect(seen).toBe(null)
    expect(clock.playedFrameNow()).toBe(12050)
    expect(clock.ownFrameNow()).toBe(11000)
    expect(asOnNoFrame(() => clock.ownFrameNow())).toBe(null)
    clock.setPlayedFrame(null)
    expect(asOnNoFrame(() => 7)).toBe(7)
  })
})
