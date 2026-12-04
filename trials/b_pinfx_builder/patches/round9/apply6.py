# round 9, step 3: embers. The burst is found by film frames (the heading on each film frame behind, by the rates of those frames), an ember shrinks as it dies, stays bright longer.
import sys
tree=sys.argv[1]
p=tree+'/src/table/real/lights/pinfx.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, (s.count(a), a[:70]); s=s.replace(a,b)
rep("const WAS: [number, number, number] = [0, 0, 0]\n", "const WAS: [number, number, number] = [0, 0, 0]\nconst HEAD: [number, number, number] = [0, 0, 0]\nconst HEAD2: [number, number, number] = [0, 0, 0]\n")
a=s[s.index("        const quarter = (j: number): number => {"):]; a=a[:a.index("\n")+1]
rep(a, "        // His heading on each film frame behind this one, to a quarter of the compass: the film frames lie as far apart on his way as the film ran fast on them.\n        const back: number[] = [0]\n        for (let j = 1; j <= RIDE.slowBody.shed[2]! + RIDE.slowBody.shed[1]! + 1; j++) back[j] = back[j - 1]! + (j === 1 ? rate : (rates?.[3 + j] ?? rate)) / TRACK.hz\n        const quarter = (j: number): number => { along(path, back[j]!, HEAD); along(path, back[j]! + 2 / TRACK.hz, HEAD2); return Math.floor((Math.atan2(HEAD[1] - HEAD2[1], HEAD[0] - HEAD2[0]) * 180 / Math.PI + 360) / RIDE.slowBody.shedTurn) }\n")
rep("  wideE *= mix(1.0, ${RIDE.slowBody.shedBig.toFixed(2)}, shed);", "  wideE *= mix(1.0, ${RIDE.slowBody.shedBig.toFixed(2)} * (1.0 - ${RIDE.slowBody.shedDie[0]!.toFixed(2)} * aP.y), shed);")
rep("  wideE *= mix(1.0, (${RIDE.slowEmber[0]!.toFixed(2)} + ${RIDE.slowEmber[1]!.toFixed(2)} * fract(aP.z * 37.7)) * (1.0 - ${RIDE.slowEmber[2]!.toFixed(2)} * aP.y), slowE);", "  wideE *= mix(1.0, (${RIDE.slowEmber[0]!.toFixed(2)} + ${RIDE.slowEmber[1]!.toFixed(2)} * fract(aP.z * 37.7)) * (1.0 - ${RIDE.slowEmber[2]!.toFixed(2)} * aP.y), slowE * (1.0 - shed));")
rep("(1.0 - smoothstep(0.5, 0.95, age)));\n", "(1.0 - smoothstep(${RIDE.slowBody.shedDie[1]!.toFixed(2)}, 1.0, age)));\n")
rep("    float fade = (1.0 - smoothstep(0.55, 1.0, age)) * level;\n    rgb = hot * core * fade;\n    a = smoothstep(0.35, 0.8, d) * fade;\n", "    // An ember shed from the slow run's body keeps its light until late and is gone at one blow, small.\n    float fade = (1.0 - smoothstep(mix(0.55, ${RIDE.slowBody.shedDie[2]!.toFixed(2)}, step(9.5, seed) * uRide * (1.0 - uStand)), 1.0, age)) * level;\n    rgb = hot * core * fade;\n    a = smoothstep(0.35, 0.8, d) * fade;\n")
open(p,'w').write(s)
p=tree+'/src/table/pinfx.ts'; s=open(p).read()
rep("shedHeart: [0.4, 0.75, 0.45, 0.85]", "shedHeart: [0.4, 0.75, 0.6, 0.95], shedDie: [0.55, 0.7, 0.8]")
open(p,'w').write(s)
