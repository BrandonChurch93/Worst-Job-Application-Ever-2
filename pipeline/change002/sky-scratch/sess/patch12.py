import re
p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
rep("patch: [700, 2.2, 0.5, 0.25]","patch: [460, 0.85, 0.5, 0.25]")
rep("kink: [0.055, 0.012]","kink: [0.05, 0.02]")
rep("reach: 3200, open: 900, gold: [0.95, 0.55, 0.12] }","reach: 3200, open: 900, gold: [0.95, 0.55, 0.12], lip: [0.6, 0.8, 0.5, 1], sky: 0.25 }")
rep("(open: its radius) lit gold from below.","(open: its radius) lit gold from below. lip: the opening's edge, as [the share of the radius inside which it is fully open, how far the cloud's shape moves the edge as a share of the radius, how wide the lit lip is as a share of the radius, how strong]; sky: how much of the light is in the open sky.")
rep("wind: { turn: 2.4, open: [900, 2600], lit: [0.75, 1.0, 1.7], go: 12, flare: [3200, 2.6, 3] }","wind: { turn: 2.4, open: [900, 2600], lit: [0.75, 1.0, 1.7], go: 12, flare: [3200, 2.6, 3], lip: [0.86, 0.3, 0.1, 3.2], sky: 0.5 }")
rep("flare: at FIRE the under-side is lit hard, as [radius on the deck, strength, frames].","flare: at FIRE the under-side is lit hard, as [radius on the deck, strength, frames]. lip and sky: as the pool's, here a hard edge with a thin bright lip.")
rep("uTurn: { value: new THREE.Vector4(0, BEYOND.pool.reach, BEYOND.pool.open, 0) },","uTurn: { value: new THREE.Vector4(0, BEYOND.pool.reach, BEYOND.pool.open, 0) }, uLip: { value: new THREE.Vector4(...BEYOND.pool.lip) }, uOpenSky: { value: BEYOND.pool.sky },")
rep("uniform vec2 uBlowAt;","uniform vec4 uLip; uniform float uOpenSky; uniform vec2 uBlowAt;")
rep("float open2 = uTurn.w * (1.0 - smoothstep(uTurn.z * 0.6, uTurn.z, br + (n - 0.5) * uTurn.z * 0.8));","float shaped = br + (n - 0.5) * uTurn.z * uLip.y;\n          float open2 = uTurn.w * (1.0 - smoothstep(uTurn.z * uLip.x, uTurn.z, shaped));")
rep("float lip = (br - uTurn.z) / (uTurn.z * 0.5);","float lip = (mix(br, shaped, step(1.5, uLip.w)) - uTurn.z) / (uTurn.z * uLip.z);")
rep("col = mix(col, uGap * 2.0 + uGold * 0.25, open2);","col = mix(col, uGap * 2.0 + uGold * uOpenSky, open2);")
rep("(exp(-lip * lip) * (0.3 + 0.7 * edge) +","(exp(-lip * lip) * uLip.w * (0.3 + 0.7 * edge) +")
rep("    skyMat.uniforms.uGold!.value.set(...(winds > 0 ? wi.lit : po.gold))","    skyMat.uniforms.uGold!.value.set(...(winds > 0 ? wi.lit : po.gold))\n    skyMat.uniforms.uLip!.value.set(...(winds > 0 ? wi.lip : po.lip))\n    skyMat.uniforms.uOpenSky!.value = winds > 0 ? wi.sky : po.sky")
rep("""      const dx = chan.top.x - near.x, dy = chan.top.y - near.y, far = Math.hypot(dx, dy, chan.top.z)
      const reach = BEYOND.tear.high / (chan.top.z / Math.max(far, 1) + 0.14) / Math.max(far, 1)
      skyMat.uniforms.uBoltAt!.value.x = near.x + dx * reach
      skyMat.uniforms.uBoltAt!.value.y = near.y + dy * reach""","""      const dx = chan.top.x - near.x, dy = chan.top.y - near.y, dz = chan.top.z - near.z, far = Math.max(Math.hypot(dx, dy, dz), 1)
      const ux = dx / far, uy = dy / far, uz = dz / far, along = -near.z * uz + Math.sqrt(Math.max(0, near.z * near.z * (uz * uz - 1) + BEYOND.dome * BEYOND.dome))
      const reach = BEYOND.tear.high / (Math.max(0, near.z + along * uz) / BEYOND.dome + 0.14) / BEYOND.dome
      skyMat.uniforms.uBoltAt!.value.x = near.x + ux * along * reach
      skyMat.uniforms.uBoltAt!.value.y = near.y + uy * along * reach""")
open(p,'w').write(s)
