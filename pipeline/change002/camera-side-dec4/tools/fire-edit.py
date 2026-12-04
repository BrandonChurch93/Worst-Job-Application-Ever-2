p='src/boss/finish/camera.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a, s.count(a))
    s=s.replace(a,b)
rep("near?: { by: number; over: number; at: V3 }", "near?: { by: number; over: number; at: V3; hold?: number }")
rep("near: { by: 0.3, over: 8 / 60, at: [95, 20, 50] }", "near: { by: 0.3, over: 8 / 60, at: [95, 20, 50], hold: 2 / 60 }")
rep("  const u = clamp((now - row.from) / Math.max(1e-6, until - row.from))\n", "  const held = Math.max(row.from, now - (row.near?.hold ?? 0))\n  const u = clamp((held - row.from) / Math.max(1e-6, until - row.from))\n")
rep("const near = row.near ? (1 - clamp((now - row.from) / row.near.over)) ** 2 : 0", "const near = row.near ? (1 - clamp((held - row.from) / row.near.over)) ** 2 : 0")
rep("    const b = time - m.fire\n    const k = CAMERA.shake * Math.exp(-b / (CAMERA.shakeDies * 2))", "    const b = Math.max(0, time - m.fire - (m.real ? 2 / FPS : 0))\n    const k = CAMERA.shake * Math.exp(-b / (CAMERA.shakeDies * 2))")
open(p,'w').write(s)
