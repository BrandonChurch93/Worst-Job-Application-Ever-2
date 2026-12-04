p='tests/c8s-arena-after.test.ts'; s=open(p).read()
a="import { AFTER, afterSmoke, columnAt, columnLife, columnRisen, columnWide, columnsOf, keepOff, offBox, placeOf, seenBy, smokeShare, wispsLeft, type Box } from '../src/arena/afterblast'"
assert a in s
s=s.replace(a,"import { AFTER, afterSmoke, columnAt, columnLife, columnRisen, columnWide, columnsOf, keepOff, lowAtCap, lowBeside, lowOn, offBox, placeOf, seenBy, smokeShare, wispsLeft, type Box } from '../src/arena/afterblast'")
a="import { scorchFrom } from '../src/arena/scorch'"
assert a in s
s=s.replace(a,"import { SCORCH, edgeAt, scorchFrom } from '../src/arena/scorch'")
end="""    expect(k.cut).toBe(true)
  })
})
"""
assert s.endswith(end)
s=s[:-len(end)]+"""    expect(k.cut).toBe(true)
  })
  it('lays thin low smoke on the scorched ground alone: on the black of the channel and the burn, none on the pale page', () => {
    const s = scorchFrom(line), L = AFTER.low
    // On the ground: a few px over the floor, drawn before the columns and under the arrow, and thin.
    expect(L.high).toBeLessThanOrEqual(4)
    expect(L.order).toBeLessThan(AFTER.order)
    expect(L.thick).toBeLessThanOrEqual(0.35)
    expect(L.thick).toBeGreaterThanOrEqual(0.2)
    let black = 0, whole = 0, pale = 0
    for (let y = 300; y <= 1000; y += 9) for (let x = 300; x <= 1900; x += 9) {
      const k = lowOn(s, x, y, 7), e = edgeAt(s, x, y, 7)
      expect(k).toBeGreaterThanOrEqual(0)
      expect(k).toBeLessThanOrEqual(1)
      // None on the pale page or on the rim of the black; all of it `edge` px inside.
      if (e.px >= 0) { pale++; expect(k, `pale page (${x}, ${y})`).toBe(0) } else black++
      if (e.px <= -L.edge) { whole++; expect(k, `black (${x}, ${y})`).toBe(1) }
    }
    expect(pale).toBeGreaterThan(1000)
    expect(black).toBeGreaterThan(1000)
    expect(whole).toBeGreaterThan(black * 0.4)
    // Along the channel between the arrow and the button, and on the burn beside the button.
    const mid = (a: number): number => lowOn(s, s.sx + s.ux * a, s.sy + s.uy * a, 7)
    let onChannel = 0, asked = 0
    for (let a = s.at * 0.35; a <= s.at - SCORCH.burn * 0.5; a += 10) { asked++; if (mid(a) > 0.5) onChannel++ }
    expect(onChannel).toBeGreaterThan(asked * 0.7)
    expect(lowOn(s, s.bx, s.by + 80, 7)).toBe(1)
    expect(lowOn(s, s.bx, s.by - 80, 7)).toBe(1)
  })
  it('does not give way to the arrow: beside him the low smoke is thinner, never gone, and lightens black ground by under 8 levels', () => {
    const L = AFTER.low
    expect(lowBeside(0)).toBeCloseTo(L.near, 6)
    expect(lowBeside(-5)).toBeCloseTo(L.near, 6)
    expect(lowBeside(L.nearSoft)).toBe(1)
    let last = lowBeside(0)
    for (let px = 1; px <= L.nearSoft + 10; px++) { const k = lowBeside(px); expect(k).toBeGreaterThanOrEqual(last); expect(k - last).toBeLessThan(0.03); last = k }
    expect(L.near).toBeGreaterThan(0.2)
    // The lightest it is drawn (0.34 of white) over black ground (0.09 of white), at `near` of its thickest: under 8 levels of 255.
    expect(L.thick * L.near * (0.34 - 0.09) * 255).toBeLessThan(8)
    // At the foot of the wreck helper's column it is thin, so that the column's root reads against it.
    expect(lowAtCap(0)).toBeCloseTo(L.cap[1], 6)
    expect(lowAtCap(2 * L.cap[0])).toBe(1)
    expect(L.cap[1]).toBeLessThanOrEqual(0.3)
  })
  it('keeps the low smoke off the button and its words as the columns are, and knows the arrow\\'s box from them', () => {
    const l = lenses()[0]!
    const k = keepOff(l.m, l.p11, { x: 700, y: 650 }, 0)
    expect(k.hero).not.toBeNull()
    expect(k.boxes).toContain(k.hero)
    expect(k.boxes.filter((b) => b !== k.hero).length).toBe(k.boxes.length - 1)
    expect(keepOff(l.m, l.p11, null, 0).hero).toBeNull()
  })
})
"""
open(p,'w').write(s)
