def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:80],s.count(a)); open(p,'w').write(s.replace(a,b))
F='src/arena/wounds/furrow.ts'; S='src/arena/wounds/stuff.ts'
rep(F,"  fill: 220, fillAfter: 16,","  fill: 310, fillAfter: 16,")
rep(F,"bow: { frames: 12, reach: 280, near: 30, forward: 260, count: 72,","bow: { frames: 12, reach: 280, near: 14, forward: 260, count: 28,")
rep(F,"chunk: { every: [3, 5], group: 7,","chunk: { every: [3, 5], group: 3,")
rep(F,"wake: { each: 2, size: [8, 92], out: [50, 250], high: [45, 190], air: [0.45, 0.95], late: 3, skip: 0.12 },","""// (The Builder, 4:44 PM MT: fewer and larger, with thickness and a dark underside, three sizes, rising as one wave just behind the head of the beam and falling behind it. Not a cloud of splinters.)
  // sizes: the three sizes of plate, px; share: how many of ten are small, and small or middle.
  wake: { each: 1, size: [8, 92], sizes: [[18, 26], [36, 50], [68, 96]], share: [0.45, 0.82], out: [50, 250], high: [60, 170], air: [0.5, 0.78], late: 3, skip: 0.22 },""")
rep(F,"burst: { pieces: 16,","burst: { pieces: 8,")
rep(F,"span(W.size, h(id, 92) ** 1.9), s.half * (FURROW.shoulder - 1) + span(W.out, h(id, 93) ** 1.5), span(W.high, h(id, 94)), span(W.air, h(id, 95)), 0.14 + 0.16 * h(id, 96),","span(W.sizes[h(id, 92) < W.share[0] ? 0 : h(id, 92) < W.share[1] ? 1 : 2]!, h(id, 98)), s.half * (FURROW.shoulder - 1) + span(W.out, h(id, 93) ** 1.5), span(W.high, h(id, 94)), span(W.air, h(id, 95)), 0.2 + 0.12 * h(id, 96),")
rep(F,"span(B.size, h(j, 40) ** 1.7), span(B.out, h(j, 41))","span(FURROW.wake.sizes[h(j, 40) < 0.45 ? 0 : h(j, 40) < 0.82 ? 1 : 2]!, h(j, 39)), span(B.out, h(j, 41))")
rep(S,"day: { value: new THREE.Vector3(0, 110, 0.88) }","day: { value: new THREE.Vector3(0, 110, 0.94) }")
rep(S,"  // Laid flat by the finishing blast: scorched ground with its cracks, nothing pale, nothing lit.\n","""#ifndef FURROW
  // (The Builder, 4:05 and 4:44 PM MT: a pale floor all over with ONE dark channel.) As the day comes back every hole but the channel reads as a shallow dent in the pale floor: its walls and its bed
  // the floor's own grey, a little darker toward the bed and on the side away from the light, with its grain. The channel alone stays black.
  col = mix( col, vec3( 0.66, 0.645, 0.62 ) * max( uDim, 0.3 ) * ( 0.5 + 0.45 * vS.y ) * ( 1.0 - 0.3 * smoothstep( 0.15, 0.9, vS.x ) ) * ( 0.85 + 0.3 * wNoise( vP * 0.4 ) ), uDay.x * 0.82 );
#endif
  // Laid flat by the finishing blast: scorched ground with its cracks, nothing pale, nothing lit.
""")
