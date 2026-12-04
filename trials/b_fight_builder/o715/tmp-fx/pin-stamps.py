p='/home/user/workspace/wja-scratch/c8/fight-wt/tests/c8s-fight-stamps.test.ts'; s=open(p).read()
old="    expect(at(9439).map((v) => Math.round(v))).toEqual([627, 430, 38])\n"
new="""    // His height above the ground under him, not above the page's flat floor: the slabs lie at other heights on other trees (wiring MEASURED 42 for 38 on
    // a4eee659, 9:34 PM MT; his height less the ground is 57 on both).
    expect(at(9439).slice(0, 2).map((v) => Math.round(v))).toEqual([627, 430])
    expect(at(9439)[2] - fightPoseIn(9439)!.ground).toBeCloseTo(57, 1)
"""
assert s.count(old)==1; open(p,'w').write(s.replace(old,new))
