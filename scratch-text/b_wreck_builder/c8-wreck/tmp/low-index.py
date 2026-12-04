p='src/arena/wounds/index.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a[:70], s.count(a))
    s=s.replace(a,b)
rep("slamCracks, slamFront, slamHalt, slamNear, slamPlates, gapUnder,", "slamCracks, slamFront, slamHalt, slamNear, slamPlates, gapUnder, lowHalves, lowRim, skid, BARE, inBare,")
rep("slabs?: THREE.InstancedMesh; glass: Lump[]", "slabs?: THREE.InstancedMesh; lows?: THREE.InstancedMesh; glass: Lump[]")
# crack: torn
rep("""function crack(raft: Raft, c: Crack): void {
""", """function crack(raft: Raft, c: Crack): void {
  // A torn dry crack (plan.ts torn): drawn at its own widths, thin where it is thin, with the pale lit side of its groove along the side away from the room's light where it is
  // wide enough to have one. No least width: under a close lens a line of one width is a bar.
  if (c.torn) {
    const life = [c.born, 1, 0, 0], dark = c.dim ?? 0.9
    band(raft.marks, c.pts, 0.3, 1, [...SOOT, dark], life)
    band(raft.marks, c.pts.map((p) => ({ x: p.x + 0.5 * p.w + 0.3, y: p.y - 0.45 * p.w - 0.25, w: 0.7, a: p.w > 1.1 ? 1 : 0 })), 0.36, 1, [0.74, 0.73, 0.71, 0.6 * dark], life)
    return
  }
""")
# front plates
old = s[s.index("    slamFront(foot).forEach((w, j) => {\n"):s.index("    const near = slamHalt()\n")]
new = """    // (The sheet critic on sheets 72 and 73: low broken floor, a piece cracked through with a lit and a dark edge, grit, a chip or two, a faint scorch; no flat black wedge.)
    slamFront(foot).forEach((w, j) => {
      const raft = rafts[w.slab]!, born = Math.ceil(w.from ?? SLAM_AT.frame), life = [born, 1, 0, 0]
      // the dark under it: seen in the split between its two pieces and under its raised end
      const rim = lowRim(w, 0.93), mx = rim.reduce((a, p) => a + p.x, 0) / rim.length, my = rim.reduce((a, p) => a + p.y, 0) / rim.length
      const mid = raft.marks.add(mx, my, 0.25, { aCol: [...SOOT, 0.9], aLife: life }), ring = rim.map((p) => raft.marks.add(p.x, p.y, 0.25, { aCol: [...SOOT, 0.9], aLife: life }))
      for (let i = 0; i < ring.length; i++) raft.marks.tri(mid, ring[i]!, ring[(i + 1) % ring.length]!)
      crack(raft, gapUnder(w))
      for (const half of lowHalves(w)) raft.wedges.push(half)
      // a faint scorch beside it, drawn out along the line from the feet
      {
        const a = w.out, x = w.x + Math.cos(a) * 6, y = w.y + Math.sin(a) * 6, r = 12 + 8 * h(j, 5, 387)
        const c0 = raft.marks.add(x, y, 0.15, { aCol: [...SOOT, 0.2 + 0.1 * h(j, 6, 387)], aLife: life }), edge: number[] = []
        for (let i = 0; i < 12; i++) { const b = (i / 12) * 6.283, k = r * (0.7 + 0.6 * h(j, 10 + i, 387)); const u = Math.cos(b) * k * 1.6, v = Math.sin(b) * k * 0.7; edge.push(raft.marks.add(x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v, 0.15, { aCol: [...SOOT, 0], aLife: life })) }
        for (let i = 0; i < 12; i++) raft.marks.tri(c0, edge[i]!, edge[(i + 1) % 12]!)
      }
      // grit along its broken end, and a chip or two that jump as it breaks and lie by it
      const end = lowRim(w, 1.12)
      for (let i = 0; i < 9; i++) {
        const t = h(j, 30 + i, 387), n = 2 + Math.floor(1.999 * t), k = 2 * t - Math.floor(2 * t), a0 = end[n]!, b0 = end[(n + 1) % 5]!
        const x = a0.x + (b0.x - a0.x) * k + 5 * (h(j, 40 + i, 387) - 0.5), y = a0.y + (b0.y - a0.y) * k + 5 * (h(j, 50 + i, 387) - 0.5), r = 0.5 + 0.9 * h(j, 60 + i, 387), b = 6.283 * h(j, 70 + i, 387)
        const g = [0, 2.2, 4.3].map((d) => raft.marks.add(x + Math.cos(b + d) * r, y + Math.sin(b + d) * r * 0.8, 0.3, { aCol: [...SOOT, 0.75], aLife: life }))
        raft.marks.tri(g[0]!, g[1]!, g[2]!)
      }
      for (let i = 0; i < 2; i++) {
        const p = end[2 + i + Math.round(h(j, 80 + i, 387))]!, x = p.x + 6 * (h(j, 81 + i, 387) - 0.5), y = p.y + 6 * (h(j, 83 + i, 387) - 0.5)
        if (inBare(x, y, 0)) continue
        raft.lumps.push({ hole: foot, born, x0: x, y0: y, x, y, size: 3.5 + 3 * h(j, 85 + i, 387), flat: 0.4 + 0.3 * h(j, 87 + i, 387), air: 0.1 + 0.08 * h(j, 89 + i, 387), high: 4 + 7 * h(j, 91 + i, 387), spin: 2, turn: 6.283 * h(j, 93 + i, 387), pale: h(j, 95 + i, 387), slab: w.slab, chunk: true, floor: true })
      }
    })
    // (The Builder, 11:51 PM MT, December 1: bare floor where he lands and lies, a skid and dust. The sheet critic: no dust other than a low dark streak.) The skid: a few scratches
    // of unlike length and width along the line he slides, and one low dark streak of soot along it, soft at its sides, each part made as he passes it.
    const sk = skid()
    if (sk) {
      const dx = sk.x1 - sk.x0, dy = sk.y1 - sk.y0, long = Math.hypot(dx, dy) || 1, ux = dx / long, uy = dy / long
      const slide = Math.max(1, (CUE.CRAWL - sk.born) * 0.35)
      const cut = (pts: Crack['pts'], make: (part: Crack['pts'], born: number) => void): void => {
        // by slab, and in parts of four places so that each is made as he passes it
        for (const f of filed({ pts, born: sk.born, hot: 0, cool: 1, kept: 0, glow: 0 })) for (let i = 0; i + 1 < f.crack.pts.length; i += 3) {
          const part = f.crack.pts.slice(i, i + 4), t = ((part[0]!.x - sk.x0) * ux + (part[0]!.y - sk.y0) * uy) / long
          if (part.length > 1) make(part, sk.born + Math.round(slide * Math.min(1, Math.max(0, t))))
          void rafts[f.slab]
        }
      }
      const dust: Crack['pts'] = []
      for (let d = -6; d <= long + 4; d += 4) { const t = d / long; dust.push({ x: sk.x0 + ux * d, y: sk.y0 + uy * d, w: BARE.dust[0] * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.5) * (0.8 + 0.4 * h(Math.round(d), 1, 395)), a: Math.min(1, 0.25 + 1.5 * Math.max(0, t)) * (0.7 + 0.3 * h(Math.round(d), 2, 395)) }) }
      for (const f of filed({ pts: dust, born: sk.born, hot: 0, cool: 1, kept: 0, glow: 0 })) for (let i = 0; i + 1 < f.crack.pts.length; i += 3) {
        const part = f.crack.pts.slice(i, i + 4), t = ((part[0]!.x - sk.x0) * ux + (part[0]!.y - sk.y0) * uy) / long
        band(rafts[f.slab]!.marks, part, 0.2, 1, [...SOOT, BARE.dust[1]], [sk.born + Math.round(slide * Math.min(1, Math.max(0, t))), 1, 0, 0], true)
      }
      for (let k = 0; k < BARE.lines; k++) {
        const side = (k - (BARE.lines - 1) / 2) * 3.4 + 2.4 * (h(k, 1, 396) - 0.5), t0 = 0.05 + 0.3 * h(k, 2, 396), t1 = 0.62 + 0.36 * h(k, 3, 396)
        const wide = BARE.wide[0] + (BARE.wide[1] - BARE.wide[0]) * h(k, 4, 396), dark = BARE.dark[0] + (BARE.dark[1] - BARE.dark[0]) * h(k, 5, 396)
        const line: Crack['pts'] = []
        for (let d = t0 * long; d <= t1 * long; d += 3) {
          const t = (d / long - t0) / (t1 - t0), wob = 0.9 * (h(k, 100 + Math.round(d / 9), 396) - 0.5)
          line.push({ x: sk.x0 + ux * d - uy * (side + wob), y: sk.y0 + uy * d + ux * (side + wob), w: Math.max(0.3, wide * Math.sin(Math.PI * Math.min(1, Math.max(0.04, t))) ** 0.6 * (0.6 + 0.8 * h(k, 200 + Math.round(d / 3), 396))) })
        }
        for (const f of filed({ pts: line, born: sk.born, hot: 0, cool: 1, kept: 0, glow: 0 })) for (let i = 0; i + 1 < f.crack.pts.length; i += 3) {
          const part = f.crack.pts.slice(i, i + 4), t = ((part[0]!.x - sk.x0) * ux + (part[0]!.y - sk.y0) * uy) / long
          crack(rafts[f.slab]!, { pts: part, born: sk.born + Math.round(slide * Math.min(1, Math.max(0, t))), hot: 0, cool: 1, kept: 0, glow: 0, torn: true, dim: dark })
        }
      }
    }
"""
rep(old, new)
# remove the unused helper 'cut' I sketched
i = s.index("      const cut = (pts: Crack['pts'], make:"); j = s.index("      const dust: Crack['pts'] = []")
s = s[:i] + s[j:]
# stains off the bare floor
rep("      if (Math.abs(x) > PAGE.w / 2 - 20 || Math.abs(y) > PAGE.h / 2 - 20) continue\n      const raft = rafts[slabOf(x + PAGE.w / 2, PAGE.h / 2 - y)]!\n      const r = S.stain[0]",
    "      if (Math.abs(x) > PAGE.w / 2 - 20 || Math.abs(y) > PAGE.h / 2 - 20) continue\n      const raft = rafts[slabOf(x + PAGE.w / 2, PAGE.h / 2 - y)]!\n      const r = S.stain[0]")
open(p,'w').write(s); print('ok')
