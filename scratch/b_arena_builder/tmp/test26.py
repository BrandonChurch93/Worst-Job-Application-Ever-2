p='/home/user/workspace/wjae/tests/c8s-arena-lava.test.ts'; s=open(p).read()
a="import { lavaCutAt, lavaCutK, lavaCutLine } from '../src/arena/lava/under'\n"
assert a in s
s=s.replace(a,"import { LAVA_DAY, flareUniforms, lavaCutAt, lavaCutK, lavaCutLine, lavaDay } from '../src/arena/lava/under'\nimport { ROOM_CLEARS, roomDay } from '../src/arena/roomlight'\n")
s+="""
describe('the day comes back after the blast', () => {
  it('all of the lava reads one day value, the sky helper\\'s by its name: 0 up to GONE and outside the film, 1 once the room has cleared, and held to the press', () => {
    // One number in one place, shared by every stuff that flares: the lying lava, the lake, the scorch, the columns.
    expect(flareUniforms().uDay).toBe(lavaDay)
    expect(flareUniforms().uDay).toBe(flareUniforms().uDay)
    // Outside a film frame there is no day to come back: nothing of this may touch the live site.
    const lava = makeLava(7)
    lava.pose()
    expect(lavaDay.value).toBe(0)
    lava.dispose()
    // The sky helper's curve, by the cue's name: night until the boss is gone, full day once the room has cleared.
    expect(roomDay(CUE.FIRE)).toBe(0)
    expect(roomDay(CUE.GONE)).toBe(0)
    expect(roomDay(CUE.WALK + 36)).toBeGreaterThan(0.5)
    expect(roomDay(CUE.GONE + ROOM_CLEARS)).toBe(1)
    expect(roomDay(CUE.PRESS)).toBe(1)
    expect(roomDay(SCENE.last)).toBe(1)
  })

  it('by full day the floor outside the cut is pale: the pools, the blots and the soot give way to it, the lake is gone before it, and one thin bright seam is left in each channel', () => {
    // How much of a pool in its hole, of a drop's blot and of the soot the full day takes away.
    expect(LAVA_DAY.pool).toBeGreaterThanOrEqual(0.8)
    expect(LAVA_DAY.pool).toBeLessThan(1)
    expect(LAVA_DAY.marks).toBeGreaterThanOrEqual(0.8)
    expect(LAVA_DAY.marks).toBeLessThan(1)
    expect(LAVA_DAY.soot).toBeLessThanOrEqual(0.2)
    // The lake under the floor has sunk away before the day is whole.
    expect(LAVA_DAY.lake).toBeGreaterThan(0)
    expect(LAVA_DAY.lake).toBeLessThan(1)
    // The seam the day leaves is thinner than its channel and bright.
    expect(LAVA_DAY.seam).toBeLessThan(0.5)
    expect(LAVA_DAY.bright).toBeGreaterThan(0.8)
    // What drawn-back lava leaves where it lay is a faint stain, not a dark field.
    expect(LAVA_DAY.stain).toBeLessThanOrEqual(0.15)
    // The lying lava's own stuff takes the day: its light on the floor dies with it and its spill draws back to its channel.
    const lava = makeLava(7)
    const texts: string[] = []
    lava.object.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m && typeof m.fragmentShader === 'string') texts.push(m.fragmentShader) })
    const lying = texts.filter((t) => t.includes('float heals'))
    expect(lying.length).toBeGreaterThan(0)
    for (const t of lying) {
      expect(t).toContain('glow *= ( 1.0 - vRaised ) * keep * ( 1.0 - uDay )')
      expect(t).toContain('uDay * ( 1.0 - step( 0.5, uSunk ) )')
      expect(t).toContain(`float heals = 1.0 - ${LAVA_DAY.pool.toFixed(2)} * uDay * step( 0.5, uSunk )`)
    }
    lava.dispose()
  })
})
"""
open(p,'w').write(s)
