R='/home/user/workspace/pin741/'
def sub(path, old, new, count=1):
    s=open(R+path).read()
    assert s.count(old)==count, (path, old[:70], s.count(old))
    s=s.replace(old,new)
    open(R+path,'w').write(s)
c='src/table/pinfx.ts'
sub(c, "embers: 64, emberLife: 0.5, emberBack: 0.5, emberOut: [0.8, 4], smoke: 16, smokeFrom: 0.05, smokeLife: 0.5, smokeSide: 0.55, smokeDark: 0.8, smokeWide: [0.2, 0.42],",
       "embers: 64, emberLife: 0.5, emberBack: 0.35, emberOut: [0.8, 4], emberBig: 1.7, smoke: 18, smokeFrom: 0.04, smokeLife: 0.5, smokeGoes: 0.6, smokeSide: 0.6, smokeDark: 1, smokeWide: [0.22, 0.5],")
f='src/table/real/lights/pinfx.ts'
# embers go with the ball for the most part: along(path, age*back)
sub(f, "        along(path, age, P)\n        along(path, age + 2 / TRACK.hz, B)\n        const turn = chance(key, 223) * Math.PI * 2",
       "        // An ember keeps most of the ball's speed and falls back slowly, so the film's blur leaves it a spark.\n        const lag = age * RIDE.emberBack * (0.4 + 0.6 * chance(key, 225)) + 0.012\n        along(path, lag, P)\n        along(path, lag + 2 / TRACK.hz, B)\n        const turn = chance(key, 223) * Math.PI * 2")
sub(f, "        const share = RIDE.emberBack * (0.3 + 0.7 * chance(key, 225)) * TRACK.hz / 2\n        const vx = (B[0] - P[0]) * share + Math.cos(turn) * out\n        const vy = (B[1] - P[1]) * share + Math.sin(turn) * out\n        const vz = (B[2] - P[2]) * share + (chance(key, 226) - 0.3) * 1.5 * BALL",
       "        const vx = Math.cos(turn) * out\n        const vy = Math.sin(turn) * out\n        const vz = (chance(key, 226) - 0.3) * 2 * BALL")
sub(f, "put(2, P[0] + hbx * 0.4 * BALL + vx * age, P[1] + hby * 0.4 * BALL + vy * age, P[2] + vz * age, vx * FIRE.emberLong, vy * FIRE.emberLong, vz * FIRE.emberLong,",
       "put(2, P[0] + vx * age, P[1] + vy * age, P[2] + vz * age, vx * FIRE.emberLong + (B[0] - P[0]) * 0.3, vy * FIRE.emberLong + (B[1] - P[1]) * 0.3, vz * FIRE.emberLong + (B[2] - P[2]) * 0.3,")
sub(f, "        const from = Math.min((TRACK.points - 3) / TRACK.hz, RIDE.smokeFrom + age)", "        const from = Math.min((TRACK.points - 3) / TRACK.hz, RIDE.smokeFrom + age * (1 - RIDE.smokeGoes))")
sub(f, "float wideE = mix(aP.x, min(aP.x, uEmber * max(-c.z, 1.0) / projectionMatrix[1][1]), ember);",
       "float wideE = mix(aP.x, min(aP.x, uEmber * mix(1.0, ${RIDE.emberBig.toFixed(2)}, uRide * (1.0 - uStand)) * max(-c.z, 1.0) / projectionMatrix[1][1]), ember);")
print('ok')
