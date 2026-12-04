# lays a scratch copy of sequence 3's effects with named layers off (for a two-frame test on the scratch tree only; the file is put back after)
import sys
src, dst, off = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(src).read()
reps = [
 ("if (f.fire.on) fx.burn(out, {", "if (f.fire.on && !ZZ.includes('burn')) fx.burn(out, {"),
 ("if (f.scorch.on) fx.scorch(", "if (f.scorch.on && !ZZ.includes('scorch')) fx.scorch("),
 ("if (since(n, 'wall') >= 0 && since(n, 'wall') < SPARK) fx.sparks(", "if (since(n, 'wall') >= 0 && since(n, 'wall') < SPARK && !ZZ.includes('sparks')) fx.sparks("),
 ("  fx.blow(out, { id: 1, at: { x: wall.x", "  if (!ZZ.includes('blow')) fx.blow(out, { id: 1, at: { x: wall.x"),
 ("if (f.ring.state !== 'off' && f.ring.level > 0) fx.flipperRing(", "if (f.ring.state !== 'off' && f.ring.level > 0 && !ZZ.includes('ring')) fx.flipperRing("),
]
for a, b in reps:
    assert s.count(a) == 1, a
    s = s.replace(a, b)
a = "export const draw: Draw = (c, out) => {"
assert s.count(a) == 1
s = s.replace(a, "const ZZ: string = '%s'\n" % off + a)
open(dst, 'w').write(s)
