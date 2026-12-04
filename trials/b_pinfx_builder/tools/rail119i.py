R='/home/user/workspace/pin741/'
def sub(path, old, new, count=1):
    s=open(R+path).read()
    assert s.count(old)==count, (path, old[:70], s.count(old))
    s=s.replace(old,new)
    open(R+path,'w').write(s)
c='src/table/pinfx.ts'
sub(c, "smokeWide: [0.22, 0.5],", "smokeWide: [0.2, 0.4],")
f='src/table/real/lights/pinfx.ts'
sub(f, "    float fat = min(vQ.w, 1.0);", "    float fat = clamp(vQ.w, 0.0, 1.0);\n    // The smoke the fire leaves on the wire (vQ.w under 0) is a thinner thread and darker: it stands on a pale ground.\n    float lean = step(vQ.w, -0.5);")
sub(f, "* mix(mix(1.9, 1.05, fat), 0.8, soot);", "* mix(mix(1.9, 1.05, fat), 0.8, soot) * mix(1.0, 1.5, lean);")
sub(f, "(0.6 + 0.8 * vUv.x), fat * (1.0 - soot)) * a;", "(0.6 + 0.8 * vUv.x), fat * (1.0 - soot)) * mix(1.0, 0.3, lean) * a;")
sub(f, "chance(key, 236), 0, 1, 0, RIDE.smokeDark * level * ride)", "chance(key, 236), 0, 1, 0, RIDE.smokeDark * level * ride, -1)")
print('ok')
