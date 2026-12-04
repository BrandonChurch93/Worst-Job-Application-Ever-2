import sys, re
src='/tmp/sess/beyond.bolt10.cb4.ts'; out=sys.argv[1]
s=open(src).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:110])
    s=s.replace(a,b)
A=dict(fork='[0.75, 0.1, 1]', sink='[218, 65, 0.42, 60]', tone='[0.72, 0.74, 0.85, 1.3, 3.2, 0.5]', body2='[0.955, 0.96, 0.99]', fall='0.75', line='[1, 0.9, 0.62, 0.85, 0.6]', gap='[2, 0.47, 0.53]', glint='[90, 1, 0.55, 0, 0, 0]', inner='[0.8, 0.8]', cool='[1, 0.5, 0, 0.5, 0]', order='32.5', top='1.5', knee='[0.25, 10]')
for a in sys.argv[2:]:
    k,v=a.split('=',1); A[k]=v
rep("fork: [0.6, 0.08, 1], lap: 0, far: [2750], sink: 500,", "fork: %s, lap: 0, far: [2750], sink: %s, tone: %s, line: %s, gap: %s, glint: %s," % (A['fork'],A['sink'],A['tone'],A['line'],A['gap'],A['glint']))
rep("inner: [1, 0.3]", "inner: %s, cool: %s, knee: %s" % (A['inner'], A['cool'], A['knee']))
rep("    skyMat.uniforms.uBoltAt!.value.w = bolt.visible && down ? BEYOND.deck.patch[1] * Math.max(glows, BEYOND.deck.patch[2] * flash.k) : 0\n",
    "    const cool = bolt.visible && down ? (bo.at[called.n] as { cool?: readonly number[] } | undefined)?.cool : undefined\n    skyMat.uniforms.uBoltAt!.value.w = bolt.visible && down ? BEYOND.deck.patch[1] * (cool ? (cool[turnOf] ?? 0) : Math.max(glows, BEYOND.deck.patch[2] * flash.k)) : 0\n")
rep("body2: [0.72, 0.75, 0.88]", "body2: %s" % A['body2'])
# materials
rep("interface BoltStuff { colour: THREE.ShaderMaterial; mark:", "interface BoltStuff { colour: THREE.ShaderMaterial; body: THREE.ShaderMaterial; mark:")
rep("uJag: { value: new THREE.Vector2(0, 0) }, uBody: { value: new THREE.Vector3() } }\n", "uJag: { value: new THREE.Vector2(0, 0) }, uBody: { value: new THREE.Vector3() }, uTone: { value: new THREE.Vector4(1, 1, 1, 0) }, uSoft: { value: 1 } }\n")
rep("float len = length(along) * 0.5, ext = uFat.x > 0.0 ? (aSide.w < 0.0 ? uFat.x + 1.5 : uHard.y * aSide.y / uWide + uFat.y + 1.5) * uPx : 0.0;",
    "float len = length(along) * 0.5, ext = uFat.x > 0.0 ? (aSide.w < 0.0 ? aSide.y : uHard.y * aSide.y / uWide + uFat.y + 1.5) * uPx : 0.0;")
i=s.index("        if (uFat.x > 0.0) {\n"); j=s.index("          return;\n        }\n",s.index("float run = l / uFat.z",i))+len("          return;\n        }\n")
s=s[:i]+"""        if (uFat.x > 0.0) {
          float s = vU * vW, l = vL.x / uPx, len = vL.y / uPx, over = max(max(-l, l - len), 0.0), d = length(vec2(s, over)), k = clamp(uK * 1.3, 0.0, 1.0);
          float run = l / uFat.z + h1(floor(len * 7.0)) * 53.0 + uJag.x * 11.0;
          float edge = thick * (1.0 + uKnee.x * exp(-max(min(l, len - l), 0.0) / uKnee.y) * step(0.0, vT)) + uFat.y * (zig(run + step(0.0, s) * 37.0) * 2.0 - 1.0) * smoothstep(3.0, 9.0, thick);
#ifdef BODY
          if (vT < 0.0) {
            float near = max(vW - uFat.x - uFat.y - 1.0, 0.001), past = d - uFat.x, rag = uFat.y * (zig(run + step(0.0, s) * 37.0) * 2.0 - 1.0) * smoothstep(3.0, 9.0, near);
            gl_FragColor = vec4(max(min(uColour, vec3(TOPV)) * (1.0 - smoothstep(-0.5, 0.5, past)), pow(mix(uBody, uTone.xyz, pow(clamp(past / near, 0.0, 1.0), FALLV)), vec3(2.2)) * (1.0 - smoothstep(near + rag - uSoft, near + rag + 1.0, past))) * k, 1.0);
            return;
          }
          float fatK = smoothstep(2.0, 5.0, thick);
          float soft = 1.0 - smoothstep(edge - mix(0.6, uSoft, fatK), edge + mix(0.6, 1.0, fatK), d);
          gl_FragColor = vec4(mix(min(uColour, vec3(1.0)), pow(uTone.xyz, vec3(2.2)), fatK) * soft * k, 1.0);
#else
          float r = min(d / vW, 1.0);
          float body = vT < 0.0 ? 1.0 : (1.0 - smoothstep(edge - 0.6, edge + 0.6, d)) * k;
          gl_FragColor = vec4(uHalo * uGlow * exp(-r * r * 5.0) * (1.0 - r * r) * uK * max(vT, 0.0) * (1.0 - smoothstep(0.4, 1.0, over / (thick + uFat.y + 1.5))) * (1.0 - body), 1.0);
#endif
          return;
        }
"""+s[j:]
rep("uniform vec4 uFat; uniform vec2 uJag; uniform vec3 uBody; varying float vU; varying float vT; varying float vW; varying vec2 vL;\n      float h1",
    "uniform vec4 uFat; uniform vec2 uJag; uniform vec3 uBody; uniform vec4 uTone; uniform float uSoft; varying float vU; varying float vT; varying float vW; varying vec2 vL;\n      float h1")
rep("    colour: new THREE.ShaderMaterial({ ...base, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fragmentShader: drawn }),\n",
    "    colour: new THREE.ShaderMaterial({ ...base, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fragmentShader: drawn }),\n    body: new THREE.ShaderMaterial({ ...base, defines: { BODY: 1 }, depthWrite: false, depthTest: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, fragmentShader: drawn }),\n")
rep("  const boltMark = new THREE.Mesh(boltLine.geo, boltStuffs.mark), boltDeep = new THREE.Mesh(boltLine.geo, boltStuffs.deep)\n",
    "  const boltMark = new THREE.Mesh(boltLine.geo, boltStuffs.mark), boltDeep = new THREE.Mesh(boltLine.geo, boltStuffs.deep), boltBody = new THREE.Mesh(boltLine.geo, boltStuffs.body)\n  boltBody.frustumCulled = false\n  boltBody.renderOrder = boltBody.userData.order = %s\n  boltBody.visible = false\n")
rep("object.add(sky, bed, plates, shadows, ash, embers, veil, veilOver, cone, lit, splash, bolt, answer, flare, boltMark, boltDeep)", "object.add(sky, bed, plates, shadows, ash, embers, veil, veilOver, cone, lit, splash, bolt, boltBody, answer, flare, boltMark, boltDeep)")
rep("plateMat, boltMat, boltStuffs.mark, boltStuffs.deep,", "plateMat, boltMat, boltStuffs.body, boltStuffs.mark, boltStuffs.deep,")
# geometry: the hot line carries its near light; a gap; the foot
rep("    if (fatOf) for (let i = 0; i < hot.length - 1 && n < segs; i++) boltLine.put(n++, hot[i]!, hot[i + 1]!, fatOf[1]! + 1.5, fatOf[1]! + 1.5, -1, -1)\n",
"""    if (fatOf) {
      const tone = (own as { tone?: readonly number[] }).tone ?? [1, 1, 1, 0], line = ((own as { line?: readonly number[] }).line ?? [])[turnOf] ?? 1, gap = (own as { gap?: readonly number[] }).gap
      const near = (i: number): number => fatOf[1]! * line + fatOf[2]! + 1 + tone[3]! * fatOf[0]! * (hotWide[i] ?? wide(Math.min(i, last)))
      for (let i = 0; i < hot.length - 1 && n < segs; i++) {
        if (gap && gap[0] === turnOf && i >= gap[1]! * last && i < gap[2]! * last) continue
        boltLine.put(n++, hot[i]!, hot[i + 1]!, near(i), near(i + 1), -1, -1)
      }
    }
""")
rep("    const fatOf = own && 'fat' in own ? (own.fat as readonly number[]) : null, hot: number[][] = []\n", "    const fatOf = own && 'fat' in own ? (own.fat as readonly number[]) : null, hot: number[][] = [], hotWide: number[] = []\n")
i=s.index("    const sink = own && 'sink' in own ? (own.sink as number) : 0\n"); j=s.index("\n    }\n",s.index("        from = to\n",i))+len("\n    }\n")
s=s[:i]+"""    const sink = own && 'sink' in own ? (own.sink as readonly number[]) : null
    if (sink) {
      const sx = Math.cos(turn), sy = Math.sin(turn), tall = high - ez, full = wide(last), o = (0.4 + 0.6 * rnd(b.seed, 950, key * 64 + 1)) * kinkOf[1]! * tall * 2
      const stops = [[-o, (sink[0]! - sink[1]!) * 0.5, full], [o * 0.5, sink[0]! - sink[1]!, full], [0, sink[0]!, full * sink[2]!], [-o * 0.3, sink[0]! + sink[3]!, full * sink[2]!]]
      let from = path.fine[last]!, was = full
      for (const stop of stops) {
        if (n >= segs) break
        const to = [ex + sx * stop[0]!, ey + sy * stop[0]!, ez - stop[1]!]
        boltLine.put(n++, from, to, was, stop[2]!, 1, 1)
        hotWide[hot.length] = stop[2]!
        hot.push(to)
        from = to
        was = stop[2]!
      }
    }
"""+s[j:]
rep("flare.visible = bolt.visible && glows > 0 && !(down && (bo.at[called.n] as { sink?: number } | undefined)?.sink)", "flare.visible = bolt.visible && glows > 0 && !(down && (bo.at[called.n] as { sink?: readonly number[] } | undefined)?.sink)")
# per frame
rep("    const fat = (bo.at[called.n] as { fat?: readonly number[]; body2?: readonly number[] } | undefined)\n", "    const fat = (bo.at[called.n] as { fat?: readonly number[]; body2?: readonly number[]; tone?: readonly number[]; line?: readonly number[]; glint?: readonly number[] } | undefined)\n")
rep("      boltMat.uniforms.uFat!.value.set(body ? body[1]! : 0,", "      boltMat.uniforms.uFat!.value.set(body ? body[1]! * (fat?.line?.[turnOf] ?? 1) : 0,")
rep("""      boltMat.blending = body ? THREE.CustomBlending : THREE.AdditiveBlending
      boltMat.blendSrc = body ? THREE.OneFactor : THREE.SrcAlphaFactor
      boltMat.blendDst = body ? THREE.OneMinusSrcAlphaFactor : THREE.OneFactor
""", """      if (body && fat?.tone) { boltMat.uniforms.uTone!.value.set(fat.tone[0]!, fat.tone[1]!, fat.tone[2]!, 1); boltMat.uniforms.uSoft!.value = fat.tone[4]! }
      boltStuffs.body.depthTest = down
      boltBody.visible = body !== null
      const glint = body && fat?.glint ? fat.glint : null
      bedMat.uniforms.uStruck!.value.set(Math.max(-BEYOND.skirt.bedOut, Math.min(BEYOND.skirt.bedOut, fx)), Math.max(-BEYOND.skirt.bedOut, Math.min(BEYOND.skirt.bedOut, fy)), glint ? glint[0]! : 1, glint ? (glint[1 + turnOf] ?? 0) * (dusk > 0.02 ? 1 : 0) : 0)
""")
rep("      chan.on = down\n    }\n", "      chan.on = down\n    } else {\n      boltBody.visible = false\n      bedMat.uniforms.uStruck!.value.w = 0\n    }\n")
# far ground
rep("uFar: { value: new THREE.Vector4(f.crust, f.hazed, f.top[0], f.top[1]) }\n", "uFar: { value: new THREE.Vector4(f.crust, f.hazed, f.top[0], f.top[1]) }, uStruck: { value: new THREE.Vector4(0, 0, 1, 0) }, uStruckBy: { value: v3(BEYOND.deck.bolt) }\n")
rep("uniform vec3 uLine; uniform vec4 uFar; varying vec2 vAt;\n", "uniform vec3 uLine; uniform vec4 uFar; uniform vec4 uStruck; uniform vec3 uStruckBy; varying vec2 vAt;\n")
rep("        gl_FragColor = vec4((mix(col, uHaze, max(far * uFar.y, band)) + uVein * line) * uK, 1.0);\n",
    "        gl_FragColor = vec4((mix(col, uHaze, max(far * uFar.y, band)) + uVein * line) * uK + uStruckBy * uStruck.w * exp(-dot(vAt - uStruck.xy, vAt - uStruck.xy) / (uStruck.z * uStruck.z)), 1.0);\n")
rep("uTone: { value: new THREE.Vector4(1, 1, 1, 0) }, uSoft: { value: 1 } }", "uTone: { value: new THREE.Vector4(1, 1, 1, 0) }, uSoft: { value: 1 }, uKnee: { value: new THREE.Vector2(0, 1) } }")
rep("uniform vec4 uTone; uniform float uSoft; varying float vU;", "uniform vec4 uTone; uniform float uSoft; uniform vec2 uKnee; varying float vU;")
rep("boltMat.uniforms.uSoft!.value = fat.tone[4]! }", "boltMat.uniforms.uSoft!.value = fat.tone[4]!; boltMat.uniforms.uKnee!.value.set(fat.knee?.[0] ?? 0, fat.knee?.[1] ?? 1) }")
rep("tone?: readonly number[]; line?: readonly number[]; glint?: readonly number[] } | undefined)", "tone?: readonly number[]; line?: readonly number[]; glint?: readonly number[]; knee?: readonly number[] } | undefined)")
rep("uniform vec2 uHard; uniform float uWide; uniform vec2 uSharp; uniform vec4 uFat; uniform float uPx; varying float vU; varying float vT; varying float vW; varying float vDeep; varying vec2 vL;\n      void main() {\n        if (length(vec2(abs(vU) * vW, uFat.x > 0.0 ? max(max(-vL.x, vL.x - vL.y), 0.0) / uPx : 0.0)) > (vT < 0.0 ? uFat.x : uHard.y * vW / uWide) + uSharp.x) discard;",
    "uniform vec2 uHard; uniform float uWide; uniform vec2 uSharp; uniform vec4 uFat; uniform vec2 uKnee; uniform float uPx; varying float vU; varying float vT; varying float vW; varying float vDeep; varying vec2 vL;\n      void main() {\n        if (length(vec2(abs(vU) * vW, uFat.x > 0.0 ? max(max(-vL.x, vL.x - vL.y), 0.0) / uPx : 0.0)) > (uFat.x > 0.0 ? (vT < 0.0 ? vW : uHard.y * vW / uWide * (1.0 + uKnee.x) + uFat.y + 1.0) : uHard.y * vW / uWide + uSharp.x)) discard;")
rep("uK * max(vT, 0.0) * (1.0 - smoothstep(0.4, 1.0, over / (thick + uFat.y + 1.5))) * (1.0 - body), 1.0);", "uK * uTone.w * max(vT, 0.0) * (1.0 - smoothstep(0.4, 1.0, over / (thick + uFat.y + 1.5))) * (1.0 - body), 1.0);")
rep("boltMat.uniforms.uTone!.value.set(fat.tone[0]!, fat.tone[1]!, fat.tone[2]!, 1);", "boltMat.uniforms.uTone!.value.set(fat.tone[0]!, fat.tone[1]!, fat.tone[2]!, fat.tone[5] ?? 1);")
assert s.count('boltBody.userData.order = %s')==1 and s.count('TOPV')==1 and s.count('FALLV')==1
s=s.replace('FALLV','%.2f'%float(A['fall']))
s=s.replace('boltBody.userData.order = %s','boltBody.userData.order = '+A['order']).replace('TOPV','%.2f'%float(A['top']))
open(out,'w').write(s); print('bolt12 written', A)
