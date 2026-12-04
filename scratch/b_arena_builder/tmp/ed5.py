p='src/arena/afterblast.ts'
s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (a[:60], s.count(a))
    s=s.replace(a,b)
rep("""    { along: 165, across: -70, tall: 480, wide: 150, wind: [130, -30] },
    { along: 330, across: 20, tall: 380, wide: 120, wind: [100, -24] },
    { along: 250, across: 130, tall: 300, wide: 100, wind: [80, -18] },
    { along: 420, across: -150, tall: 430, wide: 130, wind: [115, -26] }
""","""    { along: 127, across: -102, tall: 420, wide: 100, wind: [200, -30] },
    { along: 167, across: 78, tall: 340, wide: 85, wind: [165, -24] },
    { along: 300, across: -30, tall: 380, wide: 95, wind: [185, -28] },
    { along: 380, across: 60, tall: 300, wide: 75, wind: [150, -20] }
""")
rep("foot: 11, widens: 0.7, bend: 1.7, rise: 420, roll: 60, lit: 22, thick: [0.9, 0.45] as readonly [number, number], lump: [14, 70] as readonly [number, number],\n  haze: { from: 0.2, beyond: 230, half: 95, high: 3, thick: 0.1 },",
    "foot: 11, widens: 0.7, bend: 1.7, sway: 0.16, rise: 420, roll: 60, lit: 17, thick: [0.94, 0.62] as readonly [number, number], lump: [14, 70] as readonly [number, number],\n  haze: { from: 95, beyond: 430, half: 150, high: 3, thick: 0.1 },\n  wisps: 0.5,")
rep("off: 20, soft: 30, button: { round: 12, top: 17 }, figure: { x0: -110, y0: -180, x1: 120, y1: 80, high: 200 }, footOff: 44, near: 130,",
    "off: 20, soft: 30, button: { round: 12, top: 17 }, figure: { x0: -110, y0: -180, x1: 120, y1: 80, high: 200 }, footOff: 44,")
rep("""// `haze`: the thin smoke that lies low over the trench between them: from where to where along the line (a share of the way from
// the hands to the burn, and px beyond the burn), its half width, px over the floor, and how much it hides at the most.""",
"""// `sway`: how far its middle line winds from side to side at its top, a share of its width there.
// `haze`: the thin smoke that lies low over the scorched ground between them: from where to where along the line (px beyond the
// middle of the burn), its half width, px over the floor, and how much it hides at the most.
// `wisps`: the seconds after the blast's end over which the film's older wisps (finish.ts: thin straight cones) give way to these.""")
rep("""// `near`: the first column stands on the side of the button away from the arrow, its foot no further than this from the button's
// outline, page px.
""","""// Every column stands beyond the button along the blast's line, on the side away from the arrow: on his side his own box would
// cut it as he walks, and up the page the words would. The one column at the button's cap is the wreck helper's, not one of these
// (the Builder, 01:57Z Dec 2).
""")
rep("""export const columnAt = (c: Column, up: number): [number, number, number] => {
  const k = Math.pow(Math.max(up, 0), AFTER.bend)
  return [c.x + c.wind[0] * k, c.y + c.wind[1] * k, 4 + c.tall * up]
}""","""export const columnAt = (c: Column, up: number, t = 0): [number, number, number] => {
  const u = Math.max(up, 0), k = Math.pow(u, AFTER.bend)
  // It winds as it rises, more the higher, and the winding drifts upward with the smoke: no ruled line.
  const w = AFTER.sway * columnWide(c, u) * u * (Math.sin(u * 6.1 + c.seed * 6.283 - t * 0.9) + 0.45 * Math.sin(u * 14.3 + c.seed * 40 - t * 1.7))
  const wl = Math.hypot(c.wind[0], c.wind[1]) || 1
  return [c.x + c.wind[0] * k - (c.wind[1] / wl) * w, c.y + c.wind[1] * k + (c.wind[0] / wl) * w * 0.4, 4 + c.tall * up]
}""")
rep("const a = columnAt(c, up), b = columnAt(c, up + 0.5 / RUNGS)","const a = columnAt(c, up, t), b = columnAt(c, up + 0.5 / RUNGS, t)")
rep("float edge = mix( clamp( 0.42 + 0.5 * big + 0.2 * ( fine - 0.4 ), 0.2, 0.97 ), 0.9, low );","float edge = mix( clamp( 0.56 + 0.44 * big + 0.2 * ( fine - 0.4 ), 0.3, 1.0 ), 0.92, low );")
rep("float body = ( 1.0 - smoothstep( edge - mix( 0.34, 0.5, up ), edge, across ) ) * ( 0.8 + 0.2 * fine );","float body = ( 1.0 - smoothstep( edge - mix( 0.22, 0.42, up ), edge, across ) ) * ( 0.85 + 0.15 * fine );")
rep("body *= 1.0 - 0.9 * smoothstep( 0.3, 1.0, up ) * ( 1.0 - smoothstep( 0.12, 0.42, big + 0.25 * fine ) );","body *= 1.0 - 0.9 * smoothstep( 0.4, 1.0, up ) * ( 1.0 - smoothstep( 0.1, 0.36, big + 0.25 * fine ) );")
rep("""        vec3 core = mix( vec3( 0.17, 0.17, 0.18 ), vec3( 0.075, 0.075, 0.08 ), uRoom );
        vec3 pale = mix( vec3( 0.50, 0.51, 0.52 ), vec3( 0.25, 0.255, 0.265 ), uRoom );
        vec3 c = mix( core, pale, smoothstep( 0.35, 1.0, rim ) * ( 0.55 + 0.45 * up ) ) * crease * ( 1.0 - 0.3 * under );""",
"""        vec3 core = mix( vec3( 0.2, 0.2, 0.205 ), vec3( 0.085, 0.085, 0.09 ), uRoom );
        vec3 pale = mix( vec3( 0.6, 0.605, 0.61 ), vec3( 0.27, 0.275, 0.285 ), uRoom );
        // Each billow is lit on its upper side and in shade beneath: a body, not a flat stain.
        vec3 c = mix( core, pale, clamp( 0.25 + 0.75 * ( 1.0 - under ) * ( 0.45 + 0.55 * smoothstep( 0.2, 1.0, rim ) ), 0.0, 1.0 ) * ( 0.6 + 0.4 * up ) ) * crease;""")
rep("const H = AFTER.haze, a0 = s.at * H.from, a1 = s.at + H.beyond, mid = (a0 + a1) / 2","const H = AFTER.haze, a0 = s.at + H.from, a1 = s.at + H.beyond, mid = (a0 + a1) / 2")
rep("// The haze: from a share of the way from the hands to the burn, to beyond the burn.","// The haze: over the ground beyond the burn, where the columns stand.")
rep("""// How much of the smoke is drawn at a px""","""// How much of the film's older wisps (finish.ts) is left at a film frame: all of them until the blast has ended, none `wisps`
// seconds after it. The page's own wisps are not touched (no film frame: all of them).
export function wispsLeft(frame: number | null): number {
  if (frame === null) return 1
  return 1 - smooth((frame - CUE[AFTER.from]) / SCENE.fps / AFTER.wisps)
}

// How much of the smoke is drawn at a px""")
open(p,'w').write(s)
p='src/arena/finish.ts'
s=open(p).read()
a="      const thin = filmFrameNow() === null ? 1 : wispDay(roomLightNow())\n"
assert s.count(a)==1
s=s.replace(a,"      // In the film the older wisps give way to the smoke columns of afterblast.ts once the blast has ended (the critic, 01:49Z Dec 2: no smoke as a line or a jet).\n      const thin = filmFrameNow() === null ? 1 : wispDay(roomLightNow()) * wispsLeft(filmFrameNow())\n")
s=s.replace("import { makeAfterBlast } from './afterblast'","import { makeAfterBlast, wispsLeft } from './afterblast'")
open(p,'w').write(s)
p='tests/c8s-arena-after.test.ts'
s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (a[:60], s.count(a))
    s=s.replace(a,b)
rep("seenBy, smokeShare, type Box }","seenBy, smokeShare, wispsLeft, type Box }")
rep("""    expect(Math.max(...cols.map((c) => c.wide))).toBeGreaterThanOrEqual(150)
""","""    // 75 px of the page are 150 px of the picture where the lens of the walk shows 2 px for each px of the page.
    expect(Math.max(...cols.map((c) => c.wide))).toBeGreaterThanOrEqual(100)
""")
rep("      expect(c.wide).toBeGreaterThanOrEqual(100)\n","      expect(c.wide).toBeGreaterThanOrEqual(75)\n")
rep("""      expect(foot[0]).toBeCloseTo(c.x, 5)
      expect(foot[1]).toBeCloseTo(c.y, 5)""","""      expect(foot[0]).toBeCloseTo(c.x, 5)
      expect(foot[1]).toBeCloseTo(c.y, 5)
      // It winds: its middle line is no ruled line, and it moves with time.
      const mid = columnAt(c, 0.5), later = columnAt(c, 0.5, 1.5)
      expect(Math.hypot(later[0] - mid[0], later[1] - mid[1])).toBeGreaterThan(0.5)""")
a=s.index("  it('has every foot off the button"); b=s.index("  // The lenses the rule is tried through")
s=s[:a]+"""  it('has every foot off the button and off its words, beyond the button on the side away from the arrow', () => {
    const s = scorchFrom(line)
    const cols = columnsOf(s, 7)
    for (const c of cols) {
      expect(offButton(c.x, c.y)).toBeGreaterThanOrEqual(AFTER.footOff)
      expect(offWords(c.x, c.y)).toBeGreaterThanOrEqual(AFTER.footOff)
      // Beyond the button along the blast's line, which runs from him to it: on his side his box would cut it as he walks.
      expect((c.x - KEEP.button.x) * s.ux + (c.y - KEEP.button.y) * s.uy).toBeGreaterThan(SIZE.button.w / 2)
    }
    // Apart, so that they are columns and not one bank.
    for (let i = 0; i < cols.length; i++) for (let j = i + 1; j < cols.length; j++) expect(Math.hypot(cols[i]!.x - cols[j]!.x, cols[i]!.y - cols[j]!.y)).toBeGreaterThanOrEqual(100)
  })
  it('lets the film\\'s older thin wisps give way once the blast has ended, and leaves the page\\'s own as they are', () => {
    expect(wispsLeft(null)).toBe(1)
    expect(wispsLeft(from - 1)).toBe(1)
    expect(wispsLeft(from)).toBe(1)
    expect(wispsLeft(from + Math.ceil(AFTER.wisps * SCENE.fps))).toBe(0)
    expect(wispsLeft(SCENE.last)).toBe(0)
    let last = 1
    for (let f = from; f <= from + 40; f++) { const k = wispsLeft(f); expect(last - k).toBeGreaterThanOrEqual(0); expect(last - k).toBeLessThan(0.1); last = k }
  })
"""+s[b:]
open(p,'w').write(s)
