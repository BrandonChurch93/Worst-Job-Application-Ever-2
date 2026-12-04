R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'; G='src/pages/step3/pinfx.ts'
sub(C, "bloomLevel: 0, pool: 0.3, trail: [1.1, 2.2] }", "bloomLevel: 0, pool: 0.3, trail: [1.1, 2.2], few: 0.3, tall: 0.45, slim: 0.8, edge: 0.2 }")
sub(C, "so the ball does not stand in a black patch with a cut edge.\n", "so the ball does not stand in a black patch with a cut edge. And the fire on the standing ball is single tongues, not one mass: only `few` of the tongues that stay on the ball are drawn there, each `tall` taller and `slim` as wide, with an edge `edge` hard, so three to five of them stand free against the dark behind.\n")
# the burst's clock starts on a film frame
sub(G, "    const age = time - w[0]! + (w[6] ? WORKS.slack : 0)\n", "    // A ball's burst is bright for whole film frames: its clock starts on the film frame nearest the event, so it never lies half in a third frame.\n    const age = time - (w[6] ? Math.round(w[0]! * 60) / 60 : w[0]!) + (w[6] ? WORKS.slack : 0)\n")
sub(G, "        const age = time - w[0]! + WORKS.slack\n        if (age < 0 || age * 60 >= WORKS.burst[0]!) continue", "        const age = time - Math.round(w[0]! * 60) / 60 + WORKS.slack\n        if (age < 0 || age * 60 >= WORKS.burst[0]!) continue")
# fewer, taller tongues at the stand
sub(L, "      const crown = chance(i, ball * 97 + 12) < FIRE.crown\n", "      const crown = chance(i, ball * 97 + 12) < FIRE.crown\n      // On the standing ball only a few of the tongues that stay on it are drawn, so each stands free.\n      if (crown && held > 0 && chance(i, ball * 97 + 23) < held * (1 - CALM.few)) continue\n")
sub(L, "    const fast = Math.min(1, went / FIRE.fast) * quiet\n", "    const held = ball === 0 ? (ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0) : 0\n    const fast = Math.min(1, went / FIRE.fast) * quiet\n")
sub(L, "* (crown ? 1 + FIRE.crownFast * fast : 1)\n", "* (crown ? (1 + FIRE.crownFast * fast) * (1 + CALM.tall * held) : 1)\n")
sub(L, "    a = smoothstep(0.0, mix(mix(0.5, 0.36, smoothstep(0.2, 0.8, vFore)) + 0.45 * far, 0.2, cm * uEdge), dens);", "    a = smoothstep(0.0, mix(mix(mix(0.5, 0.36, smoothstep(0.2, 0.8, vFore)) + 0.45 * far, 0.2, cm * uEdge), ${CALM.edge.toFixed(2)}, uStand * (1.0 - steel) * (1.0 - cm)), dens);")
