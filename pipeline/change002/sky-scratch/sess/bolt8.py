import sys, subprocess
tree=sys.argv[1]; extra=sys.argv[2]
p=tree+'/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a[:90]
    s=s.replace(a,b)
b4=open('/tmp/sess/bolt4.py').read()
part=b4[b4.index("rep(\"      { cue: 'FALL'"):b4.index("# the light on the world")]
part='\n'.join(l for l in part.split('\n') if 'soft?: boolean' not in l and 'const blob' not in l and 'blob[1]' not in l)
exec(part)
b5=open('/tmp/sess/bolt5.py').read()
exec(b5[b5.index('rep("  const way = (b.at[key]'):b5.index('rep("  object.add(footLight)')])
rep("fineBright: number[] } {\n  const b = BEYOND.bolt, r =", "fineBright: number[]; joints: number[] } {\n  const b = BEYOND.bolt, r =")
rep("  const fine: number[][] = [main[0]!], fineBright: number[] = []\n", "  const fine: number[][] = [main[0]!], fineBright: number[] = [], joints: number[] = [0]\n")
rep("      fineBright.push(bright[i]!)\n    }\n  }\n  return { main, bright, forks, fine, fineBright }\n", "      fineBright.push(bright[i]!)\n    }\n    joints.push(fine.length - 1)\n  }\n  return { main, bright, forks, fine, fineBright, joints }\n")
rep("""    for (let i = 0; i < last && n < segs; i++) boltLine.put(n++, path.fine[i]!, path.fine[i + 1]!, wide(i), wide(i + 1), path.fineBright[i]!, path.fineBright[i]!)
""", """    const band = own && 'band' in own ? (own.band as readonly number[]) : null
    const knots = band ? path.forks.map((f) => path.joints[path.main.indexOf(f[0]!)]!).concat(path.joints[Math.round((path.main.length - 1) * band[5]!)]!).slice(-band[2]!) : []
    const pinch = (i: number): number => (!band ? 1 : knots.includes(i) ? band[3]! : path.joints.includes(i) ? band[0]! : band[1]!)
    const lit = (i: number): number => (band && knots.includes(i) ? band[4]! : 1)
    const lap = own && 'lap' in own ? (own.lap as number) : 0
    const past = (a: readonly number[], c: readonly number[], by: number): number[] => { const d = Math.hypot(c[0]! - a[0]!, c[1]! - a[1]!, c[2]! - a[2]!) || 1; return [c[0]! + ((c[0]! - a[0]!) / d) * by, c[1]! + ((c[1]! - a[1]!) / d) * by, c[2]! + ((c[2]! - a[2]!) / d) * by] }
    for (let i = 0; i < last && n < segs; i++) {
      const p = path.fine[i]!, q = path.fine[i + 1]!, t = path.fineBright[i]!
      if (!band) { boltLine.put(n++, p, q, wide(i), wide(i + 1), t, t); continue }
      const mid = [(p[0]! + q[0]!) / 2, (p[1]! + q[1]!) / 2, (p[2]! + q[2]!) / 2]
      boltLine.put(n++, past(mid, p, wide(i) * pinch(i) * lap), mid, wide(i) * pinch(i), wide(i + 0.5), t * lit(i), t)
      if (n < segs) boltLine.put(n++, mid, past(mid, q, wide(i + 1) * pinch(i + 1) * lap), wide(i + 0.5), wide(i + 1) * pinch(i + 1), t, t * lit(i + 1))
    }
    const sink = own && 'sink' in own ? (own.sink as number) : 0
    if (sink > 0 && n < segs) boltLine.put(n++, path.fine[last]!, [ex, ey, ez - sink], wide(last), wide(last), path.fineBright[last - 1]!, path.fineBright[last - 1]!)
    const meet = own && 'meet' in own ? (own.meet as readonly number[]) : null
    if (meet) {
      const at = high + (ez - high) * meet[stroke > 0 ? 1 : 0]!
      if (at < ez) chan.meet.set(ex, ey, at)
      else
      for (let i = 0; i < last; i++) if (path.fine[i + 1]![2]! <= at || i === last - 1) {
        const p = path.fine[i]!, q = path.fine[i + 1]!, t = clamp((p[2]! - at) / Math.max(1e-6, p[2]! - q[2]!))
        chan.meet.set(p[0]! + (q[0]! - p[0]!) * t, p[1]! + (q[1]! - p[1]!) * t, p[2]! + (q[2]! - p[2]!) * t)
        break
      }
    }
""")
rep("b.wide * (b.forkThin[0] + (b.forkThin[1] - b.forkThin[0]) * ((i - 1) / steps)), b.wide * (b.forkThin[0] + (b.forkThin[1] - b.forkThin[0]) * (i / steps)), 0.8 * (1 - (i - 1) / steps), 0.8 * (1 - i / steps))",
    "b.wide * (thin[0]! + (thin[1]! - thin[0]!) * ((i - 1) / steps)), b.wide * (thin[0]! + (thin[1]! - thin[0]!) * (i / steps)), thin[2]! * (1 - (i - 1) / steps), thin[2]! * (1 - i / steps))")
rep("    const tail = own && 'tail' in own ? own.tail : 1\n", "    const tail = own && 'tail' in own ? own.tail : 1, thin: readonly number[] = own && 'fork' in own ? (own.fork as readonly number[]) : [...b.forkThin, 0.8]\n")
rep("    if (lands) flare.position.set(fx, fy, called.z * (1 - bo.landed[4]))\n", "    const knot = (bo.at[called.n] as { knot?: readonly number[] } | undefined)?.knot\n    if (lands && knot) flare.position.copy(chan.meet)\n    else if (lands) flare.position.set(fx, fy, called.z * (1 - bo.landed[4]))\n")
rep("    flareMat.uniforms.uSoft!.value = lands ? bo.landed[2] : 0\n", "    flareMat.uniforms.uSoft!.value = lands ? (knot ? knot[1]! : bo.landed[2]) : 0\n")
rep("    flareMat.uniforms.uWide!.value = lands ? bo.landed[0] :", "    flareMat.uniforms.uWide!.value = lands ? (knot ? knot[0]! : bo.landed[0]) :")
rep("    flareMat.uniforms.uK!.value = lands ? bo.landed[1] * glows :", "    flareMat.uniforms.uK!.value = lands ? (knot ? knot[2]! : bo.landed[1]) * glows :")
rep("  const chan = { on: false, foot: new THREE.Vector3(), top: new THREE.Vector3() }\n", "  const chan = { on: false, foot: new THREE.Vector3(), top: new THREE.Vector3(), meet: new THREE.Vector3() }\n")
rep("uColour: { value: v3(BEYOND.bolt.colour) }, uSoft: { value: 0 } },\n    vertexShader: /* glsl */ `uniform float uPx; uniform float uWide;", "uColour: { value: v3(BEYOND.bolt.colour) }, uSoft: { value: 0 }, uHalo: { value: 0 } },\n    vertexShader: /* glsl */ `uniform float uPx; uniform float uWide;")
rep("      uniform float uK; uniform vec3 uColour; uniform float uSoft;\n      void main() {\n        float r = length((gl_PointCoord - 0.5) * 2.0 * vec2(1.0, uSoft > 0.0 ?", "      uniform float uK; uniform vec3 uColour; uniform float uSoft; uniform float uHalo;\n      void main() {\n        float r = length((gl_PointCoord - 0.5) * 2.0 * vec2(1.0, uSoft > 0.0 ?")
rep("float hot = uSoft > 0.0 ? exp(-r * r * uSoft) * (1.0 - smoothstep(0.6, 1.0, r)) : exp(-r * r * 26.0)", "float hot = uSoft > 0.0 ? exp(-r * r * uSoft) * (1.0 - smoothstep(0.6, 1.0, r)) + uHalo * exp(-r * 3.0) * (1.0 - smoothstep(0.5, 1.0, r)) : exp(-r * r * 26.0)")
rep("    flareMat.uniforms.uSoft!.value = lands ? (knot ? knot[1]! : bo.landed[2]) : 0\n", "    flareMat.uniforms.uSoft!.value = lands ? (knot ? knot[1]! : bo.landed[2]) : 0\n    flareMat.uniforms.uHalo!.value = lands && knot ? knot[3]! : 0\n")
open(p,'w').write(s)
print(subprocess.run(['python3','/tmp/sess/sky1.py',tree],capture_output=True,text=True).stdout.strip())
print('bolt6 applied')
