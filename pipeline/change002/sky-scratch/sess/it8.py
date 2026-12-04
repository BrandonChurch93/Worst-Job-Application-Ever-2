import sys, os
p=sys.argv[1]+'/src/arena/roomlight.ts'
n=int(os.environ.get('IT8','56'))
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
new="    [CUE.ARRIVAL, 0],\n    [CUE.ARRIVAL + 56, 0.81],\n" if n==56 else f"    [CUE.ARRIVAL, 0],\n    [CUE.ARRIVAL + {n}, 0.81],\n    [CUE.ARRIVAL + 56, 0.81],\n"
rep("    [CUE.DARK, 0],\n    [CUE.ARRIVAL - 24, 0.81],\n    [CUE.ARRIVAL, 0.81],\n    [CUE.ARRIVAL + 56, 0.81],\n",new)
rep("ease((frame - CUE.DARK - ROOM.tallIn[0]) / ROOM.tallIn[1])","ease((frame - CUE.ARRIVAL - ROOM.tallIn[0]) / ROOM.tallIn[1])")
open(p,'w').write(s)
