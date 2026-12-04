import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
SC = sys.argv[2] if len(sys.argv)>2 else 'scratch'
rep("import { clearOfBar } from './lava/bar'\n","import { clearOfBar } from './lava/bar'\nimport { FIRE } from './lava/fire'\n")
rep("landed: [200, 0.5, 6, 1, 0.3],\n","landed: [200, 0.5, 6, 1, 0.3], smoke: [12, 0.02],\n")
rep("export function framed(lens: Lens, at: { x: number; y: number; z: number }, view: BossView, body: boolean, n: number, near = false, figure: readonly Seen[] = []): { turn: number; high: number } | null {",
"""const SC_W = ((globalThis as { __cone?: string }).__cone ?? '').includes('W')
export type Smoke = readonly (readonly [number, number, number])[]
export function smokeIn(lens: Lens): Smoke[] {
  const C = FIRE.columns, b = BEYOND.bolt, wide = b.seen.wide, out: [number, number, number][][] = []
  for (const p of C.at) {
    const line: [number, number, number][] = []
    for (let i = 0; i <= b.smoke[0]; i++) {
      const up = i / b.smoke[0], k = C.straight * up + (1 - C.straight) * up ** C.bend
      const x = p.x + C.wind[0] * k, y = p.y + C.wind[1] * k, z = 4 + C.tall * up
      const q = lens(x, y, z), q1 = lens(x + 40, y, z), q2 = lens(x, y + 40, z)
      if (!q || !q1 || !q2) continue
      const scale = Math.max(Math.hypot((q1[0] - q[0]) * wide, q1[1] - q[1]), Math.hypot((q2[0] - q[0]) * wide, q2[1] - q[1])) / 40
      line.push([q[0] * wide, q[1], Math.min(0.5 * (C.wide[0] + (C.wide[1] - C.wide[0]) * up ** C.widens) * scale, C.fit * 0.5) * C.outline[1]])
    }
    if (line.length > 1) out.push(line)
  }
  return out
}

export function framed(lens: Lens, at: { x: number; y: number; z: number }, view: BossView, body: boolean, n: number, near = false, figure: readonly Seen[] = [], smoke: readonly Smoke[] = []): { turn: number; high: number } | null {""")
rep("    if (x > h0 && x < h1 && y > hTop) return false\n    return true\n",
"""    if (x > h0 && x < h1 && y > hTop) return false
    for (const line of smoke) for (let i = 0; i < line.length - 1; i++) {
      const p0 = line[i]!, p1 = line[i + 1]!, dx = p1[0] - p0[0], dy = p1[1] - p0[1]
      const u = clamp(((x * s.wide - p0[0]) * dx + (y - p0[1]) * dy) / Math.max(1e-9, dx * dx + dy * dy))
      if (Math.hypot(x * s.wide - p0[0] - dx * u, y - p0[1] - dy * u) < p0[2] + (p1[2] - p0[2]) * u + (SC_W ? 0.06 : b.smoke[1])) return false
    }
    return true
""")
if SC=='scratch':
    rep("      const run = framed(lens, at, view, body, n, false, lived)\n",
"""      const run = framed(lens, at, view, body, n, false, lived, smoke)
      if (run && frame === list[n]!.frame) { const g = globalThis as { __said3?: string }; const key = n + ':' + ((globalThis as { __cone?: string }).__cone ?? ''); if (g.__said3 !== key) { g.__said3 = key; const q = lens(at.x, at.y, at.z), q2 = lens(at.x, at.y, run.high); console.log('DBG3 ' + frame + ' way ' + key + ' at ' + at.x.toFixed(0) + ',' + at.y.toFixed(0) + ' foot ' + (q ? q.map((v) => v.toFixed(3)).join(',') : 'null') + ' top ' + (q2 ? q2.map((v) => v.toFixed(3)).join(',') : 'null') + ' cols ' + smokeIn(lens).map((l) => l.map((c) => (c[0] / b.seen.wide).toFixed(3) + '/' + c[1].toFixed(3) + '/' + c[2].toFixed(3)).join(' ')).join(' | ')) } }
""")
    rep("  if (lens && !blind) {\n","  const smoke = lens && frame - d >= CUE.STAGE2 && ((globalThis as { __cone?: string }).__cone ?? '').includes('G') ? smokeIn(lens) : []\n  if (lens && !blind) {\n")
    rep("    seen.sort((a, c) => a[0] - c[0])\n    for (const [, at] of seen) {\n      const run = framed(lens, at, view, body, n, false, lived, smoke)\n",
"""    seen.sort((a, c) => a[0] - c[0])
    if (smoke.length > 0 && d === 0) { const g = globalThis as { __said4?: number }; if (g.__said4 !== n) { g.__said4 = n; console.log('DBG4 ' + frame + ' n ' + n + ' aim ' + aim + ' ' + seen.map(([, at]) => { const q = lens(at.x, at.y, at.z)!; return q[0].toFixed(3) + '/' + q[1].toFixed(3) + (framed(lens, at, view, body, n, false, lived) ? 'Y' : 'n') + (framed(lens, at, view, body, n, false, lived, smoke) ? 'Y' : 'n') }).join(' ')) } }
    for (const [, at] of seen) {
      const run = framed(lens, at, view, body, n, false, lived, smoke)
""")
else:
    rep("      const run = framed(lens, at, view, body, n, false, lived)\n","      const run = framed(lens, at, view, body, n, false, lived, smoke)\n")
    rep("  if (lens && !blind) {\n","  const smoke = lens && frame - d >= CUE.STAGE2 ? smokeIn(lens) : []\n  if (lens && !blind) {\n")
open(p,'w').write(s)
