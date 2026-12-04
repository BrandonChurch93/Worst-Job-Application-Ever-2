p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
rep("forks: [2, 4], forkSteps: 3, forkLong: [0.1, 0.2], forkTurn: [0.6, 1.1], wide: 14, core: 1.5, glow: 0.2, halo: [2.6, 2.2, 8], colour: [1.8, 1.9, 2.4],",
    "kink: [0.055, 0.012], most: 96, forks: [2, 4], forkSteps: 3, forkLong: [0.1, 0.2], forkTurn: [0.6, 1.1], forkFar: [0.4, 0.45, 0.7], wide: 10, core: 1.25, glow: 0.2, halo: [2.6, 2.2, 8], colour: [3, 3.1, 3.5], lamp: [2.4, 450, 140], lampColour: [0.7, 0.82, 1],")
rep("again: [7, 0.5], top: 0.44,","again: [7, 0.5], top: 0.26,")
rep("blind: ['SLAM'],","blind: ['SLAM', 'HIT2'],")
rep("patch: [700, 2.2, 0.5]","patch: [700, 2.2, 0.5, 0.25]")
rep("wind: { turn: 2.4, open: [350, 1300],","wind: { turn: 2.4, open: [900, 2600],")
rep("!!row?.a && Math.min(row.a.el, row.b?.el ?? row.a.el) >= BEYOND.skirt.above","!!row?.a && row.a.el >= BEYOND.skirt.above")
rep("a row of the film's shot table whose lens never comes lower over what it looks at than this (degrees) is drawn without the plates","a row of the film's shot table whose lens stands at its first frame this high over what it looks at or higher (degrees) is drawn without the plates")
rep("with `forks` short branches of `forkSteps` steps, `forkLong` of the height long, leaving at `forkTurn` radians from straight down and thinning to nothing; wide: the half width drawn, core: the half width at which the white core has fallen to 1/e, glow: the share of the halo, halo: its colour, colour: the core's.",
    "between the turns small kinks (kink: how long a step is and how far it stands aside, shares of the height; most: the pieces drawn at the most), with `forks` short branches of `forkSteps` steps, `forkLong` of the height long, leaving at `forkTurn` radians from straight down and thinning to nothing, the first of them a long one that leaves in the upper part (forkFar: its length as a share of the height and its turn from straight down, from and to); wide: the half width drawn, core: the half width of the hard white core, glow: the share of the halo, halo: its colour, colour: the core's. lamp: the cool light a strike throws on what stands round its foot for its full frames: strength, reach, height over the floor; lampColour: its colour.")
rep("patch: the cloud lit from inside round the top of a living bolt, as [radius on the deck, strength, the share of it that the flash keeps while the bolt is dark].",
    "patch: the cloud lit from inside round the top of a living bolt, as [radius on the deck, strength, the share of it that the flash keeps while the bolt is dark, how far down the trunk its middle lies as a share of the height].")
rep("export function channelOf(key: number, ex: number, ey: number, ez: number, turn: number, high: number): { main: number[][]; bright: number[]; forks: number[][][] } {",
    "export function channelOf(key: number, ex: number, ey: number, ez: number, turn: number, high: number): { main: number[][]; bright: number[]; forks: number[][][]; fine: number[][]; fineBright: number[] } {")
rep("""  for (let f = 0; f < count; f++) {
    const from = main[1 + Math.floor(r(931, f) * (n - 2))]!, before = main[main.indexOf(from) - 1]!
    const way = (from[0]! - before[0]!) * sx + (from[1]! - before[1]!) * sy >= 0 ? 1 : -1
    const a = b.forkTurn[0] + (b.forkTurn[1] - b.forkTurn[0]) * r(932, f)
    const long = (b.forkLong[0] + (b.forkLong[1] - b.forkLong[0]) * r(933, f)) * tall
    const fork = [from]
    let across = 0, down = 0
    for (let i = 1; i <= b.forkSteps; i++) {
      const bend = a + (r(934 + f, i) * 2 - 1) * 0.45
      across += (Math.sin(bend) * way * long) / b.forkSteps
      down += (Math.cos(bend) * long) / b.forkSteps
      fork.push([from[0]! + sx * across, from[1]! + sy * across, from[2]! - down])
    }
    forks.push(fork)
  }
  return { main, bright, forks }
""","""  for (let f = 0; f < count; f++) {
    const far = f === 0
    const from = main[1 + Math.floor(r(931, f) * (n - 2) * (far ? 0.35 : 1))]!, before = main[main.indexOf(from) - 1]!
    const way = (from[0]! - before[0]!) * sx + (from[1]! - before[1]!) * sy >= 0 ? 1 : -1
    const a = far ? b.forkFar[1] + (b.forkFar[2] - b.forkFar[1]) * r(932, f) : b.forkTurn[0] + (b.forkTurn[1] - b.forkTurn[0]) * r(932, f)
    const long = (far ? b.forkFar[0] : b.forkLong[0] + (b.forkLong[1] - b.forkLong[0]) * r(933, f)) * tall
    const steps = far ? b.forkSteps * 3 : b.forkSteps
    const fork = [from]
    let across = 0, down = 0
    for (let i = 1; i <= steps; i++) {
      const bend = a + (r(934 + f, i) * 2 - 1) * 0.45
      across += (Math.sin(bend) * way * long) / steps
      down += (Math.cos(bend) * long) / steps
      fork.push([from[0]! + sx * across, from[1]! + sy * across, from[2]! - down])
    }
    forks.push(fork)
  }
  const fine: number[][] = [main[0]!], fineBright: number[] = []
  for (let i = 0; i < n; i++) {
    const p = main[i]!, q = main[i + 1]!
    const m = Math.max(1, Math.round(Math.hypot(q[0]! - p[0]!, q[1]! - p[1]!, q[2]! - p[2]!) / (b.kink[0] * tall)))
    for (let j = 1; j <= m; j++) {
      const t = j < m ? (j + (r(940 + i, j) - 0.5) * 0.5) / m : 1
      const o = j < m ? (j % 2 === 0 ? 1 : -1) * (r(941 + i, 0) < 0.5 ? 1 : -1) * (0.35 + 0.65 * r(942 + i, j)) * b.kink[1] * tall : 0
      fine.push([p[0]! + (q[0]! - p[0]!) * t + sx * o, p[1]! + (q[1]! - p[1]!) * t + sy * o, p[2]! + (q[2]! - p[2]!) * t])
      fineBright.push(bright[i]!)
    }
  }
  return { main, bright, forks, fine, fineBright }
""")
rep("""    chan.top.set(path.main[0]![0]!, path.main[0]![1]!, path.main[0]![2]!)
    let n = 0
    for (let i = 0; i < path.main.length - 1; i++) boltLine.put(n++, path.main[i]!, path.main[i + 1]!, b.wide, b.wide, path.bright[i]!, path.bright[i]!)
    for (const fork of path.forks) for (let i = 1; i <= b.forkSteps; i++) boltLine.put(n++, fork[i - 1]!, fork[i]!, b.wide * (1 - (i - 1) / b.forkSteps), b.wide * (1 - i / b.forkSteps), 0.7 * (1 - (i - 1) / b.forkSteps), 0.7 * (1 - i / b.forkSteps))
""","""    const down = BEYOND.deck.patch[3], top = path.main[0]!
    chan.top.set(top[0]! + (ex - top[0]!) * down, top[1]! + (ey - top[1]!) * down, top[2]! + (ez - top[2]!) * down)
    let n = 0
    for (let i = 0; i < path.fine.length - 1 && n < segs; i++) boltLine.put(n++, path.fine[i]!, path.fine[i + 1]!, b.wide, b.wide, path.fineBright[i]!, path.fineBright[i]!)
    for (const fork of path.forks) for (let i = 1, steps = fork.length - 1; i <= steps && n < segs; i++) boltLine.put(n++, fork[i - 1]!, fork[i]!, b.wide * (1 - (i - 1) / steps), b.wide * (1 - i / steps), 0.8 * (1 - (i - 1) / steps), 0.8 * (1 - i / steps))
""")
rep("const segs = Math.max(BEYOND.bolt.pieces[1] + BEYOND.bolt.forks[1] * BEYOND.bolt.forkSteps, BEYOND.bolt.floor.count * BEYOND.bolt.floor.steps + 1)","const segs = Math.max(BEYOND.bolt.most, BEYOND.bolt.floor.count * BEYOND.bolt.floor.steps + 1)")
rep("uLean: { value: 0 }, uSpan: { value: new THREE.Vector2(0, 1) } },","uLean: { value: 0 }, uSpan: { value: new THREE.Vector2(0, 1) }, uHard: { value: new THREE.Vector2(0, 1) } },")
rep("uniform vec2 uSpan; varying float vU; varying float vT;\n      void main() {\n        vec4 a = projectionMatrix","uniform vec2 uSpan; varying float vU; varying float vT; varying float vW;\n      void main() {\n        vec4 a = projectionMatrix")
i0=s.index("function boltStuff"); i1=s.index("function shaftStuff"); part=s[i0:i1]; assert part.count("        vU = aSide.x; vT = aSide.w;\n")==1; s=s[:i0]+part.replace("        vU = aSide.x; vT = aSide.w;\n","        vU = aSide.x; vT = aSide.w; vW = aSide.y;\n")+s[i1:]
rep("""      uniform float uK; uniform float uCore; uniform float uGlow; uniform vec3 uColour; uniform vec3 uHalo; varying float vU; varying float vT;
      void main() {
        gl_FragColor = vec4((uColour * exp(-vU * vU * uCore) + uHalo""","""      uniform float uK; uniform float uCore; uniform float uGlow; uniform vec3 uColour; uniform vec3 uHalo; uniform vec2 uHard; varying float vU; varying float vT; varying float vW;
      void main() {
        float core = mix(exp(-vU * vU * uCore), 1.0 - smoothstep(uHard.y - 0.5, uHard.y + 0.5, abs(vU) * vW), uHard.x);
        gl_FragColor = vec4((uColour * core + uHalo""")
rep("      boltMat.uniforms.uGlow!.value = down ? bo.glow : bo.floor.glow\n","      boltMat.uniforms.uGlow!.value = down ? bo.glow : bo.floor.glow\n      boltMat.uniforms.uHard!.value.set(down ? 1 : 0, bo.core)\n")
rep("          col += uBolt * uBoltAt.w * uDusk * exp(-dot(q - uBoltAt.xy, q - uBoltAt.xy) / (uBoltAt.z * uBoltAt.z)) * (0.25 + 0.75 * c) * (0.5 + n);\n",
    "          float pr = exp(-dot(q - uBoltAt.xy, q - uBoltAt.xy) / (uBoltAt.z * uBoltAt.z));\n          col += uBolt * uBoltAt.w * uDusk * (0.12 * pr + 0.88 * smoothstep(0.4, 0.5, pr * (0.5 + n))) * (0.3 + 0.7 * c) * (0.45 + 0.75 * n);\n")
rep("  object.add(rim, rim.target)\n","  object.add(rim, rim.target)\n  const lamp = new THREE.PointLight(new THREE.Color(...BEYOND.bolt.lampColour), 0, BEYOND.bolt.lamp[1], 0)\n  lamp.visible = false\n  lamp.castShadow = false\n  object.add(lamp)\n")
rep("    flare.visible = bolt.visible && glows > 0\n","    flare.visible = bolt.visible && glows > 0\n    lamp.visible = flare.visible && down\n    if (lamp.visible) {\n      lamp.position.set(fx, fy, bo.lamp[2])\n      lamp.intensity = bo.lamp[0] * glows\n    }\n")
open(p,'w').write(s)
