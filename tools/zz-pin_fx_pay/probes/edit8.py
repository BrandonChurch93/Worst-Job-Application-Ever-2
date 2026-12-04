p='src/scenes/pinball/kit/fx-pay.ts'
s=open(p).read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c, (s.count(a), a[:80])
    s=s.replace(a,b)
rep("where it is to stand longer than the plain 9. The flash is open where he is: at the blow's place without `ball`, where his ball is with it. */",
    "where it is to stand longer than the plain 9; `fill`: THE WHITE THAT OPENS FROM THE BLOW (ruling T64 d): the frames after the blow at which the white\n *  lies over the whole frame (it grows out of the blow's place till then, then holds, all white, as long as `life` says: give `life` the frames from\n *  the blow to the cut). The flash is open where he is: at the blow's place without `ball`, where his ball is with it. It is light only. */")
rep("gold?: boolean; ball?: Place; size?: number; life?: number }): void {","gold?: boolean; ball?: Place; size?: number; life?: number; fill?: number }): void {")
rep("[(a.age * FLASH.life) / life, a.gold ? 1 : 0, ...heroOf(at, a.ball), a.size ?? 1]))",
    "[(a.age * FLASH.life) / life, a.gold ? 1 : 0, ...heroOf(at, a.ball), a.size ?? 1, a.fill && a.fill > 0 ? Math.min(1, a.age / a.fill) : -1]))")
rep("uniforms: { uAge: { value: 0 }, uGold: { value: 0 }, uHero: { value: new THREE.Vector3() }, uSize: { value: 1 } },\n    vertexShader: /* glsl */ `\nuniform vec3 uHero;\nuniform float uSize;\nvarying vec2 vUv;\nvarying vec2 vHero;\nvoid main() {\n  vUv = position.xy;",
    "uniforms: { uAge: { value: 0 }, uGold: { value: 0 }, uHero: { value: new THREE.Vector3() }, uSize: { value: 1 }, uFill: { value: -1 } },\n    vertexShader: /* glsl */ `\nuniform vec3 uHero;\nuniform float uSize;\nuniform float uFill;\nvarying vec2 vUv;\nvarying vec2 vHero;\nvarying vec2 vFrame;\nvoid main() {\n  vUv = position.xy;\n  vFrame = vec2(0.0);")
rep("  gl_Position = projectionMatrix * vec4(c.xyz + vec3(position.xy * uSize * ${(FLASH.size * BALL).toFixed(1)}, 0.0), 1.0);\n}`,\n    fragmentShader: /* glsl */ `\nuniform float uAge;\nuniform float uGold;\nuniform float uSize;\nvarying vec2 vUv;\nvarying vec2 vHero;",
    "  gl_Position = projectionMatrix * vec4(c.xyz + vec3(position.xy * uSize * ${(FLASH.size * BALL).toFixed(1)}, 0.0), 1.0);\n  if (uFill >= 0.0) {\n    // The white that opens from the blow: the sheet is the whole frame, before everything; the flash keeps its place and size on it.\n    vec4 pc = projectionMatrix * c;\n    vec2 mid = pc.xy / pc.w;\n    vec2 half2 = vec2(projectionMatrix[0][0], projectionMatrix[1][1]) * uSize * ${(FLASH.size * BALL).toFixed(1)} / pc.w;\n    vUv = (position.xy - mid) / half2;\n    // The way from the blow in the frame, in half heights of the picture.\n    vFrame = (position.xy - mid) * vec2(projectionMatrix[1][1] / projectionMatrix[0][0], 1.0);\n    gl_Position = vec4(position.xy, -0.999, 1.0);\n  }\n}`,\n    fragmentShader: /* glsl */ `\nuniform float uAge;\nuniform float uGold;\nuniform float uSize;\nuniform float uFill;\nvarying vec2 vUv;\nvarying vec2 vHero;\nvarying vec2 vFrame;")
rep("  float u = uAge / ${FLASH.life.toFixed(1)};\n  float die = (1.0 - u) * (1.0 - u);",
    "  float u = uFill >= 0.0 ? 0.0 : uAge / ${FLASH.life.toFixed(1)};\n  float die = (1.0 - u) * (1.0 - u);")
rep("  l = mix(l, min(l, 0.85), uGold);\n  vec3 hue = mix(vec3(1.5, 1.45, 1.32), vec3(1.0, 0.74, 0.27), uGold);\n  gl_FragColor = vec4(hue * l, 0.0);",
    "  l = mix(l, min(l, 0.85), uGold);\n  vec3 hue = mix(vec3(1.5, 1.45, 1.32), vec3(1.0, 0.74, 0.27), uGold);\n  // The white that opens from the blow: a round of white that runs out from the blow's place to the frame's last corner, then the whole frame.\n  float reach = uFill * ${FILL.reach.toFixed(1)};\n  float white = uFill >= 1.0 ? 1.0 : uFill > 0.0 ? 1.0 - smoothstep(reach * ${FILL.soft.toFixed(2)}, reach, length(vFrame)) : 0.0;\n  gl_FragColor = vec4(hue * l + vec3(${FILL.white.toFixed(1)}) * white * hole, 0.0);")
rep("const FLASH = { life: 9, size: 3.2, power: 7, reach: 7, hole: 0.62 }\n",
    "const FLASH = { life: 9, size: 3.2, power: 7, reach: 7, hole: 0.62 }\n// The white that opens from the blow (flash with `fill`): how far the round of white has run when it is whole, in half heights of the picture (the\n// frame's far corner is about 4.1 from any place in it); where its soft edge begins, against that; and how much white it adds (enough to be white).\nconst FILL = { reach: 4.6, soft: 0.45, white: 4 }\n")
rep("      u.uSize!.value = v[6] ?? 1\n      const die = Math.max(0, 1 - age / FLASH.life)",
    "      u.uSize!.value = v[6] ?? 1\n      u.uFill!.value = v[7] ?? -1\n      const die = (v[7] ?? -1) >= 0 ? 1 : Math.max(0, 1 - age / FLASH.life)")
open(p,'w').write(s)
