import sys
root=sys.argv[1]
f=root+'/src/table/pinfx.ts'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
rep("crownTone: [0.25, 0.4, 0.3, 0.3, 0.6]","crownTone: [0.12, 0.45, 0.42, 0.5, 0.5], crownFall: [0.25, 0.9], crownLick: [1.6, 0.35, 0.8, 2.2, 1.5], crownThin: [0.85, 0.5]")
rep("crownHeart: [0.35, 0.3]","crownHeart: [0.6, 0.7]")
rep("crown: [[-1.25, -0.25, 0.35, 0.13, 0.25, 0, 1],","crown: [[-1.38, -0.25, 0.35, 0.13, 0.25, 0, 1],")
rep("[1.22, 0.2, 0.3, 0.13, -0.2, 0, 1]]","[1.45, 0.2, 0.3, 0.13, -0.2, 0, 1]]")
rep("crownRim: [0.05, 0.16, 1.3, 1.75]","crownRim: [0.05, 0.16, 1.45, 1.9]")
rep("spark: { most: 3, clusters: 6, each: 5, life: 0.45, out: [2, 6], up: [3, 8], fan: 0.35, wide: 0.02, long: 0.006, apart: 0.015 }","spark: { most: 3, clusters: 10, each: 6, life: 0.5, out: [1, 3.5], up: [1.5, 5], fan: 0.35, wide: 0.02, long: 0.006, apart: 0.015, from: [0.6, 0.9] }")
open(f,'w').write(s)
f=root+'/src/table/real/lights/pinfx.ts'; s=open(f).read()
rep("    dens += 0.45 * age;\n","    dens += 0.45 * age;\n    // A tongue's tip breaks into two or three loose licks.\n    float lick = fbm(vec2(best.z * ${CALM.crownLick[3]!.toFixed(2)} + seed * 17.0 + floor(phiP * 3.0) * 5.0, al * ${CALM.crownLick[4]!.toFixed(2)} - uTime * ${(CALM.crownFlow[1]! * 0.6).toFixed(2)}));\n    dens -= ${(CALM.crownLick[0]! * 3).toFixed(2)} * smoothstep(${CALM.crownLick[1]!.toFixed(2)}, ${CALM.crownLick[2]!.toFixed(2)}, al) * smoothstep(0.42, 0.62, lick);\n")
rep("    fa *= 1.0 - 0.8 * smoothstep(0.5, 1.0, al);\n","    fa *= 1.0 - ${CALM.crownThin[0]!.toFixed(2)} * smoothstep(${CALM.crownThin[1]!.toFixed(2)}, 1.0, al);\n")
a=s[s.index("    // Its heat is graded: orange is the body"):s.index("    heat = clamp(heat, 0.0, 1.0);\n")]
b='''    // Three tones in every tongue that can be told apart: a yellow core in its lower half (palest by the glass), orange round it, deep red at the tip and the edge. The brightness falls from root to tip.
    float heart = (1.0 - smoothstep(0.05, ${CALM.crownHeart[0]!.toFixed(2)}, abs(best.z))) * (1.0 - smoothstep(0.05, ${CALM.crownHeart[1]!.toFixed(2)}, al)) * smoothstep(0.4, 1.2, dens) * (1.0 - ${CALM.crownMove[2]!.toFixed(2)} * age);
    float heat = ${CALM.crownTone[0]!.toFixed(2)} + depth * (${CALM.crownTone[1]!.toFixed(2)} - ${CALM.crownTone[2]!.toFixed(2)} * smoothstep(${CALM.crownFall[0]!.toFixed(2)}, ${CALM.crownFall[1]!.toFixed(2)}, al)) * (0.8 + 0.4 * st) + ${CALM.crownTone[3]!.toFixed(2)} * heart * (0.7 + 0.6 * st);
'''
s=s.replace(a,b)
rep("          const zz = P[2] + 0.45 * BALL + vz0 * age - 0.5 * FIRE.emberFall * BALL * age * age\n          if (zz < 2) continue\n          const vz = vz0 - FIRE.emberFall * BALL * age\n          put(2, P[0] + Math.cos(turn) * 0.3 * BALL","          const zz = P[2] + span(K.from, chance(key, 279)) * BALL + vz0 * age - 0.5 * FIRE.emberFall * BALL * age * age\n          if (zz < 2) continue\n          const vz = vz0 - FIRE.emberFall * BALL * age\n          put(2, P[0] + Math.cos(turn) * 0.3 * BALL")
open(f,'w').write(s)
