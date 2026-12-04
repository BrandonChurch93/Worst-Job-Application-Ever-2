# usage: seenedit2.py DIR : on top of seenedit.py: each jet's throws are read off its own seat, not off its place in the list.
import sys
T=sys.argv[1]
p=f'{T}/src/arena/lava/index.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
rep("event: number; stays: boolean; of?: string }","event: number; stays: boolean; of?: string; seat?: number }")
rep("// `of`: the blow it answers, by name","// `seat`: the number its throws, its marks and its smoke are read off: a pool he has seen keeps the seat it had on the join, so that what it has thrown\n// on the floor by the end lies where he saw it, however many jets the fight has before it.\n// `of`: the blow it answers, by name")
rep("""  const done = new Set<string>()
""","""  const done = new Set<string>()
  const seats = Object.keys(GEYSERS_SEEN)
  let unseen = 0
  const seatOf = (of: string): number => (seats.includes(of) ? seats.indexOf(of) : seats.length + unseen++)
""")
rep("frame: event + seen.after, jet: seen.jet, height: seen.height, width: seen.width, of }","frame: event + seen.after, jet: seen.jet, height: seen.height, width: seen.width, of, seat: seats.indexOf(of) }")
rep("""          done.add(of)
          out.push(g)
          return true
        }
      }
    }
    return false
  }""","""          done.add(of)
          out.push({ ...g, seat: seatOf(of) })
          return true
        }
      }
    }
    return false
  }""")
rep("m.uniforms.uSeed!.value = hash(seed, i, 3) * 40","m.uniforms.uSeed!.value = hash(seed, g.seat ?? i, 3) * 40")
rep("        const id = i * 131 + k\n","        const id = (g.seat ?? i) * 131 + k\n")
rep("        const id = i * 977 + k\n","        const id = (g.seat ?? i) * 977 + k\n")
open(p,'w').write(s)
print('seats laid in',T)
