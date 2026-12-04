import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
rep("    const glows = age < bo.full ? 1 : age >= bo.again[0] && age < bo.lives ? bo.again[1] : 0\n",
"""    const lv = wayPart('L'), glows = (age < bo.full ? 1 : age >= bo.again[0] && age < bo.lives ? bo.again[1] : 0) * (called.n === 10 && age < bo.full && lv.length > age ? lv[age]! : 1)
    { const lw = wayPart('W'), lf = wayPart('F'); lifeW = called.n === 10 && age < bo.full && lw.length > age ? lw[age]! : 1; lifeForks = called.n === 10 && lf.length > 0 && age >= lf[0]! && age < bo.full ? 1 : 0 }
""")
rep("  const strike = (key: number, ex: number, ey: number, ez: number, turn: number, high: number): void => {\n","  let lifeW = 1, lifeForks = 0\n  const strike = (key: number, ex: number, ey: number, ez: number, turn: number, high: number): void => {\n")
rep("const wide = (i: number): number => b.wide * (taper[0]!","const wide = (i: number): number => lifeW * b.wide * (taper[0]!")
rep("    for (const fork of path.forks) for (let i = 1,","    for (const fork of path.forks.slice(0, path.forks.length - lifeForks)) for (let i = 1,")
rep("boltLine.put(n++, fork[i - 1]!, fork[i]!, fw * b.wide * (","boltLine.put(n++, fork[i - 1]!, fork[i]!, lifeW * fw * b.wide * (")
rep("      throughAt.set(called.z + (called.high - called.z) * (w[1] ?? 0), called.z + (called.high - called.z) * (w[2] ?? 0))",
"""      const second = age >= bo.again[0] && w.length >= 5
      throughAt.set(called.z + (called.high - called.z) * ((second ? w[3] : w[1]) ?? 0), called.z + (called.high - called.z) * ((second ? w[4] : w[2]) ?? 0))""")
open(p,'w').write(s)
