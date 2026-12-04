p='/tmp/s-slow/src/pages/step3/moves.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
rep("export const moveAt = (film: readonly (readonly [number, string, number])[], i: number, time: number): { move: Move; k: number } | null => {",
"// `sooner`: the seconds sooner the shot is counted as begun than the shot list says, where the film as built began it that much sooner: the move is then where it is as built at each instant, and the shot only shows less of its start.\nexport const moveAt = (film: readonly (readonly [number, string, number])[], i: number, time: number, sooner = 0): { move: Move; k: number } | null => {")
rep("const u = Math.max(0, Math.min(1, (time - film[i]![0]) / Math.max(1e-6, film[Math.min(i + 1, film.length - 1)]![0] - film[i]![0])))",
"const begun = film[i]![0] - sooner\n  const u = Math.max(0, Math.min(1, (time - begun) / Math.max(1e-6, film[Math.min(i + 1, film.length - 1)]![0] - begun)))")
open(p,'w').write(s)
p='/tmp/s-slow/src/pages/step3/index.ts'; s=open(p).read()
rep("    const mv = moveAt(FILM, i, time)\n","    const mv = moveAt(FILM, i, time, s.mode === 'film' && restView(FILM[i]![1]) ? slowBy : 0)\n")
open(p,'w').write(s)
p='/tmp/s-slow/tests/b-pinball-tempo.test.ts'; s=open(p).read()
rep("import { builtAt, early, heldAt, rateAt, sceneSlow, slowBy, slowShots, TEMPO } from '../src/pages/step3/tempo'\n","import { moveAt } from '../src/pages/step3/moves'\nimport { builtAt, early, heldAt, rateAt, sceneSlow, slowBy, slowShots, TEMPO } from '../src/pages/step3/tempo'\n")
rep("    expect(slowShots()).toEqual(TEMPO.plain.map((k) => [k[0], k[1], 0]))\n  })\n","""    expect(slowShots()).toEqual(TEMPO.plain.map((k) => [k[0], k[1], 0]))
  })

  it('a move counted as begun sooner is where the longer shot is at the same instant, and as it was when counted from its own start', () => {
    const late = TEMPO.slows.reduce((sum, k) => sum + (k[1]! - k[0]!) * (1 / k[2]! - 1), 0)
    const short: [number, string, number][] = [[40, 'spent-near', 0], [47, 'follow', 0]]
    const long: [number, string, number][] = [[40 - late, 'spent-near', 0], [47, 'follow', 0]]
    for (let t = 40; t <= 47; t += 0.25) {
      expect(moveAt(short, 0, t, late)!.k).toBeCloseTo(moveAt(long, 0, t)!.k, 12)
      expect(moveAt(short, 0, t, 0)!.k).toBe(moveAt(short, 0, t)!.k)
    }
    expect(moveAt(short, 0, 40, late)!.k).toBeGreaterThan(0)
  })
""")
open(p,'w').write(s)
