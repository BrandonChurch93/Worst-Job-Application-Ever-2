R='/home/user/workspace/pin741/'
def sub(path, old, new, count=1):
    s=open(R+path).read()
    assert s.count(old)==count, (path, old[:70], s.count(old))
    s=s.replace(old,new)
    open(R+path,'w').write(s)
c='src/table/pinfx.ts'
sub(c, "embers: 64, emberLife: 0.5, emberBack: 0.35, emberOut: [0.8, 4], emberBig: 1.7, smoke: 18,", "embers: 44, emberLife: 0.5, emberBack: 0.35, emberOut: [1.2, 5], emberBig: 0.5, smoke: 18,")
sub(c, "smokeSide: 0.6, smokeDark: 1,", "smokeSide: 0.6, smokeDark: 2.4,")
f='src/table/real/lights/pinfx.ts'
sub(f, "    a *= mix(1.0, mix(1.0, uColumn.z, smoothstep(uColumn.x, uColumn.y, vBig)), fat * (1.0 - soot));", "    a *= mix(1.0, mix(1.0, uColumn.z, smoothstep(uColumn.x, uColumn.y, vBig)), fat * (1.0 - soot));\n    a = min(a, 0.9);")
print('ok')
