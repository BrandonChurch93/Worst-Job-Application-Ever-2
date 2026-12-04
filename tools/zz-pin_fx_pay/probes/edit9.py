p='src/scenes/pinball/kit/fx-pay.ts'
s=open(p).read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c, (s.count(a), a[:80])
    s=s.replace(a,b)
rep("the blow to the cut). The flash is open where he is:","the blow to the cut); `fade`: the frames after `life` over which that white dies away, so that the picture after the cut opens out of it too (0\n *  without it). The flash is open where he is:")
rep("life?: number; fill?: number }): void {\n  const life = Math.max(1, a.life ?? FLASH.life)\n  if (a.age < 0 || a.age >= life) return",
    "life?: number; fill?: number; fade?: number }): void {\n  const life = Math.max(1, a.life ?? FLASH.life)\n  const filled = a.fill !== undefined && a.fill > 0\n  const fade = filled ? Math.max(0, a.fade ?? 0) : 0\n  if (a.age < 0 || a.age >= life + fade) return")
rep("a.size ?? 1, a.fill && a.fill > 0 ? Math.min(1, a.age / a.fill) : -1]))",
    "a.size ?? 1, filled ? Math.min(1, a.age / a.fill!) : -1, a.age < life ? 1 : 1 - (a.age - life + 1) / (fade + 1)]))")
rep("uSize: { value: 1 }, uFill: { value: -1 } },","uSize: { value: 1 }, uFill: { value: -1 }, uWhite: { value: 1 } },")
rep("uniform float uFill;\nvarying vec2 vUv;\nvarying vec2 vHero;\nvarying vec2 vFrame;\n${NOISE}","uniform float uFill;\nuniform float uWhite;\nvarying vec2 vUv;\nvarying vec2 vHero;\nvarying vec2 vFrame;\n${NOISE}")
rep("  float u = uFill >= 0.0 ? 0.0 : uAge / ${FLASH.life.toFixed(1)};","  float u = uFill >= 0.0 ? 1.0 - uWhite : uAge / ${FLASH.life.toFixed(1)};")
rep("gl_FragColor = vec4(hue * l + vec3(${FILL.white.toFixed(1)}) * white * hole, 0.0);","gl_FragColor = vec4(hue * l + vec3(${FILL.white.toFixed(1)}) * white * hole * (uFill >= 1.0 ? uWhite * uWhite : 1.0), 0.0);")
rep("const FILL = { reach: 4.6, soft: 0.45, white: 4 }","const FILL = { reach: 3, soft: 0.3, white: 2 }")
rep("how far the round of white has run when it is whole, in half heights of the picture (the\n// frame's far corner is about 4.1 from any place in it); where its soft edge begins, against that; and how much white it adds (enough to be white).",
    "how far the round of white has run when it is whole, in half heights of the picture (half\n// way there it is a round of white about as high as the picture, soft to the corners; whole, it is the whole frame); where its soft edge begins,\n// against that; and how much white it adds (enough to be white).")
rep("      u.uFill!.value = v[7] ?? -1\n","      u.uFill!.value = v[7] ?? -1\n      u.uWhite!.value = v[8] ?? 1\n")
open(p,'w').write(s)
