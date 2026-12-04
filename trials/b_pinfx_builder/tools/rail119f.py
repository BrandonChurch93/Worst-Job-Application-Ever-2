R='/home/user/workspace/pin741/'
def sub(path, old, new, count=1):
    s=open(R+path).read()
    assert s.count(old)==count, (path, old[:70], s.count(old))
    s=s.replace(old,new)
    open(R+path,'w').write(s)
f='src/table/real/lights/pinfx.ts'
sub(f, "    float own = smoothstep(0.08, 0.85, dens) *", "    float own = smoothstep(0.08, 0.85, dens / (1.0 + 0.7 * rd)) *")
sub(f, "max(cm * uEdge, rd * 0.8)), dens);", "max(cm * uEdge, rd * 0.4)), dens);")
sub(f, "    dens -= step(0.5, fract(seed * 9.1)) * (1.0 - smoothstep(0.0, 0.08, abs(y - cut))) * 0.9;", "    dens -= step(0.5, fract(seed * 9.1)) * (1.0 - smoothstep(0.0, 0.08, abs(y - cut))) * 0.9 * (1.0 - 0.5 * rd);")
print('ok')
