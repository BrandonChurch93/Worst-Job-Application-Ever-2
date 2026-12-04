p='src/arena/wounds/plan.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a[:70], s.count(a))
    s=s.replace(a,b)
rep("sink: w.thick * (0.25 + 0.3 * h(id, 6, 389)),", "sink: Math.min(w.thick / 2 - 0.6, w.thick * (0.15 + 0.2 * h(id, 6, 389))),")
rep("// The dark gap a lifted plate leaves: a short wide dry cut under its raised edge.\n", """// The split between a low plate's two pieces: a thin dark line from its low end to where the two broken ends part.
export function lowSplit(w: Wedge): Crack {
  const id = Math.round(w.x * 7 + w.y * 13)
  const gap = 1 + 0.6 * h(id, 1, 389), share = 0.38 + 0.24 * h(id, 2, 389), first = h(id, 3, 389) < 0.5 ? 1 : -1
  const at = first * (-w.wide / 2 + share * (w.wide - gap) + gap / 2), run = w.long * Math.cos(w.tip)
  const c = Math.cos(w.out + w.turn), s = Math.sin(w.out + w.turn), cx = w.x - (Math.cos(w.out) * run) / 2, cy = w.y - (Math.sin(w.out) * run) / 2
  const pts: Crack['pts'] = []
  for (let k = 0; k <= 8; k++) { const u = 0.52 - 0.8 * (k / 8); pts.push({ x: cx + c * run * u - s * at, y: cy + s * run * u + c * at, w: (gap + 0.5) * (k === 0 ? 0.4 : 0.7 + 0.6 * h(id, 10 + k, 389)) }) }
  return { pts, born: Math.ceil(w.from ?? HOLES[w.hole]!.born), hot: 0, cool: 1, kept: 0, glow: 0, torn: true }
}
// The dark gap a lifted plate leaves: a short wide dry cut under its raised edge.
""")
open(p,'w').write(s)
p='src/arena/wounds/index.ts'; s=open(p).read()
rep("gapUnder, lowHalves, lowRim, skid,", "gapUnder, lowHalves, lowRim, lowSplit, skid,")
rep("""      // the dark under it: seen in the split between its two pieces and under its raised end
      const rim = lowRim(w, 0.93), mx = rim.reduce((a, p) => a + p.x, 0) / rim.length, my = rim.reduce((a, p) => a + p.y, 0) / rim.length
      const mid = raft.marks.add(mx, my, 0.25, { aCol: [...SOOT, 0.9], aLife: life }), ring = rim.map((p) => raft.marks.add(p.x, p.y, 0.25, { aCol: [...SOOT, 0.9], aLife: life }))
      for (let i = 0; i < ring.length; i++) raft.marks.tri(mid, ring[i]!, ring[(i + 1) % ring.length]!)
      crack(raft, gapUnder(w))
      for (const half of lowHalves(w)) raft.wedges.push(half)
""", """      // its two pieces, the dark under each (never wider than the piece: no black shape beside it), the dark line of the split between them and the thin gap round each broken end
      for (const half of lowHalves(w)) {
        const rim = lowRim(half, 0.9), mx = rim.reduce((a, p) => a + p.x, 0) / rim.length, my = rim.reduce((a, p) => a + p.y, 0) / rim.length
        const mid = raft.marks.add(mx, my, 0.25, { aCol: [...SOOT, 0.9], aLife: life }), ring = rim.map((p) => raft.marks.add(p.x, p.y, 0.25, { aCol: [...SOOT, 0.9], aLife: life }))
        for (let i = 0; i < ring.length; i++) raft.marks.tri(mid, ring[i]!, ring[(i + 1) % ring.length]!)
        crack(raft, gapUnder(half))
        raft.wedges.push(half)
      }
      crack(raft, lowSplit(w))
""")
rep("      const r = S.stain[0] + (S.stain[1] - S.stain[0]) * h(j, 3, 380)\n", "      const r = S.stain[0] + (S.stain[1] - S.stain[0]) * h(j, 3, 380)\n      if (inBare(x, y, r * 0.8)) continue\n")
# wedge pose
rep("""          if (age < 0 || f >= raft.sweptW![n]!) { raft.boxes!.setMatrixAt(n, none); return }
          // A plate the shock wall lifts jumps as the wall passes and comes down tipped.
          const hop = w.from !== undefined && !w.life && age < WOUND.wedge.hopLong""", """          // (A low broken piece of the floor is drawn in the room's light, in the mesh of such pieces; its place in this one stays empty. It does not hop.)
          const into = w.low && raft.lows ? raft.lows : raft.boxes!
          if (into !== raft.boxes) raft.boxes!.setMatrixAt(n, none)
          if (age < 0 || f >= raft.sweptW![n]!) { into.setMatrixAt(n, none); return }
          // A plate the shock wall lifts jumps as the wall passes and comes down tipped.
          const hop = w.from !== undefined && !w.life && !w.low && age < WOUND.wedge.hopLong""")
rep("""st * w.long / 2 + ct * w.thick / 2 - 0.3 * w.thick + hop - plateSink(w.thick, stands))
          raft.boxes!.setMatrixAt(n, m4)""", """st * w.long / 2 + ct * w.thick / 2 - (w.low ? 0.5 * w.thick + (w.sink ?? 0) : 0.3 * w.thick) + hop - plateSink(w.thick, stands))
          into.setMatrixAt(n, m4)""")
rep("        raft.boxes.instanceMatrix.needsUpdate = true\n", "        raft.boxes.instanceMatrix.needsUpdate = true\n        if (raft.lows) raft.lows.instanceMatrix.needsUpdate = true\n")
# lump pose
rep("""          const at = lumpAt(l, (f - l.born) / fps)
          const flat = (l.plate || l.chunk) && !!raft.slabs
""", """          const at = lumpAt(l, (f - l.born) / fps)
          // (A chip of the floor that jumps where it breaks out and lies there: in the room's light, in the mesh of the low pieces, flat, a little askew while it is in the air.)
          if (l.floor && raft.lows) {
            const n2 = raft.wedges.length + n, k = Math.min(1, Math.max(0, (f - l.born) / fps / l.air)), up = Math.sin(Math.PI * k)
            raft.stones!.setMatrixAt(n, none)
            raft.slabs?.setMatrixAt(n, none)
            if (!at.shown || f >= raft.sweptL![n]!) { raft.lows.setMatrixAt(n2, none); return }
            const keeps = pieceKeeps(l, standsAt(raft.trodL![n]!, f)), thin = l.size * Math.max(0.22, Math.min(0.4, l.flat * 0.5))
            m4.compose(v.set(at.x, at.y, (thin * 0.5 + l.high * 4 * k * (1 - k)) * keeps), q.setFromEuler(e.set(0.5 * up * (l.pale - 0.5), 0.45 * up * (l.flat - 0.6), l.turn + 0.3 * k)), sc.set(l.size * 1.1, l.size * (0.6 + 0.35 * l.pale), thin).multiplyScalar(keeps))
            raft.lows.setMatrixAt(n2, m4)
            return
          }
          const flat = (l.plate || l.chunk) && !!raft.slabs
""")
# mesh
rep("""        raft.slabs = s
        raft.group.add(s)
      }
    }
""", """        raft.slabs = s
        raft.group.add(s)
      }
    }
    // (The sheet critic on sheet 73, the cause proven there: my piece's stuff takes none of the room's lights, so a level top read 20 levels darker than the floor beside it.) The
    // low broken pieces of the floor and the chips that jump by them are drawn in a stuff of the room, lit by the room's lights and shadows as the floor is: one place for every
    // plate and after them one for every thrown piece of this slab, the places of the others empty.
    if (raft.wedges.some((w) => w.low) || raft.lumps.some((l) => l.floor)) {
      const m = new THREE.InstancedMesh(lowBox, floorLit, raft.wedges.length + raft.lumps.length), empty = new THREE.Matrix4().makeScale(0, 0, 0)
      for (let i = 0; i < m.count; i++) { m.setMatrixAt(i, empty); m.setColorAt(i, col.setRGB(FLOOR_TOP[0], FLOOR_TOP[1], FLOOR_TOP[2])) }
      raft.wedges.forEach((w, i) => { if (w.low) m.setColorAt(i, col.setRGB(FLOOR_TOP[0] * w.shade, FLOOR_TOP[1] * w.shade, FLOOR_TOP[2] * w.shade)) })
      raft.lumps.forEach((l, i) => { if (l.floor) { const k = 0.9 + 0.1 * l.pale; m.setColorAt(raft.wedges.length + i, col.setRGB(FLOOR_TOP[0] * k, FLOOR_TOP[1] * k, FLOOR_TOP[2] * k)) } })
      m.castShadow = true
      m.receiveShadow = true
      m.frustumCulled = false
      raft.lows = m
      raft.group.add(m)
    }
""")
rep("  const box = keep(pieceGeometry())\n", """  const box = keep(pieceGeometry())
  // The same piece for the room's light: its top the floor's tone, its broken sides and its underside the same stuff darker (no brown).
  const lowBox = keep(pieceGeometry())
  { const nor = lowBox.getAttribute('normal'), c = new Float32Array(nor.count * 3); for (let i = 0; i < nor.count; i++) { const k = nor.getZ(i) > 0.5 ? 1 : nor.getZ(i) < -0.5 ? 0.3 : FLOOR_SIDE; c.set([k, k, k], i * 3) } lowBox.setAttribute('color', new THREE.BufferAttribute(c, 3)) }
  const floorLit = keep(capped(beamLit(studio(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(1, 1, 1), roughness: 0.8, metalness: 0, specularIntensity: 0.25, vertexColors: true }))), false, false))
""")
rep("const h = (a: number, b: number, c: number): number => hash01(a, b, c)\n", """const h = (a: number, b: number, c: number): number => hash01(a, b, c)
// The colour of a low broken piece's top under the room's lights, set so that a level top reads as the floor beside it; and how dark its broken sides are against it.
const FLOOR_TOP = [0.66, 0.68, 0.72] as const, FLOOR_SIDE = 0.5
""", 1)
open(p,'w').write(s); print('ok')
