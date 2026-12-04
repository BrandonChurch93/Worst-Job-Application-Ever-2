R='/home/user/workspace/pin741/'
def sub(path, old, new, count=1):
    s=open(R+path).read()
    assert s.count(old)==count, (path, old[:70], s.count(old))
    s=s.replace(old,new)
    open(R+path,'w').write(s)
c='src/table/pinfx.ts'
sub(c, "pieces: 34, clear: 0.1, long: 3.7, flow: 30, tall: 1.5, wide: [0.42, 0.13], spread: 0.42,", "pieces: 24, clear: 0.1, long: 3.7, flow: 30, tall: 1.05, wide: [0.5, 0.2], spread: 0.5, fan: 0.55,")
sub(c, "hug: 18, hugAt: 0.36, hugArc: 1.9, hugLife: 0.3, hugLong: [0.5, 1.2], hugWide: [0.13, 0.2],", "hug: 22, hugAt: 0.36, hugArc: 2.0, hugLife: 0.3, hugLong: [0.55, 1.25], hugWide: [0.18, 0.3],")
sub(c, "embers: 30, emberLife: 0.5, emberBack: 0.5, emberOut: [0.5, 2.4], smoke: 14, smokeFrom: 0.05, smokeLife: 0.5, smokeSide: 0.6, smokeDark: 0.7, rim: 0.8, wash: 0.2,", "embers: 64, emberLife: 0.5, emberBack: 0.5, emberOut: [0.8, 4], smoke: 16, smokeFrom: 0.05, smokeLife: 0.5, smokeSide: 0.55, smokeDark: 0.8, rim: 1.5, wash: 0.3,")
f='src/table/real/lights/pinfx.ts'
sub(f, "put(1, P[0] - (dy / fl) * side, P[1] + (dx / fl) * side, P[2] + (chance(key, 204) - 0.4) * 0.3 * BALL, (dx / dl) * long, (dy / dl) * long, (dz / dl) * long + RIDE.rise * long,",
       "const fan = (chance(key, 207) - 0.5) * 2 * RIDE.fan\n        const fx = (dx * Math.cos(fan) - dy * Math.sin(fan)) / dl\n        const fy = (dx * Math.sin(fan) + dy * Math.cos(fan)) / dl\n        put(1, P[0] - (dy / fl) * side, P[1] + (dx / fl) * side, P[2] + (chance(key, 204) - 0.4) * 0.3 * BALL, fx * long, fy * long, (dz / dl) * long + RIDE.rise * long,")
sub(f, "        let ax = rx * 0.5 + hbx\n        let ay = ry * 0.5 + hby", "        let ax = rx * 0.9 + hbx\n        let ay = ry * 0.9 + hby")
# smoke over the flames
sub(f, "put(0, P[0] - sy * side, P[1] + sx * side, P[2] + (0.2 + 0.8 * a01) * BALL,", "put(2, P[0] - sy * side, P[1] + sx * side, P[2] + (0.2 + 0.8 * a01) * BALL,")
sub(f, "float band = smoothstep(0.62 + 0.3 * n, 0.97, r) * inside;", "float band = smoothstep(0.5 + 0.3 * n, 0.95, r) * inside;")
print('ok')
