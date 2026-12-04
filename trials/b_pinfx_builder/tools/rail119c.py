R='/home/user/workspace/pin741/'
def sub(path, old, new, count=1):
    s=open(R+path).read()
    assert s.count(old)==count, (path, old[:70], s.count(old))
    s=s.replace(old,new)
    open(R+path,'w').write(s)
c='src/table/pinfx.ts'
sub(c, "pieces: 24, clear: 0.1, long: 3.7, flow: 30, tall: 1.05, wide: [0.5, 0.2], spread: 0.5, fan: 0.55,", "pieces: 30, clear: 0.1, long: 3.7, flow: 30, tall: 1.2, wide: [0.55, 0.22], spread: 0.5, fan: 0.55, near: 1.5, alone: 1,")
sub(c, "smokeSide: 0.55, smokeDark: 0.8, rim: 1.5, wash: 0.3,", "smokeSide: 0.55, smokeDark: 0.8, smokeWide: [0.2, 0.42], rim: 2.6, wash: 0.3,")
f='src/table/real/lights/pinfx.ts'
sub(f, "      if (ride > 0.5 && (globalThis as any).__T !== 1) continue\n", "")
sub(f, "      if (!crown && !lick) {\n        if (chance(key, 13) < FIRE.torn * a01 * a01) continue",
       "      // On the wire the tail left where the ball was is not drawn: stretched by the ball's speed it is a curtain of stripes. The fire there goes with the ball (see below).\n      if (!crown && ride > 0 && chance(i, ball * 97 + 19) < ride * RIDE.alone) continue\n      if (!crown && !lick) {\n        if (chance(key, 13) < FIRE.torn * a01 * a01) continue")
sub(f, "        const want = (RIDE.clear + u * RIDE.long) * BALL", "        const want = (RIDE.clear + Math.pow(u, RIDE.near) * RIDE.long) * BALL")
sub(f, "level * ride * (1 - RIDE.fade * thin), 0, u * 0.9, -1)", "level * ride * (1 - RIDE.fade * thin), 0, u * 0.6, -1)")
sub(f, "    float far = smoothstep(0.08, 0.5, vQ.z);", "    float far = smoothstep(0.08, 0.5, vQ.z) * (1.0 - 0.65 * rd);")
sub(f, "span(FIRE.smokeWide, a01) * BALL * (0.8 + 0.4 * chance(key, 235))", "span(RIDE.smokeWide, a01) * BALL * (0.8 + 0.4 * chance(key, 235))")
sub(f, "    float ar = clamp(vQ.z * rim, 0.0, 0.92) * level;", "    float ar = clamp(vQ.z * rim * rim, 0.0, 0.92) * level;")
print('ok')
