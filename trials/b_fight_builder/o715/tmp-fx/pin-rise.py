p='/home/user/workspace/wja-scratch/c8/fight-wt/tests/c8s-fight-keys.test.ts'; s=open(p).read()
old="    expect(fightPlaceIn(landed)!.map((v) => Math.round(v))).toEqual([463, 590, 42])\n"
new="""    // His height is pinned above the ground under him, not above the page's flat floor: the slabs lie at other heights on other trees (wiring MEASURED 44 for
    // 42 on a4eee659, 9:34 PM MT; his height less the ground is 40.5 on both).
    expect(fightPlaceIn(landed)!.slice(0, 2).map((v) => Math.round(v))).toEqual([463, 590])
    expect(fightPlaceIn(landed)![2] - fightPoseIn(landed)!.ground).toBeCloseTo(40.5, 1)
"""
assert s.count(old)==1; open(p,'w').write(s.replace(old,new))
