import sys
p=sys.argv[1]+'/src/arena/roomlight.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep("  tallIn: [1, 54],","  tallFrom: 56,")
rep("  return frame > SCENE.last ? 0 : ROOM.tall * ease((frame - CUE.ARRIVAL - ROOM.tallIn[0]) / ROOM.tallIn[1])","  return frame > SCENE.last || frame < CUE.ARRIVAL + ROOM.tallFrom ? 0 : ROOM.tall")
open(p,'w').write(s)
