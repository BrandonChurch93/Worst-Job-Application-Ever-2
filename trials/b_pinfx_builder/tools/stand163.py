R='/home/user/workspace/pin741/'
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
sub(C, "smokeClimb: 1.6, light: 0, reach: 3.2", "smokeClimb: 1.6, light: 1.3, reach: 3.2")
sub(C, "lamp: [0, 2, 0, 0], trail:", "lamp: [0, 2, 0, 0, 0], heat: [0.12, 0.7], trail:")
sub(L, "    put(3, path[0]!, path[1]!, path[2]! + 0.3 * BALL, 0, 0, 0, 1.7 * BALL * (1 + 0.4 * burst), 0, ball * 0.37, 3, glow, steel, FIRE.heat * flick * (1 + 0.5 * burst) * (ball === 0 ? 1 - (1 - CALM.cool[2]!) * (ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0) : 1))\n",
       "    // At the stand the heat round every fire is small and low (CALM.heat for a steel ball), or the six of them lay one brown wash over the whole table.\n    const close = ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0\n    put(3, path[0]!, path[1]!, path[2]! + 0.3 * BALL, 0, 0, 0, (1.7 + (CALM.heat[1]! - 1.7) * close) * BALL * (1 + 0.4 * burst), 0, ball * 0.37, 3, glow, steel, FIRE.heat * flick * (1 + 0.5 * burst) * (1 - (1 - (ball === 0 ? CALM.cool[2]! : CALM.heat[0]!)) * close))\n")
sub(L, "colour: LIGHT_STEEL, power: TOWN.light * level * flick, reach: TOWN.reach * BALL })", "colour: LIGHT_STEEL, power: TOWN.light * level * flick * (1 - (1 - CALM.lamp[4]!) * (ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0)), reach: TOWN.reach * BALL })")
