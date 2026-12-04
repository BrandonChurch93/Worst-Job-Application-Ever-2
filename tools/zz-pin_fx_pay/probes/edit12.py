p='src/scenes/pinball/kit/fx-pay.ts'
s=open(p).read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c, (s.count(a), a[:80])
    s=s.replace(a,b)
rep(" *  `spread`: how far they scatter to every side against the plain burst (1 without a way, 0.3 with one). */",
    " *  `spread`: how far they scatter to every side against the plain burst (1 without a way, 0.3 with one); `fan`: balls a frame by which a coin\n *  from the mouth's end is thrown to its own side, away from the mouth's middle (0 without it): a row of windows then throws its coins apart. */")
rep("stay?: boolean; spread?: number }): void {\n  const count = Math.max(0, Math.round(a.count ?? 8))","stay?: boolean; spread?: number; fan?: number }): void {\n  const count = Math.max(0, Math.round(a.count ?? 8))")
rep("a.spread ?? (way ? 0.3 : 1), a.high ?? 0]))","a.spread ?? (way ? 0.3 : 1), a.high ?? 0, a.fan ?? 0]))")
rep("  const high = v[21] ?? 0\n  const cap = mesh.instanceMatrix.count","  const high = v[21] ?? 0\n  const fan = v[22] ?? 0\n  const cap = mesh.instanceMatrix.count")
rep("    const vx = wx * hard + Math.cos(turn) * outward\n","    const vx = wx * hard + Math.cos(turn) * outward + (wide > 0 ? (x0 / (wide / 2)) * fan : 0)\n")
rep("  floor: { burst: 10, flow: 0, way: { x: 0, y: 0.1, z: 0.025 }, up: 0.4, spread: 0.26 },","  floor: { burst: 10, flow: 0, way: { x: 0, y: 0.1, z: 0.025 }, up: 0.4, spread: 0.26, fan: 0.07 },")
rep("spread: F.spread * far, wide,","spread: F.spread * far, fan: F.fan * far, wide,")
open(p,'w').write(s)
