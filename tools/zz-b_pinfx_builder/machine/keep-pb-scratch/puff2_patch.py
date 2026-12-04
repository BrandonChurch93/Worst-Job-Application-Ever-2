import sys
p=sys.argv[1]; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
rep("    size = (30.0 + 14.0 * aSeed.y) * (1.0 + 1.5 * t);","    size = (17.0 + 30.0 * aSeed.y * aSeed.y) * (1.0 + 1.5 * t);")
rep("  float d = length(vUv);\n  // A puff on the floor is there on its own frame","  float d = length(vUv);\n  // A puff on the floor is DUST, not a pool of light: each piece has its own ragged, lobed rim and its own strength, and is darker at\n  // its middle than at its rim.\n  float lone = uPuff > 0.5 && uPuff < 1.5 ? 1.0 : 0.0;\n  float th = atan(vUv.y, vUv.x);\n  float core = lone * (1.0 - smoothstep(0.1, 0.75, d));\n  d *= 1.0 + lone * (0.28 * sin(3.0 * th + vSeed) + 0.16 * sin(7.0 * th + vSeed * 2.3));\n  // A puff on the floor is there on its own frame")
rep("  // Smoke (uPuff 2) is grey and covers","  a *= mix(1.0, 0.55 + 0.9 * fract(vSeed * 0.37), lone);\n  // Smoke (uPuff 2) is grey and covers")
rep("  gl_FragColor = vec4(vec3(0.5, 0.45, 0.39) * a * mix(0.55, 1.7, uPuff), mix(0.3, 0.6, uPuff) * a);","  if (lone > 0.5) { gl_FragColor = vec4(mix(vec3(0.62, 0.55, 0.46), vec3(${PUFF.core.map((c) => c.toFixed(2)).join(', ')}), core) * a, min(1.0, mix(0.6, 1.0, core) * a)); return; }\n  gl_FragColor = vec4(vec3(0.5, 0.45, 0.39) * a * mix(0.55, 1.7, uPuff), mix(0.3, 0.6, uPuff) * a);")
rep("const PUFF = { low: 0.5 }","const PUFF = { low: 0.5, core: [0.2, 0.17, 0.14] }")
rep("// A floor puff's piece: how high it is for its width.","// A floor puff's piece: how high it is for its width; the dust's colour at a piece's middle (darker than its rim).")
open(p,'w').write(s)
