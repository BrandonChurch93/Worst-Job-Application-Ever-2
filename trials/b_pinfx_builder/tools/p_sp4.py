# spiral asks (a) to (c) of the critic, 09:03Z: on the run the film shows slowly. usage: p_sp4.py TREE (files must be at pv3)
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
c=rep(c,"slowLong: 0.85, slowDrag: 1, slowTall: 0.8 }","slowLong: 1.6, slowDrag: 1, slowTall: 0.8, slowCrown: 2, slowRise: 0.9, slowWide: 0.75, slowHeat: 0.36, slowFew: 0.72, slowTip: [0.8, 0.5], slowEmber: [0.5, 0.5, 0.3], slowUp: [0.5, 2.5] }")
# (a) one body: no crown on the slow run
s=rep(s,"      if (crown && held > 0 && chance(i, ball * 97 + 23) < held * (1 - CALM.few)) continue\n","      if (crown && held > 0 && chance(i, ball * 97 + 23) < held * (1 - CALM.few)) continue\n      // On a run the film shows slowly the fire is one body, the tail: the tongues that stand on the ball are left out, so no second fire stands over it.\n      if (crown && ride > 0 && chance(i, ball * 97 + 29) < ride * RIDE.slowCrown * (1 - rate)) continue\n")
# (b) the tail: shorter, slimmer, standing up off the rail
s=rep(s,"        let az = hbz + RIDE.rise\n","        let az = hbz + RIDE.rise + RIDE.slowRise * (1 - rate)\n")
s=rep(s,"span(RIDE.hugWide, chance(key, 215)) * BALL * (1 - 0.4 * Math.abs(place)) * (0.7 + 0.3 * grow), a01, chance(key, 216), 16,","span(RIDE.hugWide, chance(key, 215)) * BALL * (1 - 0.4 * Math.abs(place)) * (0.7 + 0.3 * grow) * Math.pow(rate, RIDE.slowWide), a01, chance(key, 216), 16,")
s=rep(s,"    own *= 1.0 - 0.7 * gaps;\n","    own *= 1.0 - 0.7 * gaps;\n    // On the slow run no dark patch stands inside the body of the tail: its inside is orange at the least.\n    own = max(own, uSlow * (1.0 - step(0.5, vQ.z)) * ${RIDE.slowHeat.toFixed(2)} * smoothstep(0.25, 0.8, dens) * (1.0 - 0.7 * smoothstep(0.3, 0.95, y)));\n")
# (c) the embers
old="""        const lag = age * RIDE.emberBack * (0.4 + 0.6 * chance(key, 225)) + 0.012
        along(path, lag, P)
        along(path, lag + 2 / TRACK.hz, B)
        const turn = chance(key, 223) * Math.PI * 2
        const out = span(RIDE.emberOut, chance(key, 224)) * BALL
        const vx = Math.cos(turn) * out
        const vy = Math.sin(turn) * out
        const vz = (chance(key, 226) - 0.3) * 2 * BALL
"""
new="""        // On the slow run they are few, each leaves a tongue's tip and climbs away from it.
        if (chance(i, 229) < slowRun * RIDE.slowFew) continue
        const lag = age * RIDE.emberBack * (0.4 + 0.6 * chance(key, 225)) + 0.012
        along(path, lag, P)
        along(path, lag + 2 / TRACK.hz, B)
        const tip = slowRun * (RIDE.slowTip[0] + RIDE.slowTip[1] * chance(key, 230)) * BALL / (Math.hypot(hbx, hby, hbz + RIDE.rise + RIDE.slowRise * (1 - rate)) || 1)
        P[0] += hbx * tip
        P[1] += hby * tip
        P[2] += (hbz + RIDE.rise + RIDE.slowRise * (1 - rate)) * tip
        const turn = chance(key, 223) * Math.PI * 2
        const out = span(RIDE.emberOut, chance(key, 224)) * BALL * (1 - 0.6 * slowRun)
        const vx = Math.cos(turn) * out
        const vy = Math.sin(turn) * out
        const vz = ((chance(key, 226) - 0.3) * 2 * (1 - slowRun) + span(RIDE.slowUp, chance(key, 226)) * slowRun) * BALL
"""
s=rep(s,old,new)
s=rep(s,"      const hbz = (B[2] - P[2]) / hl\n","      const hbz = (B[2] - P[2]) / hl\n      const slowRun = Math.min(1, 2 * (1 - rate))\n")
# the shader's knowledge of the slow run
s=rep(s,"uniform float uRide;\n","uniform float uRide;\nuniform float uSlow;\n",2)
s=rep(s,"    m.mat.uniforms.uRide!.value = rideNow\n","    m.mat.uniforms.uRide!.value = rideNow\n    m.mat.uniforms.uSlow!.value = rideNow > 0 ? Math.min(1, 2 * (1 - (ctx.byId.get('pinfx.ride')?.v?.[3] ?? 1))) : 0\n")
s=rep(s,"uniforms: { uTime: { value: 0 }, uHero: { value: new THREE.Vector3() }, uBerth:","uniforms: { uSlow: { value: 0 }, uTime: { value: 0 }, uHero: { value: new THREE.Vector3() }, uBerth:")
old="  len = max(len, wideE * mix(1.7, ${CALM.spark.least.toFixed(1)}, uStand * ember));\n"
new="  // On the slow run the embers are no two a size, and smaller as they die.\n  float slowE = ember * uSlow * (1.0 - uStand);\n  wideE *= mix(1.0, (${RIDE.slowEmber[0]!.toFixed(2)} + ${RIDE.slowEmber[1]!.toFixed(2)} * fract(aP.z * 37.7)) * (1.0 - ${RIDE.slowEmber[2]!.toFixed(2)} * aP.y), slowE);\n  len = max(len, wideE * mix(mix(1.7, 2.6, slowE), ${CALM.spark.least.toFixed(1)}, uStand * ember));\n"
s=rep(s,old,new)
s=rep(s,"  len = mix(len, min(len, wideE * mix(5.0, ${CALM.spark.most.toFixed(1)}, uStand)), ember);","  len = mix(len, min(len, wideE * mix(mix(5.0, 4.0, slowE), ${CALM.spark.most.toFixed(1)}, uStand)), ember);")
old="    float d = 1.0 - length(vec2(vUv.x, mix(ey, ey * ey * ey, uStand)));\n    float core = smoothstep(0.0, 0.6, d);\n    vec3 hot = steel > 0.5"
new="    // On the slow run it is a drop: slim at its tail, full and brighter at its head.\n    float drop = uSlow * (1.0 - steel) * (1.0 - uStand);\n    float d = 1.0 - length(vec2(vUv.x / mix(1.0, 0.4 + 0.6 * vUv.y, drop), mix(ey, ey * ey * ey, uStand)));\n    float core = smoothstep(0.0, 0.6, d) * mix(1.0, 0.5 + 0.9 * smoothstep(0.15, 0.85, vUv.y), drop);\n    vec3 hot = steel > 0.5"
s=rep(s,old,new)
open(L,'w').write(s); open(C,'w').write(c); print('patched',T)
