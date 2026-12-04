def patch(path, pairs):
    s=open(path).read()
    for old,new,cnt in pairs:
        assert s.count(old)==cnt,(path,old[:80],s.count(old))
        s=s.replace(old,new)
    open(path,'w').write(s)
F='../wreck-wt/src/arena/wounds/furrow.ts'
patch(F,[
 ("    rubble: { each: [5, 9], size: [9, 34], ends: 0.35, out: [-10, 26], beside: [4, 22] } },",
  "    rubble: { each: [5, 9], size: [9, 34], ends: 0.35, out: [-10, 26], beside: [4, 22] },\n    // (The Builder, 8:09 PM MT: the ground between lips and beam dark with glowing cracks.) Glowing cracks in the ground a torn-up slab left: `each` to a slab, `long` shares of its width, `wide` px,\n    // from under its raised edge to `inward` px past that edge's foot toward the beam; `kept`: the share of their light they keep while the beam burns, after `cool` seconds.\n    glow: { each: [2, 4], long: [0.45, 0.95], wide: [4, 11], inward: 30, cool: 0.5, kept: 0.6 } },",1),
 ("// (The Builder, 8:09 PM MT: large tilted lip slabs with rubble at their feet.) Broken pieces of the floor at rest round each torn-up slab",
  """// (The Builder, 8:09 PM MT: the ground between lips and beam dark with glowing cracks.) The glowing cracks of the ground each torn-up slab left: crooked lines along the lip, from under its raised edge
// to a little past that edge's foot, lit as the slab tips (never before the lip may glow in the view from behind) and out with the beam. None nearer the button or the walk than a slab may stand.
export function furrowLiftGlow(): { born: number; pts: { x: number; y: number; w: number }[] }[] {
  const L = FURROW.lift, G = L.glow, out: { born: number; pts: { x: number; y: number; w: number }[] }[] = []
  for (const w of furrowLifts()) {
    const c = Math.cos(w.out), s = Math.sin(w.out), flat = w.long * Math.cos(w.tip), seed = w.seed ?? 0
    const count = Math.round(span(G.each, h(seed, 110)))
    for (let j = 0; j < count; j++) {
      const id = seed * 8 + j
      // u: px from the hinge toward the beam; the cracks lie from the slab's middle to `inward` px past its raised edge's foot.
      const u = flat * 0.5 + (flat * 0.5 + G.inward) * ((j + h(id, 111)) / count)
      const long = w.wide * span(G.long, h(id, 113)), v0 = (h(id, 114) - 0.5) * (w.wide - long), bend = 14 * (h(id, 115) - 0.5), wide = span(G.wide, h(id, 116) ** 2)
      const pts = [-0.5, -0.15, 0.2, 0.5].map((t, k) => {
        const uu = u + bend * [0, 1, -0.6, 0.3][k]!, v = v0 + long * t
        return { x: w.x - c * uu - s * v, y: w.y - s * uu + c * v, w: wide * [0.3, 1, 0.8, 0.25][k]! }
      })
      if (pts.some((p) => { const px = p.x + PAGE.w / 2, py = PAGE.h / 2 - p.y; return slabOf(px, py) < 0 || offButton(px, py) < L.button || offWalk(px, py) < LIP.walk / 2 || offWords(px, py) < L.words || offBarrel(px, py) < 0 })) continue
      out.push({ born: Math.max(w.from ?? CUE.FIRE, CUE.FIRE + FURROW.lipGlow.from), pts })
    }
  }
  return out
}
// (The Builder, 8:09 PM MT: large tilted lip slabs with rubble at their feet.) Broken pieces of the floor at rest round each torn-up slab""",1),
])
I='../wreck-wt/src/arena/wounds/index.ts'
patch(I,[
 ("    for (const l of [...furrowBow(), ...furrowWake(),",
  "    for (const g of furrowLiftGlow()) band(glow, g.pts, 0.5, 1, [0.5, 0.78, 2, 0.95], [g.born, F.lift.glow.cool, 2, F.lift.glow.kept], true)\n    for (const l of [...furrowBow(), ...furrowWake(),",1),
 ("furrowLifts, furrowLiftRubble, ","furrowLifts, furrowLiftGlow, furrowLiftRubble, ",1),
])
T='../wreck-wt/tests/c8-wounds-furrow.test.ts'
s=open(T).read()
assert s.count("furrowLiftRubble, furrowLifts,")==1 and s.endswith("  })\n})\n")
s=s.replace("furrowLiftRubble, furrowLifts,","furrowLiftGlow, furrowLiftRubble, furrowLifts,")
s=s[:-len("})\n")]+"""
  it('lights glowing cracks in the ground each torn-up slab left, from under its raised edge toward the beam, as it tips and never before the lip may glow, off the button, the walk, the words and the barrel', () => {
    // (The Builder, 8:09 PM MT: the ground between lips and beam dark with glowing cracks. 3:21 PM MT, limit c: in the view from behind the lip stays dark for lipGlow.from frames after the fire.)
    const L = FURROW.lift, G = L.glow, lifts = furrowLifts(), glow = furrowLiftGlow()
    expect(glow.length).toBeGreaterThanOrEqual(lifts.length * 1.5)
    expect(glow.length).toBeLessThanOrEqual(lifts.length * G.each[1])
    expect(G.kept).toBeGreaterThanOrEqual(0.4)
    let past = 0
    for (const g of glow) {
      expect(g.born).toBeGreaterThanOrEqual(CUE.FIRE + FURROW.lipGlow.from)
      expect(g.born).toBeLessThan(CUE.GONE)
      expect(g.pts.length).toBe(4)
      // It lies in the bed of one slab: between that slab's hinge and `inward` px past its raised edge, within its width; and it is lit no sooner than that slab tips.
      const own = lifts.filter((w) => g.born >= w.from! && g.pts.every((p) => {
        const c = Math.cos(w.out), sn = Math.sin(w.out), flat = w.long * Math.cos(w.tip)
        const u = (w.x - p.x) * c + (w.y - p.y) * sn, v = -(p.x - w.x) * sn + (p.y - w.y) * c
        return u > -1 && u < flat + G.inward + 12 && Math.abs(v) < w.wide / 2 + 1
      }))
      expect(own.length).toBeGreaterThan(0)
      const w = own[0]!, flat = w.long * Math.cos(w.tip)
      if (g.pts.some((p) => (w.x - p.x) * Math.cos(w.out) + (w.y - p.y) * Math.sin(w.out) > flat)) past++
      const long = Math.hypot(g.pts[3]!.x - g.pts[0]!.x, g.pts[3]!.y - g.pts[0]!.y)
      expect(long).toBeGreaterThanOrEqual(L.wide[0] * G.long[0] - 1)
      for (const p of g.pts) {
        const px = p.x + PAGE.w / 2, py = PAGE.h / 2 - p.y, tag = `crack at ${Math.round(px)}, ${Math.round(py)}`
        expect(p.w, tag).toBeLessThanOrEqual(G.wide[1])
        expect(offButton(px, py), tag).toBeGreaterThanOrEqual(91)
        expect(offWalk(px, py), tag).toBeGreaterThanOrEqual(LIP.walk / 2)
        expect(offWords(px, py), tag).toBeGreaterThanOrEqual(20)
        expect(offBarrel(px, py), tag).toBeGreaterThanOrEqual(0)
      }
    }
    // Some of them lie past the raised edge, in the open ground toward the beam, where the view from above sees them.
    expect(past).toBeGreaterThanOrEqual(lifts.length / 2)
  })
})
"""
open(T,'w').write(s)
print('ok')
