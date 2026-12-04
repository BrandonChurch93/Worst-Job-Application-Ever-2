import sys
p=sys.argv[1]+'/src/arena/lava/index.ts'; s=open(p).read()
# 1. import
a="import { KEEP, WORDS, nearStand, wordsBox } from '../clear'"
assert s.count(a)==1; s=s.replace(a,"import { KEEP, WORDS, floorKept, nearStand, wordsBox } from '../clear'")
# 2. poolOf before the list
a="let GEYSER_LIST: Geyser[] | null = null\n"
assert s.count(a)==1
s=s.replace(a,'''// The pool at a geyser's foot: the radius of its hole in the floor and how far beyond that its stain fades out, page px.
export function poolOf(g: Pick<Geyser, 'why' | 'width' | 'height'>): { r: number; reach: number } {
  const first = g.why === 'slam' || g.why === 'split'
  return { r: g.width * (first ? LAVA.geyser.pool[0]! : LAVA.geyser.hole), reach: first ? Math.min(LAVA.geyser.pool[2]!, g.height * LAVA.geyser.pool[1]!) : g.height * 0.36 }
}

'''+a)
# 3. the rule in add
a="          if (!jetIsClear(g)) continue\n"
assert s.count(a)==1
s=s.replace(a,'''          // The floor under the Submit button and its words is kept: no pool of a geyser lies there, wherever the arrow's path sends the jet.
          const pool = poolOf(g)
          if (floorKept(g.x, g.y, pool.r, pool.reach)) continue
'''+a)
# 4. makeLava uses poolOf
a="    const geo = round([{ x: g.x, y: g.y, r: g.width * (g.why === 'slam' || g.why === 'split' ? LAVA.geyser.pool[0]! : LAVA.geyser.hole), reach: g.why === 'slam' || g.why === 'split' ? Math.min(LAVA.geyser.pool[2]!, g.height * LAVA.geyser.pool[1]!) : g.height * 0.36 }])\n"
assert s.count(a)==1
s=s.replace(a,"    const geo = round([{ x: g.x, y: g.y, ...poolOf(g) }])\n")
open(p,'w').write(s); print('ok',p)
