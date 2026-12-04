import sys
p=sys.argv[1]+'/src/boss/look1/fx.ts'
s=open(p).read()
W="((globalThis as { __cone?: string }).__cone ?? '')"
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep("        glow.add(sx, sy, 16, PAGE_BTN.w * 1.5, PAGE_BTN.h * 2.6, 0, ORANGE, 0.35 * q * q)","        if ("+W+" !== 'ng') glow.add(sx, sy, 16, PAGE_BTN.w * 1.5, PAGE_BTN.h * 2.6, 0, ORANGE, 0.35 * q * q)")
rep("        if (launch < 0.12) flash(sx, sy, 30,","        if (launch < 0.12 && "+W+" !== 'nf') flash(sx, sy, 30,")
rep("        lamp(sx, sy, 60, ORANGE, 1.2 * kick(launch, 0.2), 320)","        if ("+W+" !== 'nf') lamp(sx, sy, 60, ORANGE, 1.2 * kick(launch, 0.2), 320)")
open(p,'w').write(s)
