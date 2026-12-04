p='src/arena/beyond.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a, s.count(a))
    s=s.replace(a,b)
a=s.index("function boltStuff(): THREE.ShaderMaterial {"); b=s.index("\n}\n",a)+3
old=s[a:b]
vs=old[old.index("    vertexShader: /* glsl */ `"):old.index("    fragmentShader:")]
vs2=vs.replace("varying float vU; varying float vT; varying float vW;\n","uniform vec2 uSharp; varying float vU; varying float vT; varying float vW; varying float vDeep;\n").replace("        vU = aSide.x; vT = aSide.w; vW = aSide.y;\n","        vU = aSide.x; vT = aSide.w; vW = aSide.y;\n        vDeep = 0.5 + 0.5 * (projectionMatrix[3][2] - projectionMatrix[2][2] * uSharp.y) / uSharp.y;\n")
assert vs2!=vs and vs2.count("vDeep")==2
new='''interface BoltStuff { colour: THREE.ShaderMaterial; mark: THREE.ShaderMaterial; deep: THREE.ShaderMaterial }
function boltStuff(): BoltStuff {
  const b = BEYOND.bolt
  const uniforms = { uView: { value: new THREE.Vector2(1, 1) }, uPx: { value: 1 }, uK: { value: 0 }, uCore: { value: 1 }, uGlow: { value: b.glow }, uColour: { value: v3(b.colour) }, uHalo: { value: v3(b.halo) }, uLean: { value: 0 }, uSpan: { value: new THREE.Vector2(0, 1) }, uHard: { value: new THREE.Vector2(0, 1) }, uWide: { value: b.wide }, uSharp: { value: new THREE.Vector2(b.sharp[0], 1) } }
  const vertexShader = /* glsl */ `
VS`
  const drawn = /* glsl */ `
      uniform float uK; uniform float uCore; uniform float uGlow; uniform vec3 uColour; uniform vec3 uHalo; uniform vec2 uHard; uniform float uWide; varying float vU; varying float vT; varying float vW;
      void main() {
        float thick = uHard.y * vW / uWide;
        float core = mix(exp(-vU * vU * uCore), 1.0 - smoothstep(thick - 0.5, thick + 0.5, abs(vU) * vW), uHard.x);
        gl_FragColor = vec4((uColour * core + uHalo * uGlow * exp(-vU * vU * 5.0) * (1.0 - vU * vU)) * uK * vT, 1.0);
      }`
  const marked = (deep: boolean): string => /* glsl */ `
      uniform vec2 uHard; uniform float uWide; uniform vec2 uSharp; varying float vU; varying float vW; varying float vDeep;
      void main() {
        if (abs(vU) * vW > uHard.y * vW / uWide + uSharp.x) discard;
        ${deep ? 'gl_FragDepth = vDeep;' : ''}
        gl_FragColor = vec4(0.0);
      }`
  const base = { transparent: true, toneMapped: false, fog: false, side: THREE.DoubleSide, uniforms, vertexShader }
  const unseen = { ...base, colorWrite: false, depthTest: true, stencilWrite: true, stencilRef: b.sharp[2], stencilWriteMask: b.sharp[2], stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp }
  return {
    colour: new THREE.ShaderMaterial({ ...base, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fragmentShader: drawn }),
    mark: new THREE.ShaderMaterial({ ...unseen, depthWrite: false, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp, fragmentShader: marked(false) }),
    deep: new THREE.ShaderMaterial({ ...unseen, depthWrite: true, depthFunc: THREE.AlwaysDepth, stencilFunc: THREE.EqualStencilFunc, stencilFuncMask: b.sharp[2], stencilZPass: THREE.ZeroStencilOp, fragmentShader: marked(true) })
  }
}
'''.replace("VS`", vs2.split("vertexShader: /* glsl */ `\n",1)[1].rstrip().rstrip(',') )
s=s[:a]+new+s[b:]
rep("sharp: [0.25, 990],","sharp: [0.25, 990, 128],")
rep("and the order those marks are drawn in, after all else; glow:","the order those marks are drawn in, after all else, and the bit of the picture's stencil they use and give back; glow:")
rep("  const boltMat = boltStuff(), coneMat = shaftStuff(tex)\n","  const boltStuffs = boltStuff(), boltMat = boltStuffs.colour, coneMat = shaftStuff(tex)\n")
rep("  bolt.frustumCulled = cone.frustumCulled = false\n","  const boltMark = new THREE.Mesh(boltLine.geo, boltStuffs.mark), boltDeep = new THREE.Mesh(boltLine.geo, boltStuffs.deep)\n  bolt.frustumCulled = cone.frustumCulled = boltMark.frustumCulled = boltDeep.frustumCulled = false\n  boltMark.renderOrder = boltMark.userData.order = BEYOND.bolt.sharp[1]\n  boltDeep.renderOrder = boltDeep.userData.order = BEYOND.bolt.sharp[1] + 0.5\n")
rep("  bolt.visible = cone.visible = false\n","  bolt.visible = cone.visible = boltMark.visible = boltDeep.visible = false\n")
rep("b.wide * (1 - (i - 1) / steps), b.wide * (1 - i / steps), 0.8 * (1 - (i - 1) / steps)","b.wide * (b.forkThin[0] + (b.forkThin[1] - b.forkThin[0]) * ((i - 1) / steps)), b.wide * (b.forkThin[0] + (b.forkThin[1] - b.forkThin[0]) * (i / steps)), 0.8 * (1 - (i - 1) / steps)")
rep("      boltMat.uniforms.uHard!.value.set(down ? 1 : 0, bo.core)\n","      boltMat.uniforms.uHard!.value.set(down ? 1 : 0, bo.core)\n      boltMat.uniforms.uWide!.value = down ? bo.wide : bo.floor.wide\n")
rep("for (const m of [skyMat, bedMat, veilMat, shadowMat, emberMat, ashMat, plateMat, boltMat, coneMat, flareMat, litMat]) m.dispose()","for (const m of [skyMat, bedMat, veilMat, shadowMat, emberMat, ashMat, plateMat, boltMat, boltStuffs.mark, boltStuffs.deep, coneMat, flareMat, litMat]) m.dispose()")
open(p,'w').write(s)
