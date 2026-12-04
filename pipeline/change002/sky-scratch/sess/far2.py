p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
rep("so that it is strongest on the far end's side of the picture and gone by the middle]. lit:","so that it is strongest on the far end's side of the picture and gone by the middle, and how far into a cloud from its edge that light goes (in the cloud's own measure), so that the body of a thick cloud stays dark]. lit:")
rep("far: [2, 0.34, 2.4, 0.55, 260, 0.14, 1.5, 0.04, 0.5],","far: [2, 0.34, 2.4, 0.55, 260, 0.14, 1.5, 0.04, 0.5, 0.1],")
rep("* c * (1.0 - inside);\n          col += uBlowRim * ${BEYOND.blow.far[6].toFixed(2)} * faces","* c * (1.0 - inside) * (1.0 - smoothstep(open.y + ${BEYOND.blow.far[9].toFixed(2)}, open.y + ${BEYOND.blow.far[9].toFixed(2)} * 2.5, n));\n          col += uBlowRim * ${BEYOND.blow.far[6].toFixed(2)} * faces")
open(p,'w').write(s)
