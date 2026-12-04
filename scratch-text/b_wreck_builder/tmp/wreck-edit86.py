import sys
root=sys.argv[1]
def edit(path, reps):
    p=root+'/'+path; s=open(p).read()
    for a,b in reps:
        if s.count(a)==0 and s.count(b)==1: continue
        assert s.count(a)==1, (path, s.count(a), a[:100]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/arena/wounds/plan.ts', [
("""// The middle of the slam: between the two feet, in the arena's frame; and the frame they land.
export const SLAM_AT = (() => {
  const feet = HOLES.filter((o) => o.kind === 'slam')
  if (!feet.length) return { x: lx(HOME.x), y: ly(HOME.y), frame: CUE.SLAM }
  return { x: feet.reduce((a, o) => a + o.x, 0) / feet.length, y: feet.reduce((a, o) => a + o.y, 0) / feet.length, frame: Math.min(...feet.map((o) => o.born)) }
})()""",
"""// The middle of the slam, in the arena's frame, and the frame the feet land. It was the point between the two feet, page (833, 407), until 7:50 AM MT, December 2.
// (The Builder, 7:50 AM MT, December 2: "one centre of the slam for you, the boss helper and the acting helper: print a of the foreleg that strikes, page (773, 460) ... He
// lies 549 px off, the front is at him on 8238.8".) It is the print of the first foot of the slam.
export const SLAM_AT = (() => {
  const feet = HOLES.filter((o) => o.kind === 'slam')
  if (!feet.length) return { x: lx(HOME.x), y: ly(HOME.y), frame: CUE.SLAM }
  return { x: feet[0]!.x, y: feet[0]!.y, frame: Math.min(...feet.map((o) => o.born)) }
})()"""),
])
