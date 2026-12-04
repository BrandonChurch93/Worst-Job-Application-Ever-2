import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
core,rim,pull=sys.argv[2],sys.argv[3],sys.argv[4]
s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:80]
    s=s.replace(a,b,1)
rep("held so that the lit cloud stays darker than the flame column and the white body]; what is seen through it is the dark clear sky of the blown ring.",
    "held so that the lit cloud stays darker than the flame column and the white body]; what is seen through it is the dark clear sky of the blown ring. core: depth under the low lens, as [how many times the radius the opening is, the share of that radius inside which no cloud is left across it, so its middle is a dark ragged core and the veil is only on its outer zone, the share of the blown ring's sky that is seen through it]; rim: the far wall of the opening, the side that stands toward the flame in the picture, is lit and torn, as [from which cosine of the angle off that side the light comes on, at which it is whole, the share of the patches' gold left on the other sides, how strong the lit wall, how fast it falls off outward, in lips, the size of the tears in it, px of the deck]; pull: the cloud round the opening is drawn out into streaks toward it, as [how hard, how far out as a share of `reach` the pull is still whole].")
rep("glow: [1000, 0.36, 0.6, 0.45, 0.45],", "glow: [1000, 0.36, 0.6, 0.45, 0.45], core: [%s], rim: [%s], pull: [%s]," % (core,rim,pull))
rep("          vec2 uv = (at + rq - uEye) / uDeckHigh * uSize + uTime * uDrift;\n",
    "          float pull = uSeenAt > 0.0 ? pow(clamp(br / uTurn.y, 0.03, 1.0), -${BEYOND.pool.pull[0].toFixed(2)} * uTurn.w * (1.0 - smoothstep(${BEYOND.pool.pull[1].toFixed(2)}, 1.0, br / uTurn.y))) : 1.0;\n          vec2 uv = (at + rq * pull - uEye) / uDeckHigh * uSize + uTime * uDrift;\n")
rep("          float shaped = br + (n - 0.5) * uTurn.z * uLip.y + (uSeenAt > 0.0 ? (",
    "          float wide = uTurn.z * (uSeenAt > 0.0 ? ${BEYOND.pool.core[0].toFixed(2)} : 1.0);\n          float shaped = br + (n - 0.5) * wide * uLip.y + (uSeenAt > 0.0 ? (")
rep("${BEYOND.pool.rag[3].toFixed(2)}) * uTurn.z : 0.0);", "${BEYOND.pool.rag[3].toFixed(2)}) * wide : 0.0);")
rep("texture2D(uTex, uv * 2.3 + 0.19).g * 0.6 + n * 0.4) : 1.0;", "texture2D(uTex, uv * 2.3 + 0.19).g * 0.6 + n * 0.4) * smoothstep(${BEYOND.pool.core[1].toFixed(2)}, 1.0, shaped / wide) : 1.0;")
rep("float open2 = uTurn.w * (1.0 - smoothstep(uTurn.z * (uSeenAt > 0.0 ? ${BEYOND.pool.soft.toFixed(2)} : uLip.x), uTurn.z, shaped)) * veil;",
    "float open2 = uTurn.w * (1.0 - smoothstep(wide * (uSeenAt > 0.0 ? ${BEYOND.pool.soft.toFixed(2)} : uLip.x), wide, shaped)) * veil;")
rep("float lip = (mix(br, shaped, step(1.5, uLip.w)) - uTurn.z) / (uTurn.z * uLip.z);", "float lip = (mix(br, shaped, step(1.5, uLip.w)) - wide) / (wide * uLip.z);")
rep("col = mix(col, (uSeenAt > 0.0 ? uBlowSky * 1.2 : uGap * 2.0) + uGold * uOpenSky, open2);",
    "col = mix(col, (uSeenAt > 0.0 ? uBlowSky * ${BEYOND.pool.core[2].toFixed(2)} : uGap * 2.0) + uGold * uOpenSky, open2);\n          float side = uSeenAt > 0.0 ? smoothstep(${BEYOND.pool.rim[0].toFixed(2)}, ${BEYOND.pool.rim[1].toFixed(2)}, dot(rel, at - uEye) / max(br * uSeenAt, 1.0)) : 0.0;\n          float wall = side * ${BEYOND.pool.rim[3].toFixed(2)} * smoothstep(-0.5, 0.0, lip) * exp(-max(lip, 0.0) * ${BEYOND.pool.rim[4].toFixed(2)}) * smoothstep(0.35, 0.6, texture2D(uTex, rq / ${BEYOND.pool.rim[5].toFixed(1)} + 0.23).g) * smoothstep(0.3, 0.62, n);")
rep("+ 0.57).r) * ${BEYOND.pool.glow[4].toFixed(2)} : exp(-lip * lip)", "+ 0.57).r) * ${BEYOND.pool.glow[4].toFixed(2)} * mix(${BEYOND.pool.rim[2].toFixed(2)}, 1.0, side) + wall : exp(-lip * lip)")
open(p,'w').write(s)
