import sys
p=sys.argv[1]+'/tests/c8s-sky.test.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:120])
    s=s.replace(a,b)
# the far strikes' loop: a strike with a place of its own stands on its own ring and depth
rep("      expect(b.rings.some((r) => Math.abs(Math.hypot(hit.x - 960, hit.y - 540) - r) < 1e-6)).toBe(true)\n      expect(hit.z).toBe(b.under)\n",
    "      const lone = 'far' in strike ? strike.far : null\n      expect((lone ? [lone.ring] : b.rings).some((r) => Math.abs(Math.hypot(hit.x - 960, hit.y - 540) - r) < 1e-6)).toBe(true)\n      expect(hit.z).toBe(lone ? lone.under : b.under)\n")
rep("    expect(src).toMatch(/const lands = down && called\\.z === bo\\.under/)\n","    expect(src).toMatch(/const lands = down && called\\.z < 0/)\n")
i=s.index("  it('the strike of FALL, which lands behind a near column of smoke,"); j=s.index("  it('the strike of FALL falls four frames after the cut and dies while it burns")
NEW = r'''  it('the strike of FALL, which stands far out on the ground left of a near column of smoke, is thick from the cloud to its end and is drawn once: no strike is drawn a second time over the smoke', () => {
    const own = BEYOND.bolt.at.find((s) => s.cue === 'FALL')!
    expect('taper' in own && own.taper).toEqual([2.6, 2.3])
    expect('forks' in own && own.forks).toBe(1.5)
    expect(BEYOND.bolt.at.filter((s) => 'through' in s)).toHaveLength(0)
    expect(BEYOND.bolt.at.filter((s) => 'forks' in s)).toHaveLength(1)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).not.toMatch(/boltThrough|uThrough/)
    expect(src).toMatch(/vT = aSide\.w \* \(uEnds\.y > uEnds\.x \? smoothstep\(uEnds\.x, uEnds\.y, position\.z\) : 1\.0\)/)
  })

  it('the strike of FALL has a place and lights of its own: a foot 2500 px from the page\'s middle and 270 px under it, the trunk leaning the other way, nothing of its flash in the room\'s light, a small dab at the foot on its first two frames, a soft end and a glow in the smoke on its second flash, and its cold light on the edges of what stands before it on its first three frames, drawn in frames of the film only', () => {
    const b = BEYOND.bolt, own = b.at.find((s) => s.cue === 'FALL')!, n = b.at.indexOf(own)
    if (!('far' in own)) throw new Error('the strike of FALL has no place of its own')
    const lone = own.far, e = lone.edge
    expect(b.at.filter((s) => 'far' in s)).toHaveLength(1)
    expect([lone.ring, lone.under, lone.lean, lone.room]).toEqual([2500, -270, Math.PI, 0])
    expect(lone.ring).toBeGreaterThan(Math.max(...b.rings))
    expect(lone.under).toBeLessThan(b.under)
    const v = view(100, { breaks: [] }), frame = CUE.FALL + own.after, hit = boltOf(frame, v)
    expect(hit.n).toBe(n)
    if (lensOf(frame, v) !== null && hit.live) {
      expect(hit.z).toBe(lone.under)
      expect(Math.hypot(hit.x - 960, hit.y - 540)).toBeCloseTo(lone.ring, 6)
    }
    expect(boltOf(null, v).n).toBe(-1)
    expect(lone.dab.sizes).toEqual([1, 0.5])
    expect(lone.dab.sizes.length).toBeLessThan(b.full)
    expect(lone.dab.wide * lone.dab.sizes[0] * Math.max(...lone.dab.core) * (540 / b.ref)).toBeLessThanOrEqual(24)
    expect(lone.end[0]).toBeLessThan(lone.end[1])
    expect(lone.patch[0]).toBeLessThan(BEYOND.deck.patch[3])
    expect(lone.patch[1]).toBeLessThan(BEYOND.deck.patch[1])
    expect(e.on).toHaveLength(b.full)
    expect(e.on[0]).toBe(1)
    for (let i = 1; i < e.on.length; i++) expect(e.on[i]!).toBeLessThan(e.on[i - 1]!)
    expect(e.rim[1] * (2160 / b.ref)).toBeLessThanOrEqual(40)
    expect(e.within[1]).toBeLessThan(e.within[0])
    expect(e.pale[0]).toBeLessThan(e.pale[1])
    expect(e.pale[1]).toBeLessThan(1)
    expect(e.low[0]).toBeLessThan(1)
    expect(e.low[1]).toBeLessThan(1)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/footDab\.visible = smokeGlow\.visible = edge\.visible = false\n    boltMat\.uniforms\.uEnds!\.value\.set\(1, 0\)\n    if \(frame !== null && lone && lands && bolt\.visible && glows > 0\) \{/)
    expect(src).toMatch(/edge\.visible = age < e\.on\.length/)
    expect(src).toMatch(/smokeGlow\.visible = age >= bo\.again\[0\]/)
    expect(src).toMatch(/footDab\.visible = age < dab\.sizes\.length/)
    expect(src).toMatch(/edge\.onBeforeRender = \(renderer, scene, camera\): void => \{\n    if \(peeking\) return\n/)
    expect(src).toMatch(/for \(int i = 1; i <= 40; i\+\+\) \{/)
    expect(src.match(/renderer\.render\(scene, camera\)/g)).toHaveLength(1)
    expect(src).toMatch(/\(beside \? BEYOND\.bolt\.near\.room : BEYOND\.deck\.wide\) : 1\) \* \(lone \? lone\.room : 1\)\)/)
    expect(src).toMatch(/strike\(called\.n, fx, fy, called\.z, called\.turn \+ \(lone \? lone\.lean : 0\), called\.high,/)
    expect(src).toMatch(/uPatchSoft!\.value = !flared && lone \? lone\.patch\[1\] : 0/)
    expect(src).toMatch(/1\.0 - smoothstep\(uPale\.x, uPale\.y, seenHere\)/)
    expect(src).not.toMatch(/globalThis/)
  })

'''
s=s[:i]+NEW+s[j:]
rep("    for (const t of [...life.through, ...life.again.through]) {\n      expect(t[0]).toBeLessThan(t[1])\n      expect(t[1]).toBeLessThan(own.through[1])\n    }\n","")
open(p,'w').write(s)
