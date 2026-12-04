R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
sub(C, "shineLong: 3.2, shineWide: 1.5, shineLift: 9, shineLevel: 1,", "shineLong: 3.2, shineWide: 2.6, shineLift: 9, shineLevel: 1.5, poolBack: 1.4, poolWide: 1.6, poolLaid: 0.55, poolColour: [1, 0.4, 0.05],")
sub(C, "The reflection on the wires is drawn only on the ramp itself", "Under the fire on the wire a warm pool is laid on the table (laid, not added, so it shows on the pale street): `poolBack` balls back along the way the ball came, `poolWide` times the fire's own pool across, `poolLaid` strong at the most, in `poolColour`. The reflection on the wires is drawn only on the ramp itself")
sub(L, "const MOST_FLOOR = SCORCH.marks + TRAIL.points + BALLS + CUP.pools + STORM.pools + CHAR.on.length", "const MOST_FLOOR = SCORCH.marks + TRAIL.points + BALLS + 1 + CUP.pools + STORM.pools + CHAR.on.length")
sub(L, "(1 + (RIDE.pool - 1) * ride), steel, ball])", "(1 + (RIDE.pool - 1) * ride), steel, ball, ride, path[poolAt * 3]!, path[poolAt * 3 + 1]!])")
sub(L, "    pools.push([path[0]!, path[1]!, path[2]!, glow * flick", "    let poolAt = 0\n    if (ride > 0) while (poolAt < TRACK.points - 1 && far[poolAt]! < RIDE.poolBack * BALL) poolAt++\n    pools.push([path[0]!, path[1]!, path[2]!, glow * flick")
sub(L, "    f.q.set([(FIRE.poolLevel * pool[3]!) / (1 + high * high * 0.5), pool[4]!, 0, 0], n * 4)\n    n++\n", "    f.q.set([(FIRE.poolLevel * pool[3]!) / (1 + high * high * 0.5), pool[4]!, 0, 0], n * 4)\n    n++\n    // Under the fire on the wire: a warm pool laid on the table, back along the way the ball came.\n    if (pool[6]! > 0) {\n      f.at.set([pool[7]!, pool[8]!, SCORCH.lift + 1.2], n * 3)\n      f.p.set([size * RIDE.poolWide, 0, 0.53, 3], n * 4)\n      f.q.set([RIDE.poolLaid * pool[6]! * Math.min(1.15, pool[3]! / RIDE.pool), RIDE.poolColour[0]!, RIDE.poolColour[1]!, RIDE.poolColour[2]!], n * 4)\n      n++\n    }\n")
sub(L, "* mix(0.4, 1.0, smoothstep(vP.y * 0.7, vP.y * 1.5, r + (n - 0.5) * 0.12));", "* mix(0.4, 1.0, vP.y > 0.0 ? smoothstep(vP.y * 0.7, vP.y * 1.5, r + (n - 0.5) * 0.12) : 1.0);")
# the streak on the wires
sub(L, "    float brk = smoothstep(0.34, 0.6, fbm(vec2(vUv.y * 1.3 + seed * 31.0 - uTime * 5.0, seed * 7.0)));", "    float brk = 0.4 + 0.6 * smoothstep(0.3, 0.58, fbm(vec2(vUv.y * 1.3 + seed * 31.0 - uTime * 5.0, seed * 7.0)));")
sub(L, "clamp(refl, 0.0, 1.0) * 0.5, shine);", "clamp(refl, 0.0, 1.0) * 0.85, shine);")
sub(L, "        const near = (0.45 + 0.55 * Math.min(1, t * 4)) * (1 - t)\n", "        const near = (0.6 + 0.4 * Math.min(1, t * 4)) * Math.pow(1 - t, 0.7)\n")
sub('src/pages/step3/pinfx.ts', "(r[2]! + RIDE.close - time) / RIDE.close))), 0)", "(r[2]! - time) / RIDE.close))), 0)")
sub(C, "(it ends within `close` seconds of the event `to`)", "(it thins over the last `close` seconds before the event `to` and is gone at it)")
sub('src/pages/step3/pinfx.ts', "gone within `RIDE.close` seconds of it.", "thinning over the last `RIDE.close` seconds before it.")
