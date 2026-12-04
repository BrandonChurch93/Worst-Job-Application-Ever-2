P='/home/user/workspace/wja-scratch/c8/wreck/heat/src/arena/wounds/index.ts'
s=open(P).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100])
    s=s.replace(a,b)
# import the switch
rep("import { HOLES, SLAM_AT, SLAM_MID, WOUND,","import { HOLES, SLAM_AT, SLAM_MID, SLAM_REWORK, WOUND,")
# (a) the lit side of a wide crack: the join's places, no more
rep("c.pts.filter((p) => p.w > 4).map((p) => ({ ...p, x: p.x + 0.34 * p.w, y: p.y - 0.31 * p.w, w: p.w }))","c.pts.filter((p) => p.w > 4).map((p) => ({ x: p.x + 0.34 * p.w, y: p.y - 0.31 * p.w, w: p.w, b: (p as { b?: number }).b }))")
# (b) the cut's depth toward a slab's edge
rep("    const deep = half * F.deep * Math.min(1, toEdge / EDGE_SHALLOW)\n","    const deep = half * F.deep * (SLAM_REWORK ? Math.min(1, toEdge / EDGE_SHALLOW) : 1)\n")
# (d) the slam's dust
rep("export const SLAM_DUST = { size: 0.12 } as const\n","export const SLAM_DUST = { size: SLAM_REWORK ? 0.12 : 1 } as const\n")
rep("(o.kind === 'slam' ? SLAM_DUST.size : 1), kick: o.kind === 'slam',","(o.kind === 'slam' ? SLAM_DUST.size : 1), kick: SLAM_REWORK && o.kind === 'slam',")
rep("* SLAM_DUST.size, kick: true,","* SLAM_DUST.size, kick: SLAM_REWORK,",3)
# (e) the front plates
a="    slamFront(foot).forEach((w, j) => {\n      const raft = rafts[w.slab]!, born = Math.ceil(w.from ?? SLAM_AT.frame), life = [born, 1, 0, 0]\n"
rep(a,"""    slamFront(foot).forEach((w, j) => {
      // (SLAM_REWORK off: the front plates as on join cb4be3a6, lifted, each over its own dark gap, with dust.)
      if (!SLAM_REWORK) {
        const raft = rafts[w.slab]!
        crack(raft, gapUnder(w))
        raft.wedges.push(w)
        raft.puffs.push({ x: w.x, y: w.y, z: 0, size: 40 + 20 * h(j, 1, 387), born: SLAM_AT.frame + 3 + Math.round(6 * h(j, 2, 387)), smoke: false, seed: h(j, 3, 387), far: 40 + 40 * h(j, 4, 387), wx: Math.cos(w.out + Math.PI), wy: Math.sin(w.out + Math.PI) })
        return
      }
      const raft = rafts[w.slab]!, born = Math.ceil(w.from ?? SLAM_AT.frame), life = [born, 1, 0, 0]
""")
# (f) soot stains and glass on his bare floor
rep("      if (inBare(x, y, r * 0.8)) continue\n","      if (SLAM_REWORK && inBare(x, y, r * 0.8)) continue\n")
rep("for (const l of trenchGlass(line)) if (!inBare(l.x, l.y, l.size / 2)) rafts","for (const l of trenchGlass(line)) if (!SLAM_REWORK || !inBare(l.x, l.y, l.size / 2)) rafts")
# (g) the thinned dust of the slam's low lens
rep("    now.nearDust.value = f >= SLAM_AT.frame - NEAR_DUST.frames[0]","    now.nearDust.value = SLAM_REWORK && f >= SLAM_AT.frame - NEAR_DUST.frames[0]")
open(P,'w').write(s); print('index written; SLAM_REWORK uses',s.count('SLAM_REWORK'))
