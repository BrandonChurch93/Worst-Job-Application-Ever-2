import re,io
p='src/arena/beyond.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a, s.count(a))
    s=s.replace(a,b)
rep("pieces: [8, 14], jag: 0.07, slant: 0.1, uneven: [0.5, 1], kink: [0.05, 0.02], most: 96, forks: [2, 4], forkSteps: 3, forkLong: [0.1, 0.2], forkTurn: [0.6, 1.1], forkFar: [0.4, 0.45, 0.7], wide: 10, core: 1.25, glow: 0.2,",
    "pieces: [8, 14], bend: [0.28, 0.44], slant: 0.1, uneven: [0.5, 1], kink: [0.05, 0.005], most: 96, forks: [2, 4], forkSteps: 3, forkLong: [0.1, 0.2], forkTurn: [0.45, 0.85], forkSway: 0.3, forkFar: [0.4, 0.45, 0.7], forkThin: [0.6, 0.2], wide: 10, core: 2, sharp: [0.25, 990], glow: 0.2,")
rep("of `pieces` straight pieces of unequal length, each turned to the other side by up to `jag` of the height and the whole leaning by up to `slant` of it,",
    "of `pieces` straight pieces of unequal length that all run downward, each `bend` radians (from and to) off straight down and most of them to the other side than the one before, so that no turn doubles back, the whole leaning by up to `slant` of the height,")
rep("leaving at `forkTurn` radians from straight down and thinning to nothing,",
    "leaving at `forkTurn` radians from straight down, swaying by up to `forkSway` radians a step, thinner than the trunk (forkThin: their width as a share of the trunk's where they leave and where they end) and ending in the air,")
rep("core: the half width of the hard white core, glow:",
    "core: the half width of the hard white core, sharp: how far past its edge the core marks the picture as standing where the lens is sharp, so that the lens leaves it hard, and the order those marks are drawn in, after all else; glow:")
old=s[s.index("  let side = r(923, 0) < 0.5 ? -1 : 1\n  for (let i = 0; i <= n; i++) {"):s.index("  const forks: number[][][] = []")]
new='''  let side = r(923, 0) < 0.5 ? -1 : 1
  const off: number[] = [0]
  for (let i = 1; i <= n; i++) {
    if (r(924, i) < 0.78) side = -side
    off.push(off[i - 1]! + side * Math.tan(b.bend[0] + (b.bend[1] - b.bend[0]) * r(925, i)) * ((cut[i]! - cut[i - 1]!) / cut[n]!) * tall)
  }
  for (let i = 0; i <= n; i++) {
    const t = cut[i]! / cut[n]!
    const o = off[i]! - off[n]! * t + lean * (1 - t)
    main.push([ex + sx * o, ey + sy * o, high - tall * t])
    if (i < n) bright.push(b.uneven[0] + (b.uneven[1] - b.uneven[0]) * r(926, i))
  }
'''
s=s.replace(old,new)
rep("const bend = a + (r(934 + f, i) * 2 - 1) * 0.45","const bend = a + (r(934 + f, i) * 2 - 1) * b.forkSway")
rep("      const t = j < m ? (j + (r(940 + i, j) - 0.5) * 0.5) / m : 1\n","      const t = j < m ? (j + (r(940 + i, j) - 0.5) * 0.3) / m : 1\n")
rep("export type Lens = ((x: number, y: number, z: number) => [number, number] | null) & { eye: readonly [number, number, number] }",
    "export type Lens = ((x: number, y: number, z: number) => [number, number] | null) & { eye: readonly [number, number, number]; focus: number }")
rep("  return Object.assign(on, { eye: [p.eye[0] + PAGE.w / 2, PAGE.h / 2 - p.eye[1], p.eye[2]] as const })",
    "  return Object.assign(on, { eye: [p.eye[0] + PAGE.w / 2, PAGE.h / 2 - p.eye[1], p.eye[2]] as const, focus: p.focus ?? long })")
open(p,'w').write(s)
