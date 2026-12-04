import sys, subprocess
tree=sys.argv[1]; args=open('/tmp/sess/bolt10.args').read().strip() if len(sys.argv)<3 else sys.argv[2]
print(subprocess.run(['python3','/tmp/sess/bolt8.py',tree,args],capture_output=True,text=True).stdout.strip())
p=tree+'/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, (s.count(a), a[:110])
    s=s.replace(a,b)
# far foot of its own
rep("""    for (const r of b.rings) for (let i = 0; i < b.round; i++) {
      const a = (i / b.round) * Math.PI * 2, at = { x: PAGE.w / 2 + Math.cos(a) * r, y: PAGE.h / 2 - Math.sin(a) * r, z: b.under, half: 0 }""",
"""    const far = (b.at[n] as { far?: readonly number[] } | undefined)?.far
    for (const r of far ? [far[0]!] : b.rings) for (let i = 0; i < b.round; i++) {
      const a = (i / b.round) * Math.PI * 2, at = { x: PAGE.w / 2 + Math.cos(a) * r, y: PAGE.h / 2 - Math.sin(a) * r, z: b.under, half: 0 }""")
# the drawn frame's place in the strike's life
rep("    const glows = age < bo.full ? ((bo.at[called.n] as { beat?: readonly number[] } | undefined)?.beat?.[age] ?? 1) : age >= bo.again[0] && age < bo.lives ? bo.again[1] : 0\n",
"""    const turnOf = age < bo.full ? age : bo.full + age - bo.again[0]
    const glows = age < bo.full ? ((bo.at[called.n] as { beat?: readonly number[] } | undefined)?.beat?.[age] ?? 1) : age >= bo.again[0] && age < bo.lives ? ((bo.at[called.n] as { beat?: readonly number[] } | undefined)?.beat?.[turnOf] ?? bo.again[1]) : 0
    const fat = (bo.at[called.n] as { fat?: readonly number[]; body2?: readonly number[] } | undefined)
""")
rep("age >= bo.again[0] ? ((bo.at[called.n] as { way?: { second?: number } } | undefined)?.way?.second ?? 0) : 0)\n",
    "age >= bo.again[0] ? ((bo.at[called.n] as { way?: { second?: number } } | undefined)?.way?.second ?? 0) : 0, turnOf)\n")
rep("  const strike = (key: number, ex: number, ey: number, ez: number, turn: number, high: number, stroke = 0): void => {\n",
    "  const strike = (key: number, ex: number, ey: number, ez: number, turn: number, high: number, stroke = 0, turnOf = 0): void => {\n")
rep("    const wide = (i: number): number => b.wide * (taper[0]! + (taper[1]! - taper[0]!) * (i / last))\n",
    "    const slim = own && 'thin' in own ? ((own.thin as readonly number[])[turnOf] ?? 1) : 1, shed = own && 'shed' in own ? ((own.shed as readonly number[])[turnOf] ?? 0) : 0\n    const wide = (i: number): number => b.wide * slim * (taper[0]! + (taper[1]! - taper[0]!) * (i / last))\n")
rep("    for (const fork of path.forks) for (let i = 1,", "    for (const fork of path.forks.slice(0, path.forks.length - shed)) for (let i = 1,")
rep("b.wide * (thin[0]! + (thin[1]! - thin[0]!) * ((i - 1) / steps)), b.wide * (thin[0]! + (thin[1]! - thin[0]!) * (i / steps)),",
    "b.wide * slim * (thin[0]! + (thin[1]! - thin[0]!) * ((i - 1) / steps)), b.wide * slim * (thin[0]! + (thin[1]! - thin[0]!) * (i / steps)),")
# material
rep("uWide: { value: b.wide }, uSharp: { value: new THREE.Vector2(b.sharp[0], 1) } }\n",
    "uWide: { value: b.wide }, uSharp: { value: new THREE.Vector2(b.sharp[0], 1) }, uFat: { value: new THREE.Vector4(0, 0, 0, 1) }, uJag: { value: new THREE.Vector2(0, 0) }, uBody: { value: new THREE.Vector3() } }\n")
rep("""      uniform float uK; uniform float uCore; uniform float uGlow; uniform vec3 uColour; uniform vec3 uHalo; uniform vec2 uHard; uniform float uWide; varying float vU; varying float vT; varying float vW;
      void main() {
        float thick = uHard.y * vW / uWide;
""", """      uniform float uK; uniform float uCore; uniform float uGlow; uniform vec3 uColour; uniform vec3 uHalo; uniform vec2 uHard; uniform float uWide; uniform float uPx; uniform vec4 uFat; uniform vec2 uJag; uniform vec3 uBody; varying float vU; varying float vT; varying float vW;
      float h1(float x) { return fract(sin(x * 12.9898) * 43758.5453); }
      float zig(float x) { return mix(h1(floor(x)), h1(floor(x) + 1.0), fract(x)); }
      void main() {
        float thick = uHard.y * vW / uWide;
        if (uFat.x > 0.0) {
          float s = vU * vW, run = (gl_FragCoord.y + gl_FragCoord.x * 0.31) / uPx / uFat.z;
          float edge = thick + uFat.y * (zig(run + step(0.0, s) * 37.0 + uJag.x * 11.0) * 2.0 - 1.0) * smoothstep(3.0, 9.0, thick);
          float body = (1.0 - smoothstep(edge - 0.6, edge + 0.6, abs(s))) * clamp(uK * vT * 1.3, 0.0, 1.0);
          float wob = (zig(run * 0.6 + 91.0 + uJag.x * 5.0) * 2.0 - 1.0) * thick * uFat.w;
          float line = (1.0 - smoothstep(uFat.x - 0.5, uFat.x + 0.5, abs(s - wob))) * step(abs(s), edge);
          gl_FragColor = vec4(uBody * body + (uColour * line + uHalo * uGlow * exp(-vU * vU * 5.0) * (1.0 - vU * vU)) * uK * vT, body);
          return;
        }
""")
rep("      boltMat.uniforms.uHard!.value.set(down ? 1 : 0, bo.core)\n",
"""      const body = down && fat?.fat ? fat.fat : null
      boltMat.uniforms.uHard!.value.set(down ? 1 : 0, body ? body[0]! * bo.wide : bo.core)
      boltMat.uniforms.uFat!.value.set(body ? body[1]! : 0, body ? body[2]! : 0, body ? body[3]! : 1, body ? body[4]! : 0)
      boltMat.uniforms.uJag!.value.set(turnOf, 0)
      if (body && fat?.body2) boltMat.uniforms.uBody!.value.set(fat.body2[0]!, fat.body2[1]!, fat.body2[2]!)
      boltMat.blending = body ? THREE.CustomBlending : THREE.AdditiveBlending
      boltMat.blendSrc = body ? THREE.OneFactor : THREE.SrcAlphaFactor
      boltMat.blendDst = body ? THREE.OneMinusSrcAlphaFactor : THREE.OneFactor
""")
rep("    if (sink > 0 && n < segs) boltLine.put(n++, path.fine[last]!, [ex, ey, ez - sink], wide(last), wide(last), path.fineBright[last - 1]!, path.fineBright[last - 1]!)\n",
"""    if (sink > 0) {
      const sx = Math.cos(turn), sy = Math.sin(turn), steps = 4, tall = high - ez
      let from = path.fine[last]!
      for (let i = 1; i <= steps && n < segs; i++) {
        const o = i < steps ? (i % 2 === 0 ? 1 : -1) * (0.4 + 0.6 * rnd(b.seed, 950, key * 64 + i)) * kinkOf[1]! * tall * 2 : 0
        const to = [ex + sx * o, ey + sy * o, ez - (sink * i) / steps]
        boltLine.put(n++, past(to, from, wide(last) * lap), past(from, to, wide(last) * lap), wide(last), wide(last), path.fineBright[last - 1]!, path.fineBright[last - 1]!)
        from = to
      }
    }
""")
rep("    const lap = own && 'lap' in own ? (own.lap as number) : 0\n", "    const lap = own && 'lap' in own ? (own.lap as number) : 0, kinkOf = (own as { way?: { kink?: readonly number[] } } | undefined)?.way?.kink ?? b.kink\n")
rep("    flare.visible = bolt.visible && glows > 0\n", "    flare.visible = bolt.visible && glows > 0 && !(down && (bo.at[called.n] as { sink?: number } | undefined)?.sink)\n")
# round joins: every piece is a capsule in the fat body
rep("uniform vec2 uSharp; varying float vU; varying float vT; varying float vW; varying float vDeep;\n      void main() {\n        vec4 a = projectionMatrix",
    "uniform vec2 uSharp; uniform vec4 uFat; uniform vec2 uHard; uniform float uWide; varying float vU; varying float vT; varying float vW; varying float vDeep; varying vec2 vL;\n      void main() {\n        vec4 a = projectionMatrix")
rep("        a.xy += across * aSide.x * aSide.y * uPx / uView * 2.0 * a.w;\n",
    """        float len = length(along) * 0.5, ext = uFat.x > 0.0 ? (uHard.y * aSide.y / uWide + 1.5) * uPx : 0.0;
        vL = vec2(aSide.z > 0.0 ? -ext : len + ext, len);
        a.xy -= normalize(along + vec2(0.00001)) * aSide.z * ext / uView * 2.0 * a.w;
        a.xy += across * aSide.x * aSide.y * uPx / uView * 2.0 * a.w;
""")
old_start="        if (uFat.x > 0.0) {\n"; old_end="          return;\n        }\n"
i=s.index(old_start); j=s.index(old_end,i)+len(old_end)
s=s[:i]+"""        if (uFat.x > 0.0) {
          float s = vU * vW, l = vL.x / uPx, len = vL.y / uPx, over = max(max(-l, l - len), 0.0);
          float run = l / uFat.z + h1(floor(len * 7.0)) * 53.0 + uJag.x * 11.0;
          float edge = thick + uFat.y * (zig(run + step(0.0, s) * 37.0) * 2.0 - 1.0) * smoothstep(3.0, 9.0, thick);
          float body = (1.0 - smoothstep(edge - 0.6, edge + 0.6, length(vec2(s, over)))) * clamp(uK * 1.3, 0.0, 1.0);
          float wob = (zig(run * 0.6 + 91.0) * 2.0 - 1.0) * thick * uFat.w * clamp(l / 6.0, 0.0, 1.0) * clamp((len - l) / 6.0, 0.0, 1.0);
          float line = (1.0 - smoothstep(uFat.x - 0.5, uFat.x + 0.5, length(vec2(s - wob, over)))) * smoothstep(1.0, 4.0, thick - uFat.x);
          vec3 glow = uHalo * uGlow * exp(-vU * vU * 5.0) * (1.0 - vU * vU) * uK * vT;
          gl_FragColor = vec4(body * mix(uBody, uColour, line) + glow * (1.0 - uJag.y * body), body);
          return;
        }
"""+s[j:]
s=s.replace("varying float vU; varying float vT; varying float vW;\n      float h1","varying float vU; varying float vT; varying float vW; varying vec2 vL;\n      float h1")
rep("uniform vec2 uHard; uniform float uWide; uniform vec2 uSharp; varying float vU; varying float vW; varying float vDeep;\n      void main() {\n        if (abs(vU) * vW > uHard.y * vW / uWide + uSharp.x) discard;\n",
    "uniform vec2 uHard; uniform float uWide; uniform vec2 uSharp; uniform vec4 uFat; uniform float uPx; varying float vU; varying float vW; varying float vDeep; varying vec2 vL;\n      void main() {\n        if (length(vec2(abs(vU) * vW, uFat.x > 0.0 ? max(max(-vL.x, vL.x - vL.y), 0.0) / uPx : 0.0)) > uHard.y * vW / uWide + uSharp.x) discard;\n")
rep("boltMat.uniforms.uJag!.value.set(turnOf, 0)", "boltMat.uniforms.uJag!.value.set(turnOf, body ? (body[5] ?? 0) : 0)")
# a strike may stand nearer the picture's edge
rep("if (p && p[0] >= b.seen.x[0] && p[0] <= b.seen.x[1]) seen.push([Math.abs(p[0] - aim) + (p[0] > b.bar.x[0]", "if (p && p[0] >= b.seen.x[0] && p[0] <= ((b.at[n] as { edge?: number } | undefined)?.edge ?? b.seen.x[1])) seen.push([Math.abs(p[0] - aim) + (p[0] > b.bar.x[0]")
rep("  if (!p || p[0] < s.x[0] || p[0] > s.x[1] || p[1] < s.y[0] || p[1] > s.y[1]) return null\n", "  const edge = (b.at[n] as { edge?: number } | undefined)?.edge\n  if (!p || p[0] < s.x[0] || p[0] > (edge ?? s.x[1]) || p[1] < s.y[0] || p[1] > s.y[1]) return null\n")
rep("    if (x < s.out[0] || x > s.out[1]) return false\n", "    if (x < s.out[0] || x > Math.max(s.out[1], (edge ?? 0) + 0.03)) return false\n")
open(p,'w').write(s)
print('bolt10 applied')
