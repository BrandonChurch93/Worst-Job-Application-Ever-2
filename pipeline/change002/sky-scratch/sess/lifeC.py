import sys
root=sys.argv[1]
p=root+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
rep("      // The strike of FALL lands behind a near column of smoke. taper: its width at the cloud and at its end, as shares of the bolt's width; forks: its branches' width, the same way; through: it is drawn once more over the smoke's thin top, whole above the second of these shares of its height and gone below the first.\n      { cue: 'FALL', after: 0, big: true, to: ['pillar.1', [1140, 300], [770, 285], [1215, 825]], taper: [2.25, 0.75], forks: 1.5, through: [0.33, 0.65] },\n",
"      // The strike of FALL falls four frames after the cut to the boss's fall, beside a near column of smoke. taper: its width at the cloud and at its end, as shares of the bolt's width; forks: its branches' width, the same way; through: it is drawn once more over the smoke's thin top, whole above the second of these shares of its height and gone below the first. life: it dies while it burns: on each frame it is lit its brightness (glow) and its width (wide) as shares, the frame from which its last branch is gone (lost), and the shares of `through` on its first frames, before the settled ones; again: the same for the frames of its second flash; cloud: its light on the cloud begins at this share of the patch's strength and is whole at that one, so the lit patch has no hard rim; ball: the share of the landed flash it keeps.\n      { cue: 'FALL', after: 4, big: true, to: ['pillar.1', [1140, 300], [770, 285], [1215, 825]], taper: [2.25, 0.75], forks: 1.5, through: [0.33, 0.65], life: { glow: [1, 0.7, 0.5], wide: [1, 0.8, 0.62], lost: 2, through: [[0.08, 0.3], [0.2, 0.5]], again: { glow: [1, 0.5], wide: [1, 0.6], through: [[0.2, 0.5]] }, cloud: [0.15, 0.7], ball: 0 } },\n")
rep("uFlared: { value: 0 },","uFlared: { value: 0 }, uPatchEdge: { value: new THREE.Vector2(-1, 0) },")
rep("uniform vec4 uLit; uniform float uFlared;","uniform vec4 uLit; uniform float uFlared; uniform vec2 uPatchEdge;")
rep("          col += patchLit * mix(min(1.0, max(0.0, ${BEYOND.deck.most.toFixed(2)} - max(col.r, max(col.g, col.b))) / max(patchLit.b, 0.001)), 1.0, uFlared);",
    "          col += patchLit * mix(min(1.0, max(0.0, ${BEYOND.deck.most.toFixed(2)} - max(col.r, max(col.g, col.b))) / max(patchLit.b, 0.001)) * smoothstep(uPatchEdge.x, uPatchEdge.y, pr), 1.0, uFlared);")
rep("  const strike = (key: number, ex: number, ey: number, ez: number, turn: number, high: number): void => {\n","  const strike = (key: number, ex: number, ey: number, ez: number, turn: number, high: number, thin = 1, lost = 0): void => {\n")
rep("const wide = (i: number): number => b.wide * (taper[0]!","const wide = (i: number): number => thin * b.wide * (taper[0]!")
rep("    for (const fork of path.forks) for (let i = 1,","    for (const fork of path.forks.slice(0, path.forks.length - lost)) for (let i = 1,")
rep("fat * b.wide * (","thin * fat * b.wide * (",2)
rep("    const glows = age < bo.full ? 1 : age >= bo.again[0] && age < bo.lives ? bo.again[1] : 0\n",
"""    const fell = bo.at[called.n], life = fell && 'life' in fell ? fell.life : null, second = age - bo.again[0]
    const lifeOf = <T,>(first: readonly T[], again: readonly T[]): T | undefined => (age < bo.full ? first[age] : second >= 0 ? again[second] : undefined)
    const glows = (age < bo.full ? 1 : age >= bo.again[0] && age < bo.lives ? bo.again[1] : 0) * ((life ? lifeOf(life.glow, life.again.glow) : undefined) ?? 1)
""")
rep("      if (down) strike(called.n, fx, fy, called.z, called.turn, called.high)\n","      if (down) strike(called.n, fx, fy, called.z, called.turn, called.high, (life ? lifeOf(life.wide, life.again.wide) : undefined) ?? 1, life && age >= life.lost && age < bo.full ? 1 : 0)\n")
rep("    if (through !== null) throughAt.set(called.z + (called.high - called.z) * through[0], called.z + (called.high - called.z) * through[1])\n",
"""    const thru = through === null ? null : ((life ? lifeOf<readonly [number, number]>(life.through, life.again.through) : undefined) ?? through)
    if (thru !== null) throughAt.set(called.z + (called.high - called.z) * thru[0], called.z + (called.high - called.z) * thru[1])
    skyMat.uniforms.uPatchEdge!.value.set(life && !flared ? life.cloud[0] : -1, life && !flared ? life.cloud[1] : 0)
""")
rep("lands ? bo.landed[1] * glows :","lands ? bo.landed[1] * glows * (life ? life.ball : 1) :")
open(p,'w').write(s)
