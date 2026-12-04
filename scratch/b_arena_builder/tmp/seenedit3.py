# usage: seenedit3.py DIR : on top of seenedit2.py: a seen fountain that cannot stay stands at its place as he saw it and dies, if that clears him.
import sys
T=sys.argv[1]
p=f'{T}/src/arena/lava/index.ts'; s=open(p).read()
a="""      if (jetIsClear(g)) {
        done.add(of)
        out.push(g)
        return true
      }
    }
"""
assert s.count(a)==1
s=s.replace(a,"""      // The least change that clears him comes first: a fountain that cannot stay stands at its place, as he saw it, and dies.
      for (const as of seen.stays ? [g, { ...g, stays: false }] : [g]) {
        if (!jetIsClear(as)) continue
        done.add(of)
        out.push(as)
        return true
      }
    }
""")
open(p,'w').write(s); print('dying seen laid in',T)
