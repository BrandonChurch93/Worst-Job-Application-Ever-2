import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
core,rim,pull,aside=sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5]
s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:80]
    s=s.replace(a,b,1)
rep("held so that the lit cloud stays darker than the flame column and the white body]; what is seen through it is the dark clear sky of the blown ring.",
    "held so that the lit cloud stays darker than the flame column and the white body]; what is seen through it is the dark clear sky of the blown ring. core: depth under the low lens, as [how many times the radius the opening is, the share of that radius inside which no cloud is left across it, so its middle is a dark ragged core and the veil is only on its outer zone, the share of the blown ring's sky that is seen through it]; rim: the cloud has a thickness, so the far wall of the opening is seen inside it, on the side that stands toward the flame in the picture, lit from below and torn, as [from which cosine of the angle off that side the patches' gold comes on, at which it is whole, the share of that gold left on the other sides, how thick the cloud is as a share of the deck's height, more and less by the tears, how strong the light on the wall, the size of the tears in it, px of the deck, how dark the wall's own cloud is against the cloud beside it, the share of the radius inside which the opening is fully open on that side, so the wall has an edge there and nowhere else]; pull: the cloud round the opening is drawn out into streaks toward it, as [how hard, how far out as a share of `reach` the pull is still whole, the share of the turn that is left under the low lens, so the streaks run into the opening and do not close round it]; aside: the flame column stands in front of what is right over the arrow, so under the low lens the opening stands turned off his line toward the middle of the picture, by this many radians at the most and never past the middle.")
rep("glow: [1000, 0.36, 0.6, 0.45, 0.45],", "glow: [1000, 0.36, 0.6, 0.45, 0.45], core: [%s], rim: [%s], pull: [%s], aside: %s," % (core,rim,pull,aside))
rep("          vec2 uv = (at + rq - uEye) / uDeckHigh * uSize + uTime * uDrift;\n",
    "          float pull = uSeenAt > 0.0 ? pow(clamp(br / uTurn.y, 0.03, 1.0), -${BEYOND.pool.pull[0].toFixed(2)} * uTurn.w * (1.0 - smoothstep(${BEYOND.pool.pull[1].toFixed(2)}, 1.0, br / uTurn.y))) : 1.0;\n          vec2 uv = (at + rq * pull - uEye) / uDeckHigh * uSize + uTime * uDrift;\n")
rep("          float shaped = br + (n - 0.5) * uTurn.z * uLip.y + (uSeenAt > 0.0 ? (",
    "          float wide = uTurn.z * (uSeenAt > 0.0 ? ${BEYOND.pool.core[0].toFixed(2)} : 1.0);\n          float shaped = br + (n - 0.5) * wide * uLip.y + (uSeenAt > 0.0 ? (")
rep("${BEYOND.pool.rag[3].toFixed(2)}) * uTurn.z : 0.0);", "${BEYOND.pool.rag[3].toFixed(2)}) * wide : 0.0);")
rep("texture2D(uTex, uv * 2.3 + 0.19).g * 0.6 + n * 0.4) : 1.0;", "texture2D(uTex, uv * 2.3 + 0.19).g * 0.6 + n * 0.4) * smoothstep(${BEYOND.pool.core[1].toFixed(2)}, 1.0, shaped / wide) : 1.0;")
rep("float open2 = uTurn.w * (1.0 - smoothstep(uTurn.z * (uSeenAt > 0.0 ? ${BEYOND.pool.soft.toFixed(2)} : uLip.x), uTurn.z, shaped)) * veil;",
    "float side = uSeenAt > 0.0 ? smoothstep(${BEYOND.pool.rim[0].toFixed(2)}, ${BEYOND.pool.rim[1].toFixed(2)}, dot(rel, at - uEye) / max(br * uSeenAt, 1.0)) : 0.0;\n          float hard = mix(${BEYOND.pool.soft.toFixed(2)}, ${BEYOND.pool.rim[7].toFixed(2)}, side);\n          float open2 = uTurn.w * (1.0 - smoothstep(wide * (uSeenAt > 0.0 ? hard : uLip.x), wide, shaped)) * veil;")
rep("float lip = (mix(br, shaped, step(1.5, uLip.w)) - uTurn.z) / (uTurn.z * uLip.z);", "float lip = (mix(br, shaped, step(1.5, uLip.w)) - wide) / (wide * uLip.z);")
rep("col = mix(col, (uSeenAt > 0.0 ? uBlowSky * 1.2 : uGap * 2.0) + uGold * uOpenSky, open2);",
    "float strand = texture2D(uTex, rq / ${BEYOND.pool.rim[5].toFixed(1)} + 0.23).g;\n          float topAt = length(rel + (q - uEye) * ${BEYOND.pool.rim[3].toFixed(2)} * (0.4 + 1.2 * strand)) + shaped - br;\n          float through = uSeenAt > 0.0 ? 1.0 - smoothstep(wide * hard, wide, topAt) : 1.0;\n          vec3 wallLit = col * ${BEYOND.pool.rim[6].toFixed(2)} + uGold * ${BEYOND.pool.rim[4].toFixed(2)} * pow(1.0 - clamp((wide - shaped) / max(topAt - shaped, 1.0), 0.0, 1.0), 2.0) * (0.25 + 0.75 * smoothstep(0.3, 0.65, strand));\n          col = mix(col, mix(wallLit, (uSeenAt > 0.0 ? uBlowSky * ${BEYOND.pool.core[2].toFixed(2)} : uGap * 2.0) + uGold * uOpenSky, through), open2);")
rep("+ 0.57).r) * ${BEYOND.pool.glow[4].toFixed(2)} : exp(-lip * lip)", "+ 0.57).r) * ${BEYOND.pool.glow[4].toFixed(2)} * mix(${BEYOND.pool.rim[2].toFixed(2)}, 1.0, side) : exp(-lip * lip)")
rep("uSeenAt: { value: 0 },", "uSeenAt: { value: 0 }, uAside: { value: 0 },")
rep("uniform float uSeenAt;", "uniform float uSeenAt; uniform float uAside;")
rep("vec2 at = uSeenAt > 0.0 ? uEye + normalize(uBlowAt - uEye + vec2(0.0001)) * uSeenAt :", "vec2 at = uSeenAt > 0.0 ? uEye + mat2(cos(uAside), sin(uAside), -sin(uAside), cos(uAside)) * normalize(uBlowAt - uEye + vec2(0.0001)) * uSeenAt :")
rep("  const eye = new THREE.Vector3(), size = new THREE.Vector2()", "  const eye = new THREE.Vector3(), size = new THREE.Vector2(), ahead = new THREE.Vector3()")
rep("    skyMat.uniforms.uEye!.value.set(near.x, near.y)\n", "    skyMat.uniforms.uEye!.value.set(near.x, near.y)\n    object.worldToLocal(camera.getWorldDirection(ahead).add(eye)).sub(near)\n    const overX = skyMat.uniforms.uBlowAt!.value.x - near.x, overY = skyMat.uniforms.uBlowAt!.value.y - near.y\n    skyMat.uniforms.uAside!.value = skyMat.uniforms.uSeenAt!.value > 0 ? Math.max(-BEYOND.pool.aside, Math.min(BEYOND.pool.aside, Math.atan2(overX * ahead.y - overY * ahead.x, overX * ahead.x + overY * ahead.y))) : 0\n")
open(p,'w').write(s)
rep("float ta = uTurn.x * exp(", "float ta = uTurn.x * (uSeenAt > 0.0 ? ${BEYOND.pool.pull[2].toFixed(2)} : 1.0) * exp(")
rep("glow: [1000, 0.36, 0.6, 0.45, 0.45], core", "glow: [1000, 0.36, 0.6, 0.45, 0.36], core")
open(p,'w').write(s)
