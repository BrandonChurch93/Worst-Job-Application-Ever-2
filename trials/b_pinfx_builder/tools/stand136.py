R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
sub(C, "few: 0.3, tall: 0.45, slim: 0.8, edge: 0.2 }", "few: 0.2, tall: 0.45, slim: 0.8, edge: 0.2, rim: 5, rimArc: 1.25, rimAt: 0.47, rimLong: [0.55, 1.5], rimWide: [0.2, 0.4], rimLife: 0.26, rimOut: 0.4, rimHot: 0.8, wisps: 4, wispLife: 0.5, wispDark: 0.55 }")
sub(C, "so three to five of them stand free against the dark behind.\n", "so three to five of them stand free against the dark behind. And the fire starts at the glass there: `rim` tongues are rooted on the upper rim of the ball as the lens sees it (`rimAt` balls from its middle, within `rimArc` radians of the top to each side), each `rimLong` balls long and `rimWide` wide, no two a size, leaning `rimOut` outward and rising; each lives `rimLife` seconds, is born at a new place and tears off at its tip; its root is yellow (heat `rimHot` at the most), its body orange, its tip dark red. Over them `wisps` thin threads of smoke rise and thin away, each living `wispLife` seconds, `wispDark` thick.\n")
sub(L, "const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 4 + ", "const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 4 + CALM.rim + CALM.wisps + ")
sub(L, "    // On the wire the clear ball's fire is one body of flame: broad tongues that overlap,", """    // At the stand the fire starts at the glass: a few single tongues rooted on the upper rim of the ball as the lens sees it, rising, no two a size. Each lives a few film frames, is born at a new place and tears off at its tip. Over them thin smoke.
    const seenFrom = ball === 0 && held > 0 && level > 0 ? ctx.byId.get('fx.hero') : undefined
    if (seenFrom && seenFrom.v) {
      const e = local(z, seenFrom.v[0]!, seenFrom.v[1]!, seenFrom.v[2]!)
      let dx = e[0] - path[0]!
      let dy = e[1] - path[1]!
      let dz = e[2] - path[2]!
      const dl = Math.hypot(dx, dy, dz) || 1
      dx /= dl; dy /= dl; dz /= dl
      // Up in the picture, and to its right.
      let ux = -dx * dz
      let uy = -dy * dz
      let uz = 1 - dz * dz
      const ul = Math.hypot(ux, uy, uz) || 1
      ux /= ul; uy /= ul; uz /= ul
      const rx = uy * dz - uz * dy
      const ry = uz * dx - ux * dz
      const rz = ux * dy - uy * dx
      for (let k = 0; k < CALM.rim; k++) {
        const life = CALM.rimLife * (0.7 + 0.6 * chance(k, 251))
        const u = time / life + chance(k, 252)
        const cyc = Math.floor(u)
        const a01 = u - cyc
        const key = k + cyc * 131
        const phi = Math.max(-1, Math.min(1, (k + 0.5) / CALM.rim * 2 - 1 + (chance(key, 253) - 0.5) * 2.4 / CALM.rim)) * CALM.rimArc
        const ox = Math.cos(phi) * ux + Math.sin(phi) * rx
        const oy = Math.cos(phi) * uy + Math.sin(phi) * ry
        const oz = Math.cos(phi) * uz + Math.sin(phi) * rz
        const big = chance(key, 254)
        const long = span(CALM.rimLong, big * big) * BALL * (0.5 + 0.5 * Math.min(1, a01 / 0.3))
        const lean = (chance(key, 255) - 0.5) * 0.5
        let ax = ox * CALM.rimOut + ux + rx * lean
        let ay = oy * CALM.rimOut + uy + ry * lean
        let az = oz * CALM.rimOut + uz + rz * lean
        const al = Math.hypot(ax, ay, az) || 1
        ax = (ax / al) * long
        ay = (ay / al) * long
        az = (az / al) * long
        put(1, path[0]! + ox * CALM.rimAt * BALL, path[1]! + oy * CALM.rimAt * BALL, path[2]! + oz * CALM.rimAt * BALL, ax, ay, az, span(CALM.rimWide, big) * BALL, a01, chance(key, 256), 16, level * held, 0, 1, -1)
      }
      for (let k = 0; k < CALM.wisps; k++) {
        const u = time / CALM.wispLife + chance(k, 261)
        const cyc = Math.floor(u)
        const a01 = u - cyc
        const key = k + cyc * 131
        const phi = (chance(key, 262) - 0.5) * 2 * CALM.rimArc * 0.7
        const ox = Math.cos(phi) * ux + Math.sin(phi) * rx
        const oy = Math.cos(phi) * uy + Math.sin(phi) * ry
        const oz = Math.cos(phi) * uz + Math.sin(phi) * rz
        const up = (0.9 + 1.3 * a01) * BALL
        const long = (1.3 + 0.8 * a01) * BALL
        put(0, path[0]! + ox * 0.5 * BALL + ux * up, path[1]! + oy * 0.5 * BALL + uy * up, path[2]! + oz * 0.5 * BALL + uz * up, (ux + rx * 0.25) * long, (uy + ry * 0.25) * long, (uz + rz * 0.25) * long, (0.16 + 0.14 * a01) * BALL, 0.15 + 0.7 * a01, chance(key, 263), 0, level * held, 0, CALM.wispDark)
      }
    }
    // On the wire the clear ball's fire is one body of flame: broad tongues that overlap,""")
sub(L, "    float own = min(smoothstep(0.2, 1.05, dens) * (1.0 - 0.8 * smoothstep(0.05, 0.75, y)) * (0.25 + 1.5 * streak), ${RIDE.hugHot.toFixed(2)});", "    // A tongue on the rim of the standing ball (vQ.z 1) may be hotter at its root: yellow there, orange in its body, dark red at its tip.\n    float own = min(smoothstep(0.2, 1.05, dens) * (1.0 - 0.8 * smoothstep(0.05, 0.75, y)) * (0.25 + 1.5 * streak), mix(${RIDE.hugHot.toFixed(2)}, ${CALM.rimHot.toFixed(2)}, step(0.5, vQ.z)));")
