import sys
root=sys.argv[1]
def edit(path, reps):
    p=root+'/'+path; s=open(p).read()
    for a,b in reps:
        if s.count(a)==0 and s.count(b)==1: continue
        assert s.count(a)==1, (path, s.count(a), a[:100]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/arena/wounds/low.ts', [
("top: [1, 0.9], hot: [1, 0.42, 0.13], edge: false as boolean } as const",
 "top: [1, 0.9], hot: [1, 0.42, 0.13], under: 0.24, foot: 0.3 } as const\n// (under: a lip of the slam's wall is heaved whole: its low end stands this share of its height off the floor, a dark broken face under the lit top: the \"dark gap under it\" of\n// the sheet critic, 7:47 AM MT, December 2; foot: the share of that face, from the floor up, that the hot edge takes: \"the hot edge thin and in the gap, not a stroke along the top\".)"),
("""// The lit edge of such a wedge alone: the band between its broken face and its top, a hair proud of it, so that it can be drawn in a colour of its own with the wedge's own
// matrix (index.ts: the lips of the slam's wall).
export function heaveEdgeGeometry(): THREE.BufferGeometry {
  const rim = lowOutline(), n = rim.length, L = HEAVE.lip, at: number[] = []
  const high = (u: number): number => Math.max(0, 0.5 - u)
  for (let i = 0; i < n; i++) {
    const a = rim[i]!, b = rim[(i + 1) % n]!
    const za = high(a[0]), zb = high(b[0])
    if (za <= 0 && zb <= 0) continue
    const ex = b[0] - a[0], ey = b[1] - a[1], l = Math.hypot(ex, ey) || 1, ox = (ey / l) * 0.012, oy = (-ex / l) * 0.012
    at.push(a[0] + ox, a[1] + oy, za * (1 - L.deep), b[0] + ox, b[1] + oy, zb * (1 - L.deep), b[0] + ox, b[1] + oy, zb * 1.01)
    at.push(a[0] + ox, a[1] + oy, za * (1 - L.deep), b[0] + ox, b[1] + oy, zb * 1.01, a[0] + ox, a[1] + oy, za * 1.01)
  }""",
"""// The hot edge of a lip of the slam's wall alone: a thin band at the foot of the dark face under its low end, a hair proud of it, so that it can be drawn in a colour of its
// own with the wedge's own matrix (index.ts: the lips of the slam's wall). It lies in the gap under the piece, not along its top.
export function heaveEdgeGeometry(): THREE.BufferGeometry {
  const rim = lowOutline(), n = rim.length, at: number[] = []
  const z1 = HEAVE.under * HEAVE.foot
  for (let i = 0; i < n; i++) {
    const a = rim[i]!, b = rim[(i + 1) % n]!
    // (the low end: the straight side at x +0.5)
    if (a[0] < 0.45 || b[0] < 0.45) continue
    const ex = b[0] - a[0], ey = b[1] - a[1], l = Math.hypot(ex, ey) || 1, ox = (ey / l) * 0.012, oy = (-ex / l) * 0.012
    // (short of the face's ends, thinning to them)
    const pa = [a[0] + ex * 0.12 + ox, a[1] + ey * 0.12 + oy], pb = [b[0] - ex * 0.14 + ox, b[1] - ey * 0.14 + oy], pm = [(pa[0]! + pb[0]!) / 2, (pa[1]! + pb[1]!) / 2]
    at.push(pa[0]!, pa[1]!, 0.004, pm[0]!, pm[1]!, 0.004, pm[0]!, pm[1]!, z1)
    at.push(pm[0]!, pm[1]!, 0.004, pb[0]!, pb[1]!, 0.004, pm[0]!, pm[1]!, z1)
  }"""),
("""export function heaveGeometry(): THREE.BufferGeometry {
  const rim = lowOutline(), n = rim.length, L = HEAVE.lip
  const at: number[] = [], nor: number[] = [], col: number[] = []
  const tri = (a: number[], b: number[], c: number[], na: number[], ka: number, kb: number, kc: number): void => { at.push(...a, ...b, ...c); nor.push(...na, ...na, ...na); col.push(ka, ka, ka, kb, kb, kb, kc, kc, kc) }
  const high = (u: number): number => Math.max(0, 0.5 - u)
  const tone = (u: number): number => HEAVE.top[0] + (HEAVE.top[1] - HEAVE.top[0]) * high(u)""",
"""export function heaveGeometry(under = 0): THREE.BufferGeometry {
  const rim = lowOutline(), n = rim.length, L = HEAVE.lip
  const at: number[] = [], nor: number[] = [], col: number[] = []
  const tri = (a: number[], b: number[], c: number[], na: number[], ka: number, kb: number, kc: number): void => { at.push(...a, ...b, ...c); nor.push(...na, ...na, ...na); col.push(ka, ka, ka, kb, kb, kb, kc, kc, kc) }
  // (under: the share of its height that its low end stands off the floor; 0: flush at the hinge)
  const high = (u: number): number => under + (1 - under) * Math.max(0, 0.5 - u)
  const tone = (u: number): number => HEAVE.top[0] + (HEAVE.top[1] - HEAVE.top[0]) * Math.max(0, 0.5 - u)"""),
])
edit('src/arena/wounds/index.ts', [
("heaves?: THREE.InstancedMesh; edges?: THREE.InstancedMesh;","heaves?: THREE.InstancedMesh; lips?: THREE.InstancedMesh; edges?: THREE.InstancedMesh;"),
("  const heaveBox = keep(heaveGeometry())","  const heaveBox = keep(heaveGeometry()), lipBox = keep(heaveGeometry(HEAVE.under))"),
("""      // (the lit edge along the top of a lip: OFF. The sheet critic, 7:47 AM MT: "the hot edge thin and in the gap, not a stroke along the top"; the gap is plan.ts lipGap.)
      if (HEAVE.edge && raft.wedges.some((w) => w.heave && w.back)) {
        const e = new THREE.InstancedMesh(heaveEdge, edgeHot, raft.wedges.length)
        raft.wedges.forEach((_, i) => e.setMatrixAt(i, empty))
        e.frustumCulled = false
        raft.edges = e
        raft.group.add(e)
      }""",
"""      // (the lips of the slam's wall: heaved whole, a dark face under the low end (low.ts HEAVE.under), in a mesh of their own; and the hot edge at the foot of that face, for
      // the lips that may have one (plan.ts Wedge.hot). The sheet critic, 7:47 AM MT, December 2: "the hot edge thin and in the gap, not a stroke along the top".)
      if (raft.wedges.some((w) => w.heave && w.back)) {
        const l = new THREE.InstancedMesh(lipBox, floorLit, raft.wedges.length)
        raft.wedges.forEach((w, i) => { l.setMatrixAt(i, empty); l.setColorAt(i, col.setRGB(FLOOR_TOP[0] * w.shade, FLOOR_TOP[1] * w.shade, FLOOR_TOP[2] * w.shade)) })
        l.castShadow = true
        l.receiveShadow = true
        l.frustumCulled = false
        raft.lips = l
        raft.group.add(l)
        const e = new THREE.InstancedMesh(heaveEdge, edgeHot, raft.wedges.length)
        raft.wedges.forEach((_, i) => e.setMatrixAt(i, empty))
        e.frustumCulled = false
        raft.edges = e
        raft.group.add(e)
      }"""),
# (the into line: by hand in each tree)
("          if (age < 0 || f >= raft.sweptW![n]!) { into.setMatrixAt(n, none); if (into === raft.heaves) raft.edges?.setMatrixAt(n, none); return }","          if (age < 0 || f >= raft.sweptW![n]!) { into.setMatrixAt(n, none); if (into === raft.lips) raft.edges?.setMatrixAt(n, none); return }"),
("          if (into === raft.heaves) {\n            const high = w.long * st","          if (into === raft.heaves || into === raft.lips) {\n            const high = w.long * st"),
("            if (w.back) raft.edges?.setMatrixAt(n, m4)","            if (w.back && w.hot) raft.edges?.setMatrixAt(n, m4)"),
("        if (raft.heaves) raft.heaves.instanceMatrix.needsUpdate = true\n","        if (raft.heaves) raft.heaves.instanceMatrix.needsUpdate = true\n        if (raft.lips) raft.lips.instanceMatrix.needsUpdate = true\n"),
])
edit('src/arena/wounds/plan.ts', [
("// (Wedge.quick:","// (Wedge.hot: a lip of the slam's wall that shows a thin hot edge in the gap under its low end: only those no lens shows near the Submit button, LIP_GAP.button.)\n// (Wedge.quick:"),
("    out.push({ ...w, back: L.back, gone })","    out.push({ ...w, back: L.back, gone, ...(lipFree(w) ? { hot: true } : {}) })"),
("""export function lipGap(w: Wedge): Crack[] {""","""export function lipFree(w: Wedge): boolean {
  const born = Math.ceil(w.from ?? SLAM_AT.frame), last = w.gone ?? born + 12
  for (let f = born; f <= last + 1; f++) if (offButtonSeen(f, w.x, w.y) < LIP_GAP.button + (w.wide * 675) / 300) return false
  return true
}
export function lipGap(w: Wedge): Crack[] {"""),
("""  let free = true
  for (let f = born; f <= born + Math.ceil(LIP_GAP.cool * fps) + 2 && free; f += 2) if (offButtonSeen(f, w.x, w.y) < LIP_GAP.button + w.wide) free = false
  if (!free) return [gap]
""","""  if (!w.hot) return [gap]
"""),
])
