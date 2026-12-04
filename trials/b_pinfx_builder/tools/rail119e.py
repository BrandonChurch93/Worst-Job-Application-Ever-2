R='/home/user/workspace/pin741/'
def sub(path, old, new, count=1):
    s=open(R+path).read()
    assert s.count(old)==count, (path, old[:70], s.count(old))
    s=s.replace(old,new)
    open(R+path,'w').write(s)
f='src/table/real/lights/pinfx.ts'
sub(f, "wire * heartW * (0.55 + 0.5 * coreX)), 0.0, 1.0)", "wire * heartW * (0.85 + 0.5 * coreX)), 0.0, 1.0)")
sub(f, "    float dens = body * (1.1 - 0.4 * age) - n *", "    float dens = body * (1.1 - 0.4 * age) * (1.0 + 0.7 * rd) - n *")
sub(f, "    a = smoothstep(0.0, mix(mix(0.5, 0.36, smoothstep(0.2, 0.8, vFore)) + 0.45 * far, 0.2, cm * uEdge), dens);",
       "    a = smoothstep(0.0, mix(mix(0.5, 0.36, smoothstep(0.2, 0.8, vFore)) + 0.45 * far, 0.2, max(cm * uEdge, rd * 0.8)), dens);")
# smoke debug: none
print('ok')
