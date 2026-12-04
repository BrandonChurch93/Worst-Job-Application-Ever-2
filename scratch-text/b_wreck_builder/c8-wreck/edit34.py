def rep(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(a[:80],s.count(a)); open(p,'w').write(s.replace(a,b))
F='src/arena/wounds/furrow.ts'; T='tests/c8-wounds-furrow.test.ts'
rep(F,"  front: { speed: 22, deep: 14 },","  // (MEASURED: the low lens looks from 9864 to 9928 and sees about the first 300 px of the cut past the button. At 14 px a frame the front crosses that stretch in about 22 frames and reaches the far wall at about 9914.)\n  front: { speed: 14, deep: 14 },")
rep(F,"share: [0.45, 0.82], out: [50, 250], high: [60, 170], air: [0.4, 0.62], late: 3, skip: 0.22 },","share: [0.25, 0.65], out: [50, 250], high: [60, 170], air: [0.3, 0.4], late: 2, skip: 0.22 },")
# a crest: the small fly highest, the large rise least; one flight time for all, so the plates in the air stand as one arch behind the front
rep(F,"span(W.high, h(id, 94))","span(W.high, cls === 2 ? 0.3 * h(id, 94) : cls === 1 ? 0.25 + 0.4 * h(id, 94) : 0.55 + 0.45 * h(id, 94))")
# the bow wave past the button rises at the front too and falls as soon
rep(F,"high: [70, 220], air: [0.5, 0.9] },","high: [70, 220], air: [0.5, 0.9], airFar: [0.32, 0.45] },")
# chunks while the front runs: from the stretch just behind it
rep(F,"    const far = furrowFar().filter((s) => tornAt(s) <= f && s.open > 0.6)","    // (While the front runs, from the stretch just behind it: they belong to the wave. Once it has reached the far wall, from all along the cut.)\n    const torn = furrowFar().filter((s) => tornAt(s) <= f && s.open > 0.6)\n    const fresh = torn.filter((s) => tornAt(s) >= f - 16)\n    const far = fresh.length ? fresh : torn")
rep(T,"    expect(tornAt(last)).toBeLessThanOrEqual(CUE.FIRE + 62)","    // (Re-seated 5:40 PM MT, the Builder: the speed is mine to tune. MEASURED: the low lens looks until 9928, FIRE + 90.)\n    expect(tornAt(last)).toBeLessThanOrEqual(CUE.FIRE + 90)")
rep(T,"the front reaches the far wall between 9880 and 9900, so","the front reaches the far wall between 9880 and 9928, so")
rep(F,"s, side, s.born, span(FURROW.wake.sizes[h(j, 40) < 0.45 ? 0 : h(j, 40) < 0.82 ? 1 : 2]!, h(j, 39)), span(B.out, h(j, 41)), span(B.high, h(j, 42)), span(B.air, h(j, 43)),","s, side, Math.min(tornAt(s), far[0]!.born + B.frames), span(FURROW.wake.sizes[h(j, 40) < 0.45 ? 0 : h(j, 40) < 0.82 ? 1 : 2]!, h(j, 39)), span(B.out, h(j, 41)), span(B.high, h(j, 42)), span(B.airFar, h(j, 43)),")
