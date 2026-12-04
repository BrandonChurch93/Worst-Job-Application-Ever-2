R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'; G='src/pages/step3/pinfx.ts'
# ---------- constants
sub(C, "rim: 5, rimArc: 1.2, rimAt: 0.5, rimLong: [0.4, 1.0], rimWide: [0.08, 0.16], rimEdge: 0.14, rimApart: 1.4, rimLife: 0.26, rimAlong: 0.9, rimOut: 0.12, rimHot: 0.8, wisps: 5,",
       "rim: 8, rimArc: 1.75, rimAt: 0.5, rimLong: [0.26, 1.0], rimTall: [0.3, 0.75, 0.1, 1, 0.4, 0, 0.85, 0.25], rimWide: [0.05, 0.095], rimQuad: 3.2, rimBow: 1.1, rimTurn: 0.7, rimBack: 0.9, rimSpeed: 3, rimEdge: 0.12, rimApart: 0.35, rimLife: 0.3, rimAlong: 1.3, rimOut: 0.1, rimHot: 0.8, wisps: 8,")
sub(C, "wispLong: [0.9, 1.5], wispLean: 0.7, wispTone: [0.9, 0.62, 0.45], warm: [10, 0.7, 0.3, 1.3],", "wispLong: [0.8, 1.3], wispLean: 0.5, wispFrom: 0.62, wispLit: [0.26, 0.09, 0.035], wispGrey: [0.08, 0.074, 0.072], warm: [3, 0.7, 0.3, 1.3],")
sub(C, "wash: 0.15, washBack: 0.3, washFall: [-0.85, 0.8], wall: 1.6,", "wash: 0.15, washBack: 0.3, washFall: [-0.85, 0.8], wall: 1.6, scorch: [1.3, 2.6], emberFewer: 0.55,")
sub(C, "the light on the glass falls off across the ball between the two numbers of `washFall` (in ball radii toward the fire).\n",
       "the light on the glass falls off across the ball between the two numbers of `washFall` (in ball radii toward the fire). Each of the `rim` tongues has its seat on the rim and keeps it from frame to frame (it strays by `rimApart` of a place at the most, once and for all); only its tip moves. Its height is its seat's own (`rimTall`: where between the two numbers of `rimLong` each seat stands, so the tallest is over three times the shortest and no two neighbours are a size), its width goes with its height (`rimWide`, half widths in balls). A tongue at the side of the ball (from `rimTurn` radians off the top, in full) lies along the rim first and then rises: it is bowed toward the glass by `rimBow` of its half width, drawn on a piece `rimQuad` times as wide as itself, and where it would lie inside the outline it is cut, so it follows the rim. A ball that moves (at `rimSpeed` balls a second in full) draws its tongues back along the way it came by `rimBack`. A tongue is solid: what stands behind it does not show through its body. Of the clear ball's other tongues, the tail left where the ball was, none is drawn at the stand: left behind the glass they are a wall, cut off the glass a lump. The smoke: one thread from each tongue, joined to it at `wispFrom` of its length, lit by the fire at its foot (`wispLit`) and grey above (`wispGrey`), so it is found on the dark wall. A scorch on the floor fades out toward the standing ball like the burnt trail (`scorch`, balls from its middle), and only one ember in `emberFewer` fewer is drawn there, no two a size.\n")
sub(C, "  laid: [0.5, 0.4, 0.25],\n", "  laid: [0.35, 0.35, 0.2],\n  big: 0.5,\n")
sub(C, "  burstLight: 9,\n  burstReach: 3,\n", "  burstLight: 5,\n  burstReach: 1.6,\n")
sub(C, "After them nothing of the burst is bright:", "The core and the spokes are drawn 1 / `big` times as large on their piece, and thin away toward its edge. After them nothing of the burst is bright:")
# ---------- shader: smoke at the stand
sub(L, "    rgb *= mix(vec3(1.0), vec3(${CALM.wispTone.map((v) => v.toFixed(3)).join(', ')}), uStand * (1.0 - fat) * (1.0 - soot) * (1.0 - lean));\n",
       "    rgb = mix(rgb, mix(vec3(${CALM.wispLit.map((v) => v.toFixed(3)).join(', ')}), vec3(${CALM.wispGrey.map((v) => v.toFixed(3)).join(', ')}), smoothstep(0.15, 0.65, vUv.y)) * (0.6 + 0.8 * n) * a, uStand * step(2.5, vQ.w));\n")
# ---------- shader: standing tongue
sub(L, "    float x = vUv.x + bend;\n    float w = 0.8 * (y < 0.34 ?",
       "    // A tongue at the side of the standing ball is bowed toward the glass (vQ.z off 1: which way and how much), on a piece wider than itself.\n    bend += (vQ.z - 1.0) * 2.5 * step(0.5, vQ.z) * ${CALM.rimBow.toFixed(2)} * 4.0 * y * (1.0 - y);\n    float x = vUv.x * mix(1.0, ${CALM.rimQuad.toFixed(2)}, step(0.5, vQ.z)) + bend;\n    float w = 0.8 * (y < 0.34 ?")
sub(L, "dens) * (0.72 + 0.28 * smoothstep(0.2, 0.7, dens)) * smoothstep(0.0, 0.1, y) * (1.0 - smoothstep(0.92, 1.0, y)) * (1.0 - smoothstep(0.7, 1.0, age)) * level;",
       "dens) * (mix(0.72, 1.0, step(0.5, vQ.z)) + mix(0.28, 0.0, step(0.5, vQ.z)) * smoothstep(0.2, 0.7, dens)) * smoothstep(0.0, 0.1, y) * (1.0 - smoothstep(0.92, 1.0, y)) * (1.0 - smoothstep(0.7, 1.0, age)) * mix(level, min(1.0, level * 1.6), step(0.5, vQ.z));")
# ---------- shader: the clear ball's tail out at the stand
sub(L, "  keep = min(keep, mix(1.0, smoothstep(uBall * 0.5, uBall * ${CALM.wall.toFixed(2)}, off), uStand * (kind > 0.5 && kind < 1.5 ? 1.0 : 0.0)));\n",
       "  keep = min(keep, mix(1.0, steel > 0.5 ? smoothstep(uBall * 0.5, uBall * ${CALM.wall.toFixed(2)}, off) : 0.0, uStand * (kind > 0.5 && kind < 1.5 ? 1.0 : 0.0)));\n")
# ---------- shader: burst twice as large on its piece
sub(L, "    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);\n    float r = length(q);\n    vec2 way = q / max(r, 0.001);\n    float second = step(0.5, vQ.z);",
       "    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);\n    float r = length(q) * ${WORKS.big.toFixed(2)};\n    vec2 way = q / max(r, 0.001) * ${WORKS.big.toFixed(2)};\n    float second = step(0.5, vQ.z);")
sub(L, "    float shown = smoothstep(0.0, 0.3, level);\n    rgb = o.rgb * shown;", "    float shown = smoothstep(0.0, 0.3, level) * (1.0 - smoothstep(0.8, 1.0, length(q)));\n    rgb = o.rgb * shown;")
# ---------- floor: scorch fades toward the standing ball
sub(L, "  float clearOf = vP.w > 1.5 && vP.w < 2.5 ? mix(1.0, smoothstep(uBall * ${CALM.trail[0]!.toFixed(2)}, uBall * ${CALM.trail[1]!.toFixed(2)}, length(vView - vHero)), uStand) : 1.0;",
       "  float clearOf = vP.w > 1.5 && vP.w < 2.5 ? mix(1.0, smoothstep(uBall * ${CALM.trail[0]!.toFixed(2)}, uBall * ${CALM.trail[1]!.toFixed(2)}, length(vView - vHero)), uStand) : vP.w < 0.5 ? mix(1.0, smoothstep(uBall * ${CALM.scorch[0]!.toFixed(2)}, uBall * ${CALM.scorch[1]!.toFixed(2)}, length(vView - vHero)), uStand) : 1.0;")
# ---------- embers at the stand
sub(L, "      if (steel && i % 2) continue\n      const key = i + cyc * 131\n      along(path, age, P)\n      along(path, age + 2 / TRACK.hz, B)\n      const turn = chance(key, 33) * Math.PI * 2\n",
       "      if (steel && i % 2) continue\n      const key = i + cyc * 131\n      // At the stand fewer embers, no two a size.\n      if (held > 0 && chance(key, 39) < CALM.emberFewer * held) continue\n      along(path, age, P)\n      along(path, age + 2 / TRACK.hz, B)\n      const turn = chance(key, 33) * Math.PI * 2\n")
sub(L, "      const wide = FIRE.emberWide * BALL * (0.6 + 0.8 * chance(key, 36))\n", "      const wide = FIRE.emberWide * BALL * (held > 0 ? 0.3 + 1.5 * chance(key, 36) ** 2 : 0.6 + 0.8 * chance(key, 36))\n")
# ---------- the tongues on the rim
s=open(R+L).read()
i=s.index("      for (let k = 0; k < CALM.rim; k++) {\n        const life = CALM.rimLife"); j=s.index("      // The fire's light on the glass, from above: behind the arrow")
new = """      // A ball that moves draws its tongues back along the way it came.
      along(path, 0, P)
      along(path, 3 / TRACK.hz, B)
      const bl = Math.hypot(B[0] - P[0], B[1] - P[1], B[2] - P[2]) || 1
      const drawn = Math.min(1, went / CALM.rimSpeed) * CALM.rimBack
      const bx = (B[0] - P[0]) / bl * drawn
      const by = (B[1] - P[1]) / bl * drawn
      const bz = (B[2] - P[2]) / bl * drawn
      for (let k = 0; k < CALM.rim; k++) {
        const life = CALM.rimLife * (0.7 + 0.6 * chance(k, 251))
        const u = time / life + chance(k, 252)
        const cyc = Math.floor(u)
        const a01 = u - cyc
        const key = k + cyc * 131
        // Its seat on the rim, kept from frame to frame.
        const phi = ((k + 0.5) / CALM.rim * 2 - 1 + (chance(k, 253) - 0.5) * 2 * CALM.rimApart / CALM.rim) * CALM.rimArc
        const ox = Math.cos(phi) * ux + Math.sin(phi) * rx
        const oy = Math.cos(phi) * uy + Math.sin(phi) * ry
        const oz = Math.cos(phi) * uz + Math.sin(phi) * rz
        // Its height is its seat's own; only a little of it changes from one life to the next.
        const rank = CALM.rimTall[k % CALM.rimTall.length]!
        const long = span(CALM.rimLong, rank) * (0.9 + 0.2 * chance(key, 254)) * BALL * (0.6 + 0.4 * Math.min(1, a01 / 0.3))
        // Along the rim toward the top of the ball first, then up: the tongue hugs the glass.
        const to = phi > 0 ? -1 : 1
        const tx = to * (-Math.sin(phi) * ux + Math.cos(phi) * rx)
        const ty = to * (-Math.sin(phi) * uy + Math.cos(phi) * ry)
        const tz = to * (-Math.sin(phi) * uz + Math.cos(phi) * rz)
        const aside = Math.min(1, Math.abs(phi) / CALM.rimTurn)
        const hugs = CALM.rimAlong * aside
        let ax = tx * hugs + ux + ox * CALM.rimOut + bx
        let ay = ty * hugs + uy + oy * CALM.rimOut + by
        let az = tz * hugs + uz + oz * CALM.rimOut + bz
        const al = Math.hypot(ax, ay, az) || 1
        ax = (ax / al) * long
        ay = (ay / al) * long
        az = (az / al) * long
        const fx = path[0]! + ox * CALM.rimAt * BALL - ax * 0.06
        const fy = path[1]! + oy * CALM.rimAt * BALL - ay * 0.06
        const fz = path[2]! + oz * CALM.rimAt * BALL - az * 0.06
        put(1, fx, fy, fz, ax, ay, az, span(CALM.rimWide, rank) * BALL * CALM.rimQuad, a01, chance(key, 256), 16, level * held, 0, 1 - 0.4 * to * aside, -1)
        // Its smoke: one thread, joined to it below its tip, lit at its foot and grey above.
        if (k < CALM.wisps) {
          const wl = span(CALM.wispLong, chance(key, 262)) * BALL
          put(3, fx + ax * CALM.wispFrom, fy + ay * CALM.wispFrom, fz + az * CALM.wispFrom, (ax / long * 0.45 + ux * 0.55 + rx * CALM.wispLean) * wl, (ay / long * 0.45 + uy * 0.55 + ry * CALM.wispLean) * wl, (az / long * 0.45 + uz * 0.55 + rz * CALM.wispLean) * wl, span(CALM.wispWide, a01) * BALL, 0.16 + 0.5 * a01, chance(key, 263), 0, level, 0, CALM.wispDark * held, 3)
        }
      }
"""
s=s[:i]+new+s[j:]
open(R+L,'w').write(s)
# ---------- page: the crescent at the stand points at the top of the ball in the picture
sub(G, "      const strength = lit ? Math.min(1, level) :", """      // At the stand the fire stands on the upper rim of the ball as the lens sees it: the light comes from the top of the ball in the picture, in the frames of a burst too.
      const stands = glassAt(time)
      const hero = stands > 0 ? out.find((s) => s.id === 'fx.hero') : undefined
      let top: number[] | null = null
      if (hero && hero.v && hero.v.length >= 3) {
        const hx = hero.v[0]! - hero.x
        const hy = hero.v[1]! - hero.y
        const hz = hero.v[2]! - hero.z0
        const hh = hx * hx + hy * hy + hz * hz || 1
        const px = -hx * hz / hh
        const py = -hy * hz / hh
        const pz = 1 - hz * hz / hh
        const pl = Math.hypot(px, py, pz) || 1
        top = [px / pl, py / pl, pz / pl]
        lit = null
      }
      const strength = lit ? Math.min(1, level) :""")
sub(G, "v: [strength, lit ? lit[0]! : dx / dl, lit ? lit[1]! : dy / dl, lit ? lit[2]! : dz / dl, WARM.colour[0]!",
       "v: [strength, lit ? lit[0]! : top ? dx / dl + (top[0]! - dx / dl) * stands : dx / dl, lit ? lit[1]! : top ? dy / dl + (top[1]! - dy / dl) * stands : dy / dl, lit ? lit[2]! : top ? dz / dl + (top[2]! - dz / dl) * stands : dz / dl, WARM.colour[0]!")
# ---------- LOCAL TRIAL ONLY in the helper's file (never committed by me)
sub('src/table/real/ball/warm.ts', "wide: 0.085, soft: 0.7, side: [0, 1]", "wide: 0.045, soft: 0.7, side: [0.5, 1]")
