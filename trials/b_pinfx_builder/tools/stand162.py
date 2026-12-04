R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
sub(C, ", pool: 0.25, trail:", ", pool: 0.25, lamp: [0.12, 2, 0.3, 0.15], trail:")
sub(L, "    const power = FIRE.lightPower * (steel ? FIRE.steelLight : 1) * Math.max(level, smoulder * 0.35) * flick * (1 + 0.3 * burst) * (1 + (COMET.light - 1) * comet) * (1 + (RIDE.light - 1) * ride)\n",
       "    // At the stand the lens is close and the table fills the picture: there the true lamps of the fires are low and short (CALM.lamp), so the table keeps its own colour and the fire's light on it is the pool by the ball.\n    const near = ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0\n    const power = FIRE.lightPower * (steel ? FIRE.steelLight : 1) * Math.max(level, smoulder * 0.35) * flick * (1 + 0.3 * burst) * (1 + (COMET.light - 1) * comet) * (1 + (RIDE.light - 1) * ride) * (1 - (1 - CALM.lamp[0]!) * near)\n")
sub(L, "power, reach: FIRE.lightReach * BALL * (1 + (COMET.reach - 1) * comet) })", "power, reach: (FIRE.lightReach + (CALM.lamp[1]! - FIRE.lightReach) * near) * BALL * (1 + (COMET.reach - 1) * comet) })")
sub(L, "power: WORKS.burstLight * k, reach: WORKS.burstReach * BALL })", "power: WORKS.burstLight * k * (1 - (1 - CALM.lamp[2]!) * (ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0)), reach: WORKS.burstReach * BALL })")
sub(L, "power: WORKS.light * k, reach: 9 * BALL })", "power: WORKS.light * k * (1 - (1 - CALM.lamp[3]!) * (ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0)), reach: 9 * BALL })")
