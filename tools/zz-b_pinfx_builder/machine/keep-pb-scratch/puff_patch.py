import sys
p=sys.argv[1]; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
rep("""    float far = (26.0 + 52.0 * aSeed.z) * sqrt(max(0.0, t) * 10.0 + 0.15);
    p = vec3(cos(turn) * far, sin(turn) * far, 8.0 + 70.0 * aSeed.y * t);
    size = (16.0 + 16.0 * aSeed.y) * (1.0 + 6.0 * t);""","""    // STRUCK UP BY THE BLOW (T113 r): largest and brightest on the blow's own frame, lying on the floor under his foot, thrown out low to
    // both sides; on each frame after it has run a little farther out and is thinner. It does not rise to his middle.
    float far = (34.0 + 62.0 * aSeed.z) * (0.72 + 0.28 * sqrt(min(1.0, max(0.0, t) * 15.0)));
    size = (17.0 + 30.0 * aSeed.y * aSeed.y) * (1.0 + 1.5 * t);
    p = vec3(cos(turn) * far, sin(turn) * far * 0.4 - 10.0, ${PUFF.low.toFixed(2)} * size + 10.0 * aSeed.y * t);""")
rep("  else c.xy += position.xy * size;","  else c.xy += position.xy * size * vec2(1.0, low);")
rep("  vHigh = uPuff > 0.5 ? p.z + dot(zv, vec3(position.xy * size, 0.0)) / dot(zv, zv) : 999.0;","  vHigh = uPuff > 0.5 ? p.z + dot(zv, vec3(position.xy * size * vec2(1.0, low), 0.0)) / dot(zv, zv) : 999.0;")
rep("  vec4 c = modelViewMatrix * vec4(p, 1.0);\n  vec3 zv = (modelViewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz;","  // A puff on the floor (uPuff 1, not the smoke) is a low piece: wider than it is high.\n  float low = uPuff > 0.5 && uPuff < 1.5 ? ${PUFF.low.toFixed(2)} : 1.0;\n  vec4 c = modelViewMatrix * vec4(p, 1.0);\n  vec3 zv = (modelViewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz;")
rep("* (1.0 - vK) * uLevel * smoothstep(0.0, 14.0, vHigh);","* (1.0 - vK) * mix(1.0, 1.0 - vK, step(0.5, uPuff) * (1.0 - step(1.5, uPuff))) * uLevel * smoothstep(0.0, uPuff > 0.5 && uPuff < 1.5 ? 10.0 : 14.0, vHigh);")
rep("const DUST = { life: 20, puffLife: 6, puffs: 14 }","const DUST = { life: 20, puffLife: 6, puffs: 14 }\n// A floor puff's piece: how high it is for its width.\nconst PUFF = { low: 0.5 }")
rep("  float d = length(vUv);\n  // A puff on the floor is there on its own frame","  float d = length(vUv);\n  // A puff on the floor is DUST, not a pool of light: each piece has its own ragged, lobed edge and its own strength.\n  float lone = uPuff > 0.5 && uPuff < 1.5 ? 1.0 : 0.0;\n  float th = atan(vUv.y, vUv.x);\n  d *= 1.0 + lone * (0.28 * sin(3.0 * th + vSeed) + 0.16 * sin(7.0 * th + vSeed * 2.3));\n  // A puff on the floor is there on its own frame")
rep("  // Smoke (uPuff 2) is grey and covers","  a *= mix(1.0, 0.55 + 0.9 * fract(vSeed * 0.37), lone);\n  // Smoke (uPuff 2) is grey and covers")
open(p,'w').write(s)
