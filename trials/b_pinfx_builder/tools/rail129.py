R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'; G='src/pages/step3/pinfx.ts'
# consts
sub(C, "hug: 6, hugAt: 0.4, hugArc: 1.45, hugLife: 0.34, hugLong: [0.9, 3.1], hugWide: [0.16, 0.6], hugSide: 0.5, hugBreath: 0.35, hugHeart: [0.45, 0.95], hugHot: 0.76,",
       "hug: 9, hugAt: 0.4, hugArc: 1.45, hugLife: 0.14, hugLong: [1, 3.4], hugWide: [0.2, 0.55], hugSide: 0.6, hugGrow: 0.35, hugHeart: [0, 0.05], hugHot: 0.58, sheaf: 0, close: 0.1, near: 2,")
sub(C, "lap: 0.035,", "lap: 0,")
sub(C, "rim: 2.6, wash: 0.24, before: 0.6 }", "rim: 0, wash: 0, before: 0.6 }")
sub(C, "export const RIDE = {", "// The fire on the wire changes its shape from frame to frame: each of the `hug` tongues at the glass lives `hugLife` seconds only (about eight film frames), is born at a new place round the rim, grows to its length in the first `hugGrow` of its life and tears off at its tip as it dies. The tongues straight behind the ball are the longest and widest, so the fire is one tail, widest behind the ball and thinning to torn ends; the sheaf of pieces further back is left out (`sheaf` 0). Nothing of it is drawn inside the outline of the ball (`lap` 0, no wash and no rim light of mine on the glass: the file that draws the ball lays the warm edge itself, from `pinfx.warm`); the white-yellow heart is a thin broken line just outside the rim, between the two numbers of `hugHeart` balls from the outline, and the rest of a tongue is never hotter than `hugHot`. The reflection on the wires is drawn only on the ramp itself (it ends within `close` seconds of the event `to`), and past that event, where the lens is close, no tongue is longer than `near` balls.\nexport const RIDE = {")
# page: the ramp's own share
sub(G, ".map((r) => [r[0]!, r[1]! > r[0]! ? r[1]! + RIDE.after : r[1]!])", ".map((r) => [r[0]!, r[1]! > r[0]! ? r[1]! + RIDE.after : r[1]!, r[1]!])")
sub(G, "\nconst mark = (id: string,", "// How much of that is on the ramp itself: 1 from the event `RIDE.from` to the event `RIDE.to`, gone within `RIDE.close` seconds of it.\nexport const rampAt = (time: number): number => RIDES.reduce((most, r) => Math.max(most, Math.max(0, Math.min(1, (time - r[0]!) / RIDE.ease, (r[2]! + RIDE.close - time) / RIDE.close))), 0)\n\nconst mark = (id: string,")
sub(G, "out.push(mark('pinfx.ride', 0, TIER_Y[0]!, 0, [ride]))", "out.push(mark('pinfx.ride', 0, TIER_Y[0]!, 0, [ride, rampAt(time)]))")
# lights: JS
sub(L, "    if (ball === 0) rideNow = ride\n", "    if (ball === 0) rideNow = ride\n    const ramp = ride > 0 ? (ctx.byId.get('pinfx.ride')?.v?.[1] ?? 1) : 0\n")
sub(L, "      for (let k = 0; k < RIDE.pieces; k++) {\n        const u = (k + flow - first) / RIDE.pieces", "      for (let k = 0; k < RIDE.pieces * RIDE.sheaf; k++) {\n        const u = (k + flow - first) / RIDE.pieces")
old_start="        // Each has its own place round the rim, from one side of the way it came to the other, and its own size: the ones straight behind the ball are the longest.\n"
old_end="16, level * ride, 0, 0, -1)\n      }\n"
s=open(R+L).read(); i=s.index(old_start); j=s.index(old_end,i)+len(old_end)
new="""        // Each lives a few film frames: born at a new place round the rim, it grows to its length, then tears off at its tip and dies, so the fire has another shape on every frame. The ones straight behind the ball are the longest and the widest: one tail.
        const life = RIDE.hugLife * (0.7 + 0.6 * chance(k, 211))
        const u = time / life + chance(k, 212)
        const cyc = Math.floor(u)
        const a01 = u - cyc
        const key = k + cyc * 131
        const place = Math.max(-1, Math.min(1, (k + 0.5) / RIDE.hug * 2 - 1 + (chance(key, 213) - 0.5) * 2.4 / RIDE.hug))
        const phi = place * RIDE.hugArc
        const grow = 0.45 + 0.55 * Math.min(1, a01 / RIDE.hugGrow)
        const rx = Math.cos(phi) * hbx - Math.sin(phi) * hby
        const ry = Math.cos(phi) * hby + Math.sin(phi) * hbx
        const long = Math.min(span(RIDE.hugLong, chance(key, 214)) * (1 - RIDE.hugSide * Math.pow(Math.abs(place), 1.3)), RIDE.hugLong[1]! + (RIDE.near - RIDE.hugLong[1]!) * (1 - ramp)) * BALL * grow
        let ax = rx * RIDE.splay + hbx + (chance(key, 217) - 0.5) * 0.25 * -hby
        let ay = ry * RIDE.splay + hby + (chance(key, 217) - 0.5) * 0.25 * hbx
        let az = hbz + RIDE.rise
        const al = Math.hypot(ax, ay, az) || 1
        ax = (ax / al) * long
        ay = (ay / al) * long
        az = (az / al) * long
        put(5, P[0] + rx * RIDE.hugAt * BALL, P[1] + ry * RIDE.hugAt * BALL, P[2], ax, ay, az, span(RIDE.hugWide, chance(key, 215)) * BALL * (1 - 0.4 * Math.abs(place)) * (0.7 + 0.3 * grow), a01, chance(key, 216), 16, level * ride, 0, 0, -1)
      }
"""
s=s[:i]+new+s[j:]
open(R+L,'w').write(s)
sub(L, "9, level * ride * RIDE.shineLevel, 0, near, RIDE.shineLift)", "9, level * ride * ramp * RIDE.shineLevel, 0, near, RIDE.shineLift)")
sub(L, "      if (ride > 0) put(3, path[0]!, path[1]!, path[2]!, gl > 0.01", "      if (ride > 0 && (RIDE.wash > 0 || RIDE.rim > 0)) put(3, path[0]!, path[1]!, path[2]!, gl > 0.01")
# lights: shader, kind 16
s=open(R+L).read(); i=s.index("    // A tongue of the fire on the wire, rooted at the glass:"); j=s.index("  } else if (kind > 14.5) {",i)
new="""    // A tongue of the fire on the wire, rooted at the glass: wide at its root, widest a third of the way along, torn at its tip into scraps, the more the older it is. Its heat is its own: yellow at its root and along its middle, orange in its body, dark red at its edge and toward its tip, drawn out in streaks that climb it fast, so it is another flame on the next frame. The white-yellow heart of the whole fire is a thin broken line just outside the rim of the glass.
    float y = vUv.y;
    float t = uTime;
    float bend = (fract(seed * 7.31) - 0.5) * 0.7 * y * y + (fbm(vec2(seed * 53.0 + y * 2.3 - t * 9.0, seed * 19.0)) - 0.5) * 0.7 * y;
    float x = vUv.x + bend;
    float w = 0.8 * (y < 0.34 ? mix(0.6, 1.0, smoothstep(0.0, 0.34, y)) : pow(max(0.0, 1.0 - (y - 0.34) / 0.66), 0.8));
    float body = 1.0 - abs(x) / max(w, 0.0001);
    float n = fbm(vec2(x * 2.6 + seed * 71.0, y * 3.4 - t * 14.0 + seed * 13.0));
    float streak = fbm(vec2(x * 6.5 + seed * 43.0, y * 1.5 - t * 16.0 + seed * 3.0));
    float tear = fbm(vec2(x * 5.0 + seed * 29.0, y * 7.0 - t * 18.0 + seed * 61.0));
    float dens = body * 1.15 - n * (0.3 + 0.95 * y) - (streak - 0.5) * 0.7 * (0.4 + y) - (tear - 0.35) * 1.8 * smoothstep(0.4, 1.0, y) * (0.5 + 0.9 * age);
    dens *= 1.0 - smoothstep(0.75, 1.0, abs(vUv.x));
    a = smoothstep(0.0, 0.3, dens) * smoothstep(0.0, 0.1, y) * (1.0 - smoothstep(0.92, 1.0, y)) * (1.0 - smoothstep(0.7, 1.0, age)) * level;
    vec3 fo = ray * dot(ray, vHero) - vHero;
    float out16 = off / uBall - 0.5;
    float line = (1.0 - smoothstep(${RIDE.hugHeart[0]!.toFixed(3)}, ${RIDE.hugHeart[1]!.toFixed(3)}, out16)) * smoothstep(0.36, 0.56, fbm(vec2(atan(fo.y, fo.x) * 2.6, t * 7.0))) * smoothstep(0.1, 0.5, dens);
    float own = min(pow(clamp(dens, 0.0, 1.0), 1.2) * (1.0 - 0.75 * smoothstep(0.1, 0.9, y)) * (0.5 + 0.9 * streak), ${RIDE.hugHot.toFixed(2)});
    float heat = clamp(max(own, line * 0.95), 0.0, 1.0);
    rgb = ramp(uClear, 0.1 + 0.9 * heat) * a;
"""
s=s[:i]+new+s[j:]
open(R+L,'w').write(s)
sub(L, "  keep = max(keep, rd * uGuard * (1.0 - uStand) * hugK);\n", "  keep = max(keep, rd * uGuard * (1.0 - uStand) * hugK);\n  // And on the wire nothing of the fire is drawn inside the outline of the ball, behind the glass or before it: the glass stays clear.\n  keep = mix(keep, min(keep, smoothstep(uBall * 0.5, uBall * 0.52, off)), rd * uRide * (1.0 - uStand));\n")
