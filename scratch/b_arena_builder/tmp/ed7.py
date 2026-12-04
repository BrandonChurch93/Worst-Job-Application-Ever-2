p='src/arena/afterblast.ts'
s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (a[:60], s.count(a))
    s=s.replace(a,b)
rep("from: 'GONE' as CueName, fade: 0.7, still: 2.2,","from: 'GONE' as CueName, walk: { from: 2.2, thin: 0.45, last: 0.3 },")
a=s.index("// `from`: the cue the blast ends at."); b=s.index("// `columns`: the few columns of smoke")
s=s[:a]+"""// `from`: the cue the blast ends at. `walk`: it is whole until `from` seconds before the press, thins from there to `thin` of
// itself at the press, and on to `last` of itself at the last frame of the scene (the Builder, 02:08Z Dec 2, reading change note
// 013, item 13: scorched ground does not cool at a cut; thin smoke stays through the walk, the landing and the press, thin and
// thinning). The arrow, the button, the camera and every time are as they were (item 14).
"""+s[b:]
a=s.index("export function afterSmoke("); b=s.index("export type Box")
s=s[:a]+"""export function afterSmoke(frame: number | null): number {
  if (frame === null || frame <= CUE[AFTER.from]) return 0
  const W = AFTER.walk, thinFrom = CUE.PRESS - W.from * SCENE.fps
  if (frame <= thinFrom) return 1
  if (frame <= CUE.PRESS) return 1 - (1 - W.thin) * smooth((frame - thinFrom) / (CUE.PRESS - thinFrom))
  return W.thin - (W.thin - W.last) * clamp01((frame - CUE.PRESS) / Math.max(1, SCENE.last - CUE.PRESS))
}

"""+s[b:]
open(p,'w').write(s)
p='tests/c8s-arena-after.test.ts'
s=open(p).read()
a=s.index("  it('is there only in the film"); b=s.index("  it('draws none of it within 20 px")
s=s[:a]+"""  it('is there only in the film and only after the blast has ended', () => {
    expect(afterSmoke(null)).toBe(0)
    expect(afterSmoke(from - 1)).toBe(0)
    expect(afterSmoke(from)).toBe(0)
    for (let f = SCENE.first; f <= from; f += 7) expect(afterSmoke(f), `frame ${f}`).toBe(0)
    expect(afterSmoke(from + 1)).toBe(1)
  })
  it('is whole until the last of the walk, then thin and thinning through the walk, the landing and the press to the end of the scene', () => {
    let last = 1
    for (let f = from + 1; f <= SCENE.last; f++) {
      const k = afterSmoke(f)
      expect(last - k, `frame ${f}`).toBeGreaterThanOrEqual(0)
      expect(last - k, `frame ${f}`).toBeLessThan(0.02)
      if (f <= thinFrom) expect(k, `frame ${f}`).toBe(1)
      else expect(k, `frame ${f}`).toBeLessThan(1)
      last = k
    }
    expect(afterSmoke(CUE.PRESS)).toBeCloseTo(AFTER.walk.thin, 5)
    expect(afterSmoke(SCENE.last)).toBeCloseTo(AFTER.walk.last, 5)
    expect(AFTER.walk.thin).toBeLessThanOrEqual(0.5)
    expect(AFTER.walk.last).toBeLessThan(AFTER.walk.thin)
    expect(AFTER.walk.last).toBeGreaterThan(0)
  })
"""+s[b:]
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (a[:60], s.count(a))
    s=s.replace(a,b)
rep("const stillFrom = CUE.PRESS - Math.round(AFTER.still * SCENE.fps)","const thinFrom = CUE.PRESS - AFTER.walk.from * SCENE.fps")
rep("expect(columnRisen(c, (stillFrom - from) / SCENE.fps - AFTER.fade)).toBe(1)","expect(columnRisen(c, (thinFrom - from) / SCENE.fps)).toBe(1)")
open(p,'w').write(s)
