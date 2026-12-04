R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
# ---- constants
sub(C, "few: 0.2, tall: 0.45, slim: 0.8, edge: 0.2, rim: 5, rimArc: 1.25, rimAt: 0.47, rimLong: [0.55, 1.5], rimWide: [0.2, 0.4], rimLife: 0.26, rimOut: 0.4, rimHot: 0.8, wisps: 4, wispLife: 0.5, wispDark: 0.55 }",
       "few: 0, tall: 0.45, slim: 0.8, edge: 0.2, rim: 5, rimArc: 1.2, rimAt: 0.5, rimLong: [0.45, 1.15], rimWide: [0.15, 0.3], rimLife: 0.26, rimAlong: 0.9, rimOut: 0.12, rimHot: 0.8, wisps: 5, wispLife: 0.6, wispDark: 0.9, wispWide: [0.16, 0.34], warm: [2.5, 0.8, 0.45, 1.6], warmColour: [1, 0.42, 0.1], lace: 0 }")
sub(C, "its root is yellow (heat `rimHot` at the most), its body orange, its tip dark red. Over them `wisps` thin threads of smoke rise and thin away, each living `wispLife` seconds, `wispDark` thick.\n",
       "its root is yellow (heat `rimHot` at the most), its body orange, its tip dark red. Each leans `rimAlong` along the rim toward the top of the ball before it rises, so it hugs the glass. Over them `wisps` thin threads of smoke rise and thin away, each living `wispLife` seconds, `wispDark` thick, `wispWide` balls wide at birth and death. The fire lights its ball from behind and above: a true lamp of `warm[0]` power and `warmColour`, `warm[1]` balls above the ball's middle in the picture and `warm[2]` balls behind it, reaching `warm[3]` balls, so the glass and the arrow's far edge are warm and the arrow's face stays white. The cinders in the cracks of a scorch glow at `lace` of themselves there (0: not at all), for close to the lens they are a net of gold lines on the floor.\n")
sub(C, "  glow: 1.3,\n", "  glow: 1.0,\n")
sub(C, "  level: [1.1, 0.4],\n  most8: [0.5, 0.6],\n", "  level: [1.1, 0.9],\n  most8: [0.5, 0.42],\n  laid: [1.1, 0.75, 0.45],\n  laidColour: [1, 0.5, 0.12],\n")
sub(C, "  burstLight: 1.6,\n  burstReach: 6,\n", "  burstLight: 6,\n  burstReach: 3,\n")
sub(C, "The two frames are unlike: in the first a small hard white core, a thin bright torn ring and short uneven spokes; in the second the ring twice as wide and broken, the core gone orange and ragged, and hot pieces of steel thrown out as short streaks with dark ends.",
       "The burst is light, not lines, and has no ring. The two frames are unlike: in the first a small hard white core and short torn spokes of unlike length; in the second the core gone orange and ragged and a few torn scraps of hot steel thrown out, dark at their ends. For those two frames it lights what is round it: a warm pool laid on the floor under it (`laid`: its half width in balls, its strength in the first and in the second frame; `laidColour`) and a glow on the steel ball.")
# ---- lights: rim tongues lean along the rim; smoke; lamp
s=open(R+L).read()
i=s.index("        const big = chance(key, 254)\n"); j=s.index("    // On the wire the clear ball's fire is one body of flame: broad tongues that overlap,")
new = """        const big = chance(key, 254)
        const long = span(CALM.rimLong, big * big) * BALL * (0.5 + 0.5 * Math.min(1, a01 / 0.3))
        // Along the rim toward the top of the ball first, then up: the tongue hugs the glass.
        const to = phi > 0 ? -1 : 1
        const tx = to * (-Math.sin(phi) * ux + Math.cos(phi) * rx)
        const ty = to * (-Math.sin(phi) * uy + Math.cos(phi) * ry)
        const tz = to * (-Math.sin(phi) * uz + Math.cos(phi) * rz)
        const hugs = CALM.rimAlong * Math.min(1, Math.abs(phi) / 0.5) * (0.6 + 0.8 * chance(key, 255))
        let ax = tx * hugs + ux + ox * CALM.rimOut
        let ay = ty * hugs + uy + oy * CALM.rimOut
        let az = tz * hugs + uz + oz * CALM.rimOut
        const al = Math.hypot(ax, ay, az) || 1
        ax = (ax / al) * long
        ay = (ay / al) * long
        az = (az / al) * long
        put(1, path[0]! + ox * CALM.rimAt * BALL - ax * 0.06, path[1]! + oy * CALM.rimAt * BALL - ay * 0.06, path[2]! + oz * CALM.rimAt * BALL - az * 0.06, ax, ay, az, span(CALM.rimWide, big) * BALL, a01, chance(key, 256), 16, level * held, 0, 1, -1)
      }
      // One thin tail of dark smoke over the tongues: pieces that rise one after another, widen and thin away.
      for (let k = 0; k < CALM.wisps; k++) {
        const a01 = (time / CALM.wispLife + k / CALM.wisps) % 1
        const key = k + Math.floor(time / CALM.wispLife + k / CALM.wisps) * 131
        const side = (chance(key, 262) - 0.5) * 0.5 + Math.sin(time * 2.3 + k) * 0.12 * a01
        const up = (0.95 + 2.1 * a01) * BALL
        const long = (1.2 + 0.9 * a01) * BALL
        put(0, path[0]! + ux * up + rx * side * BALL, path[1]! + uy * up + ry * side * BALL, path[2]! + uz * up + rz * side * BALL, (ux + rx * 0.2) * long, (uy + ry * 0.2) * long, (uz + rz * 0.2) * long, span(CALM.wispWide, a01) * BALL, 0.16 + 0.6 * a01, chance(key, 263), 0, level, 0, CALM.wispDark * held)
      }
      // The fire lights its ball from behind and above.
      const wl = held * level
      if (wl > 0 && seenFrom.v.length >= 3) {
        const hx = seenFrom.v[0]! - seenFrom.x
        const hy = seenFrom.v[1]! - seenFrom.y
        const hz = seenFrom.v[2]! - seenFrom.z0
        const hl = Math.hypot(hx, hy, hz) || 1
        // Up in the picture, in the page's own measure.
        let px = -hx * hz / hl / hl
        let py = -hy * hz / hl / hl
        let pz = 1 - hz * hz / hl / hl
        const pl = Math.hypot(px, py, pz) || 1
        px /= pl; py /= pl; pz /= pl
        ctx.light({ x: seenFrom.x + (px * CALM.warm[1]! - hx / hl * CALM.warm[2]!) * BALL, y: seenFrom.y + (py * CALM.warm[1]! - hy / hl * CALM.warm[2]!) * BALL, z: seenFrom.z0 + (pz * CALM.warm[1]! - hz / hl * CALM.warm[2]!) * BALL, colour: CALM.warmColour as [number, number, number], power: CALM.warm[0]! * wl, reach: CALM.warm[3]! * BALL })
      }
    }
"""
s=s[:i]+new+s[j:]; open(R+L,'w').write(s)
# kind 16: the rim tongue's own fall of heat
sub(L, "    float heat = clamp(max(own, line * 0.95), 0.0, 1.0);\n    rgb = ramp(uClear, 0.1 + 0.9 * heat) * a;",
       "    // On the standing ball: pale yellow only in the root, orange in the body, dark red in the torn tip and at the sides.\n    own *= mix(1.0, (1.0 - 0.62 * smoothstep(0.1, 0.42, y)) * (1.0 - 0.45 * smoothstep(0.35, 0.95, abs(x) / max(w, 0.0001))) * (1.0 - 0.5 * smoothstep(0.6, 1.0, y)), step(0.5, vQ.z));\n    float heat = clamp(max(own, line * 0.95), 0.0, 1.0);\n    rgb = ramp(uClear, mix(0.1, 0.04, step(0.5, vQ.z)) + 0.9 * heat) * a;")
# scorch lace
sub(L, "    rgb = hot * crack * cool * soot * (0.6 + 0.4 * sin(uTime * 9.0 + seed * 40.0 + grain * 12.0)) * 1.4;",
       "    rgb = hot * crack * cool * soot * (0.6 + 0.4 * sin(uTime * 9.0 + seed * 40.0 + grain * 12.0)) * 1.4 * mix(1.0, ${CALM.lace.toFixed(2)}, uStand);")
# burst: no ring, torn spokes, scraps
s=open(R+L).read(); i=s.index("    // The burst of a burning steel ball: solid pieces,"); j=s.index("  } else if (kind > 12.5) {",i)
new = """    // The burst of a burning steel ball: solid pieces, since light that is only added does not show before flames. Light, not lines, and no ring. Two film frames, unlike each other (vQ.z: 0 the first, 1 the second). First: a small hard white core with a dark red edge and short torn spokes of unlike length, wide at the core and drawn to nothing. Second: the core orange and ragged, and a few torn scraps of hot steel thrown out, dark at their ends.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);
    float r = length(q);
    vec2 way = q / max(r, 0.001);
    float second = step(0.5, vQ.z);
    float cells = mix(7.0, 6.0, second);
    float u = atan(q.y, q.x) / 6.2832 * cells + seed * 3.7;
    float cell = floor(u);
    float h1 = fract(sin(cell * 12.9898 + seed * 78.233) * 43758.5453);
    float h2 = fract(sin(cell * 39.346 + seed * 11.135) * 24634.6345);
    float h3 = fract(sin(cell * 73.156 + seed * 52.235) * 13758.5453);
    float across = abs(fract(u) - 0.5 - (h2 - 0.5) * 0.5) * 6.2832 * r / cells;
    float torn = fbm(vec2(r * 14.0 + seed * 9.0, cell * 3.1 + across * 30.0));
    float len = 0.12 + 0.34 * h1 * h1;
    float spoke = (1.0 - smoothstep(0.0, 0.03 * (1.0 - r / len) + 0.004, across)) * smoothstep(0.06, 0.09, r) * (1.0 - smoothstep(len * 0.5, len, r + (torn - 0.5) * 0.12)) * smoothstep(0.3, 0.5, torn + 0.25 * (1.0 - r / len)) * step(0.25, h3);
    float where = 0.2 + 0.3 * h1;
    float along = (r - where) / (0.03 + 0.05 * h3);
    float piece = (1.0 - smoothstep(0.004, 0.02 * (1.0 - 0.6 * abs(along)), across)) * (1.0 - smoothstep(0.6, 1.0, abs(along) + (torn - 0.5) * 0.6)) * step(0.3, h2);
    float lines = mix(spoke, piece, second);
    float cr = r * (1.0 + (fbm(way * 2.3 + seed * 7.0) - 0.5) * mix(0.3, 0.9, second));
    float core = 1.0 - smoothstep(mix(0.08, 0.06, second), mix(0.1, 0.13, second), cr);
    float edge = (1.0 - smoothstep(mix(0.11, 0.13, second), mix(0.16, 0.22, second), cr)) * 0.7;
    vec3 lineC = mix(mix(uBurst, vec3(1.5, 0.7, 0.1), smoothstep(0.08, len, r)), mix(vec3(0.25, 0.04, 0.01), vec3(1.5, 0.75, 0.15), 1.0 - smoothstep(0.2, 0.8, abs(along))), second);
    vec4 o = vec4(mix(vec3(0.3, 0.035, 0.008), vec3(0.9, 0.2, 0.02), second) * edge, edge);
    o = vec4(lineC * lines, lines) + o * (1.0 - lines);
    o = vec4(mix(uBurst, vec3(1.5, 0.6, 0.07), second) * core, core) + o * (1.0 - core);
    float shown = smoothstep(0.0, 0.3, level);
    rgb = o.rgb * shown;
    a = o.a * shown;
"""
s=s[:i]+new+s[j:]; open(R+L,'w').write(s)
# the burst's pool on the floor
sub(L, "const MOST_FLOOR = SCORCH.marks + TRAIL.points + BALLS + 1 + CUP.pools + STORM.pools + CHAR.on.length", "const MOST_FLOOR = SCORCH.marks + TRAIL.points + BALLS + 1 + CUP.pools + STORM.pools + CHAR.on.length + 3")
sub(L, "  // The newest first, so a cup hit again and again keeps its light.\n", "  // The burst of a burning steel ball lights the floor under it for its two film frames: a warm pool laid on the floor.\n  for (let j = 0, used = 0; j < ctx.list.length && used < 3; j++) {\n    const s = ctx.list[j]!\n    if (!s.id.startsWith('pinfx.works.') || !s.v || s.v.length < 4 || s.v[3]! < 0.5 || zoneAt(s.y) !== z.id) continue\n    const frames = s.v[0]! * 60\n    if (frames < 0 || frames >= WORKS.burst[0]!) continue\n    const at = local(z, s.x, s.y, s.z0)\n    f.at.set([at[0], at[1], at[2] + SCORCH.lift + 1.4], n * 3)\n    f.p.set([WORKS.laid[0]! * BALL, 0, chance(Math.round(s.v[1]!), 147), 3], n * 4)\n    f.q.set([WORKS.laid[frames < 1 ? 1 : 2]!, WORKS.laidColour[0]!, WORKS.laidColour[1]!, WORKS.laidColour[2]!], n * 4)\n    n++\n    used++\n  }\n  // The newest first, so a cup hit again and again keeps its light.\n")
sub(L, "  if (marks.length === 0 && pools.length === 0 && !trail && lamps.length === 0 && bolts.length === 0 && chars.length === 0) {", "  const worked = ctx.list.some((s) => s.id.startsWith('pinfx.works.') && !!s.v && s.v[3]! > 0.5 && s.v[0]! * 60 < WORKS.burst[0]! && zoneAt(s.y) === z.id)\n  if (marks.length === 0 && pools.length === 0 && !trail && lamps.length === 0 && bolts.length === 0 && chars.length === 0 && !worked) {")
# warm colour for the crescent (the pinball helper's named orange)
sub(C, "stand: 0.8, colour: [1, 0.5, 0.15], burst: 4 }", "stand: 0.8, colour: [1, 0.33, 0.05], burst: 4 }")
