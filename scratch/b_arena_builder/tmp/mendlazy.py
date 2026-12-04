# usage: mendlazy.py finish.ts : the smoke after the blast is built at the first frame of the film, never in a plain arena.
import sys
p=sys.argv[1]; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
rep("""  const after = makeAfterBlast()
  root.add(after.object)
""","""  // Built at the first frame of the film and not before: a plain arena, with nothing said, holds no body of it (the wiring helper,
  // 4:09 AM MT Dec 2: 90 more bodies stood in a plain makeArena()).
  let after: ReturnType<typeof makeAfterBlast> | null = null
""")
rep("    after.pose(burnt && job ? job.s : null, seed, view.last ?? null, upright)\n","""    if (!after && filmFrameNow() !== null) {
      after = makeAfterBlast()
      root.add(after.object)
    }
    after?.pose(burnt && job ? job.s : null, seed, view.last ?? null, upright)
""")
rep("      after.dispose()\n","      after?.dispose()\n")
open(p,'w').write(s); print('lazy smoke laid in',p)
