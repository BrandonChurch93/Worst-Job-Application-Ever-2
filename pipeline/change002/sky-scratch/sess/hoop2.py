import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; G=sys.argv[2]
s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:70]
    s=s.replace(a,b,1)
rep("glow: [1000, 0.36, 0.6, 0.45],", "glow: [1000, 0.36, 0.6, 0.45, %s]," % G)
rep("texture2D(uTex, rq / ${BEYOND.pool.glow[0].toFixed(1)} + 0.57).r)", "texture2D(uTex, rq / ${BEYOND.pool.glow[0].toFixed(1)} + 0.57).r) * ${BEYOND.pool.glow[4].toFixed(2)}")
rep("how fast the gold falls off outward, in lips]", "how fast the gold falls off outward, in lips, and its share of the lip's strength, held so that the lit cloud stays darker than the flame column and the white body]") if "how fast the gold falls off outward, in lips]" in s else None
open(p,'w').write(s)
