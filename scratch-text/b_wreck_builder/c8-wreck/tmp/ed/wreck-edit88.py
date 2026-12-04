import sys
root=sys.argv[1]
p=root+'/src/arena/wounds/plan.ts'; s=open(p).read()
if 'SLAM_MID' not in s:
    a="""  return { x: feet[0]!.x, y: feet[0]!.y, frame: Math.min(...feet.map((o) => o.born)) }
})()"""
    assert s.count(a)==1
    s=s.replace(a,a+"""
// The point between the two feet, page (833, 407): where the slam's lasting marks are laid out from (its rays and rings, the plates along them, the front plates' bearing,
// its thrown rubble), as on join cb4be3a6. (The Builder, 5:19 AM MT, December 2: "your plan and its list stay exactly as on join cb4be3a6"; 5:52 AM MT: "The ground round the
// words is laid as he saw it on cb4be3a6".) MEASURED 8:20 AM MT with those marks laid out from the new centre: the picture of the two boxes on the walk changed. Only WHEN
// each mark opens follows the wall from SLAM_AT; where it lies does not move.
export const SLAM_MID = (() => {
  const feet = HOLES.filter((o) => o.kind === 'slam')
  if (!feet.length) return { x: SLAM_AT.x, y: SLAM_AT.y }
  return { x: feet.reduce((a, o) => a + o.x, 0) / feet.length, y: feet.reduce((a, o) => a + o.y, 0) / feet.length }
})()""")
    lines=s.split('\n')
    def sub(pred, n_expected):
        c=0
        for i,l in enumerate(lines):
            if pred(l):
                lines[i]=l.replace('SLAM_AT.x','SLAM_MID.x').replace('SLAM_AT.y','SLAM_MID.y'); c+=1
        assert c==n_expected,(c,n_expected)
    sub(lambda l: 'run(out, 900 + j, 1, SLAM_AT.x + Math.cos(a) * d' in l,1)
    sub(lambda l: 'return { x: SLAM_AT.x + Math.cos(a) * r, y: SLAM_AT.y + Math.sin(a) * r } }' in l,1)
    sub(lambda l: 'const toward = Math.atan2(at.y - SLAM_AT.y, at.x - SLAM_AT.x)' in l,2)
    sub(lambda l: 'rest(SLAM_AT.x + Math.cos(a) * far + PAGE.w / 2' in l,1)
    sub(lambda l: 'x0: SLAM_AT.x + Math.cos(a) * 60, y0: SLAM_AT.y + Math.sin(a) * 60' in l,1)
    s='\n'.join(lines)
a="from: wallAt(Math.hypot(cx - (Math.cos(a) * run) / 2 - SLAM_AT.x, cy - (Math.sin(a) * run) / 2 - SLAM_AT.y)) + late, seed: 4050 + n }"
if s.count(a)==1: s=s.replace(a,"from: wallAt(Math.hypot(x - SLAM_AT.x, y - SLAM_AT.y)) + late, seed: 4050 + n }")
open(p,'w').write(s)
