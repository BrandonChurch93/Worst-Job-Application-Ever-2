import sys
p=sys.argv[1]+'/src/boss/look1/dread.ts'
s=open(p).read()
a="kit.button.envMapIntensity = film && p.shown ? buttonEnv * TALL.gloss * (1 - TALL.matt * day) : buttonEnv"
assert s.count(a)==1
s=s.replace(a,"kit.button.envMapIntensity = film && p.shown ? buttonEnv * TALL.gloss * (1 - TALL.matt * day) * (f <= CUE.ARRIVAL + 56 ? Math.min(1, 0.25 / roomDimNow()) : 1) : buttonEnv")
open(p,'w').write(s)
