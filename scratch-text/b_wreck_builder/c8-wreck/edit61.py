def patch(path, pairs):
    s=open(path).read()
    for old,new,cnt in pairs:
        assert s.count(old)==cnt,(path,old[:80],s.count(old))
        s=s.replace(old,new)
    open(path,'w').write(s)
F='../wreck-wt/src/arena/wounds/furrow.ts'
patch(F,[
 ("least: 16, before: 260,","least: 16, turn: 0.5, before: 260,",1),
 ("      const ox = side * s.nx, oy = side * s.ny, slip = 14 * (h(id, 77) - 0.5)\n",
  "      const ox = side * s.nx, oy = side * s.ny, slip = 14 * (h(id, 77) - 0.5)\n      // (No even row: each is turned a little about its own middle, up to `turn` / 2 either way, and stands that much farther out, so that no corner of it comes nearer the beam.)\n      const turn = L.turn * (h(id, 80) - 0.5), c2 = Math.cos(Math.atan2(oy, ox) + turn), s2 = Math.sin(Math.atan2(oy, ox) + turn)\n",1),
 ("        const edge = edge0 + back, long = long0 * cut\n","        const long = long0 * cut\n",1),
 ("        const flat = long * Math.cos(tip), high = long * Math.sin(tip)\n        const x = s.x + ox",
  "        const flat = long * Math.cos(tip), high = long * Math.sin(tip)\n        const edge = edge0 + back + (wide / 2) * Math.abs(Math.sin(turn)) + (flat / 2) * (1 - Math.cos(turn))\n        const x = s.x + ox",1),
 ("        // Its whole footprint: nine places from the hinge to the raised edge.","        // Its whole footprint, turned: nine places from the raised edge to the hinge.",1),
 ("        for (const u of [0, 0.5, 1]) for (const v of [-0.5, 0, 0.5]) {\n          const px = x - ox * flat * u + s.tx * wide * v + PAGE.w / 2, py = PAGE.h / 2 - (y - oy * flat * u + s.ty * wide * v)\n",
  "        for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) {\n          const px = x - ox * flat / 2 + c2 * flat * u - s2 * wide * v + PAGE.w / 2, py = PAGE.h / 2 - (y - oy * flat / 2 + s2 * flat * u + c2 * wide * v)\n",1),
 ("        if (!row) first.push({ side, d: mid, wide, reach: edge + flat })","        if (!row) first.push({ side, d: mid, wide, reach: edge + flat + (wide / 2) * Math.abs(Math.sin(turn)) })",1),
 ("tip, turn: 0.2 * (h(id, 80) - 0.5), shade: 0.72 + 0.28 * h(id, 81)","tip, turn, shade: 0.72 + 0.28 * h(id, 81)",1),
])
T='../wreck-wt/tests/c8-wounds-furrow.test.ts'
patch(T,[
 ("""      const ex = w.x - c * flat, ey = w.y - sn * flat
      let near = all[0]!
      for (const s of all) if (Math.hypot(s.x - ex, s.y - ey) < Math.hypot(near.x - ex, near.y - ey)) near = s
      const off = (ex - near.x) * near.nx + (ey - near.y) * near.ny
      expect(Math.abs(off), `slab ${w.seed}: its raised edge from the beam's line`).toBeGreaterThanOrEqual(Math.max(beam.radius, beam.half) + 12)
""","""      // (Each is turned a little about its own middle: the raised edge is measured at its middle and at both its corners, as turned.)
      const c2 = Math.cos(w.out + w.turn), s2 = Math.sin(w.out + w.turn), cx = w.x - c * flat / 2, cy = w.y - sn * flat / 2
      const ex = w.x - c * flat, ey = w.y - sn * flat
      let near = all[0]!
      for (const s of all) if (Math.hypot(s.x - ex, s.y - ey) < Math.hypot(near.x - ex, near.y - ey)) near = s
      const off = (ex - near.x) * near.nx + (ey - near.y) * near.ny
      for (const v of [-0.5, 0, 0.5]) {
        const qx = cx - c2 * flat / 2 - s2 * w.wide * v, qy = cy - s2 * flat / 2 + c2 * w.wide * v
        let by = all[0]!
        for (const s of all) if (Math.hypot(s.x - qx, s.y - qy) < Math.hypot(by.x - qx, by.y - qy)) by = s
        expect(Math.abs((qx - by.x) * by.nx + (qy - by.y) * by.ny), `slab ${w.seed}: its raised edge at ${v} from the beam's line`).toBeGreaterThanOrEqual(Math.max(beam.radius, beam.half) + 12)
      }
      turns.push(w.turn)
""",1),
 ("    const wides: number[] = [], tips: number[] = []\n","    const wides: number[] = [], tips: number[] = [], turns: number[] = []\n",1),
 ("""      // Its footprint on the page: nine places from the hinge to the raised edge.
""","""      // Its footprint on the page, as turned: nine places from the raised edge to the hinge.
""",1),
 ("""      for (const u of [0, 0.5, 1]) for (const v of [-0.5, 0, 0.5]) {
        const px = w.x - c * flat * u - sn * w.wide * v + PAGE.w / 2, py = PAGE.h / 2 - (w.y - sn * flat * u + c * w.wide * v)
""","""      for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) {
        const px = cx + c2 * flat * u - s2 * w.wide * v + PAGE.w / 2, py = PAGE.h / 2 - (cy + s2 * flat * u + c2 * w.wide * v)
""",1),
 ("    expect(Math.max(...tips) - Math.min(...tips)).toBeGreaterThanOrEqual(0.2)\n","    expect(Math.max(...tips) - Math.min(...tips)).toBeGreaterThanOrEqual(0.2)\n    // and they do not stand square to the cut: turned either way, by a quarter of a radian between the most turned.\n    expect(Math.max(...turns) - Math.min(...turns)).toBeGreaterThanOrEqual(0.25)\n    expect(Math.min(...turns)).toBeLessThan(0)\n    expect(Math.max(...turns)).toBeGreaterThan(0)\n",1),
])
print('ok')
