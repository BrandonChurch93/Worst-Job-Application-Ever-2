# usage: seenedit.py DIR [debug] : the pools he has seen stand where he saw them (on top of the kept-floor patch).
import sys
T=sys.argv[1]; debug=len(sys.argv)>2
p=f'{T}/src/arena/lava/index.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
rep("export interface Geyser { x: number; y: number; frame: number; jet: number; height: number; width: number; why: Why; event: number; stays: boolean }",
    "// `of`: the blow it answers, by name (the thing struck and, where a blow has several, which of them): the same whatever frame the blow falls on.\nexport interface Geyser { x: number; y: number; frame: number; jet: number; height: number; width: number; why: Why; event: number; stays: boolean; of?: string }")
rep("""  const add = (why: Why, n: number, at: Pt, event: number, o: { jet: number; height: readonly number[]; width: number }, size = 1, after: number | null = null): boolean => {
""","""  const done = new Set<string>()
  const add = (of: string, why: Why, n: number, at: Pt, event: number, o: { jet: number; height: readonly number[]; width: number }, size = 1, after: number | null = null): boolean => {
    if (done.has(of)) return false
"""+("    GEYSER_TRIED.push({ of, why, n, event, jet: o.jet * (0.85 + 0.3 * hash(n, event, 2)) })\n" if debug else "")+"""    // A pool he has seen stands where he saw it and as he saw it, if the arrow's path lets it: asked first, before any other place.
    const seen = GEYSERS_SEEN[of]
    if (seen) {
      const g: Geyser = { x: seen.x, y: seen.y, why, event, stays: seen.stays, frame: event + seen.after, jet: seen.jet, height: seen.height, width: seen.width, of }
      if (jetIsClear(g)) {
        done.add(of)
        out.push(g)
        return true
      }
    }
""")
rep("""            width: o.width * (0.5 + 0.5 * size)
          }""","""            width: o.width * (0.5 + 0.5 * size), of
          }""")
rep("""          if (floorKept(g.x, g.y, pool.r, pool.reach)) continue
          if (!jetIsClear(g)) continue
""","""          if (floorKept(g.x, g.y, pool.r, pool.reach)) continue
          // The places he has seen are left to their own jets.
          if (Object.entries(GEYSERS_SEEN).some(([name, q]) => name !== of && Math.hypot(q.x - g.x, q.y - g.y) < apart)) continue
          if (!jetIsClear(g)) continue
""")
rep("""          out.push(g)
          return true
        }
      }
    }
    return false
  }""","""          done.add(of)
          out.push(g)
          return true
        }
      }
    }
    return false
  }""")
rep("add('slam', k, near.at, b.frame, GEYSERS.slam,","add(`slam ${b.arena} ${near.seam}`, 'slam', k, near.at, b.frame, GEYSERS.slam,")
rep("add('split', b.index, near.at, b.frame, GEYSERS.split)","add(`split ${b.arena}`, 'split', b.index, near.at, b.frame, GEYSERS.split)")
rep("  const strike = (why: Why, k: number, b: Pt & { frame: number }, o:","  const strike = (why: Why, k: number, b: Pt & { frame: number; arena: string }, o:")
rep("if (add(why, k, near.at, b.frame, o)) return","if (add(`${why} ${b.arena}`, why, k, near.at, b.frame, o)) return")
rep("add('beam', k * 10 + j, p, b.frame, GEYSERS.beam)","add(`beam ${b.arena} ${j}`, 'beam', k * 10 + j, p, b.frame, GEYSERS.beam)")
rep("add('fall', k, onSeam(seam, share),","add(`fall ${seam}`, 'fall', k, onSeam(seam, share),")
rep("add('blast', j, c.at, c.rut.born,","add(`blast ${j}`, 'blast', j, c.at, c.rut.born,")
rep("""let GEYSER_LIST: Geyser[] | null = null
""","""// The pools he has seen (the Builder, 3:42 AM MT, December 2: "A pool that can stay where he saw it stays there; one that cannot moves the least that clears
// him, and never into either box"): the jets of the join cb4be3a6, each by the blow it answers, with its place (page px), whether its fountain stays, how
// many frames after its blow it bursts, how long it stands (seconds), its height and its width (px). Places and sizes, no frame of the film: the blows may
// fall on other frames as the fight is redrawn and as the film's lengths go on, and these stand as he saw them all the same. Movable here, in one place.
export const GEYSERS_SEEN: Readonly<Record<string, { x: number; y: number; stays: boolean; after: number; jet: number; height: number; width: number }>> = {
SEEN_ROWS}
"""+("export const GEYSER_TRIED: { of: string; why: Why; n: number; event: number; jet: number }[] = []\n" if debug else "")+"""let GEYSER_LIST: Geyser[] | null = null
""")
rows=open('/tmp/seen-rows.txt').read() if not debug else ''
s=s.replace("SEEN_ROWS",rows.rstrip('\n')+('\n' if rows else ''))
open(p,'w').write(s)
print('seen laid in',T,'debug' if debug else '')
