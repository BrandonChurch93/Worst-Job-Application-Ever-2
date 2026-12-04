p='src/arena/afterblast.ts'
s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (a[:60], s.count(a))
    s=s.replace(a,b)
rep("""    { along: 200, across: -35, tall: 420, wide: 135, wind: [210, -30] },
    { along: 150, across: 92, tall: 340, wide: 110, wind: [150, -22] },
    { along: 310, across: -40, tall: 380, wide: 125, wind: [185, -28] },
    { along: 380, across: 60, tall: 300, wide: 100, wind: [130, -18] }
""","""    { along: 200, across: -35, tall: 470, wide: 135, wind: [210, -30] },
    { along: 150, across: 92, tall: 345, wide: 110, wind: [150, -22] },
    { along: -200, across: -152, tall: 390, wide: 105, wind: [80, -12] },
    { along: 310, across: -40, tall: 430, wide: 125, wind: [185, -28] },
    { along: 380, across: 60, tall: 300, wide: 100, wind: [130, -18] }
""")
rep("""// Every column stands beyond the button along the blast's line, on the side away from the arrow: on his side his own box would
// cut it as he walks, and up the page the words would.""","""// A column stands beyond the button along the blast's line, on the side away from the arrow, or on the channel's upper bank at
// least `bank` px up the page from the line he walks on and left of the words: nearer his line his own box would cut it as he
// walks, and straight up the page from the button the words would.""")
rep("footOff: 44,","footOff: 44, bank: 130,")
open(p,'w').write(s)
p='tests/c8s-arena-after.test.ts'
s=open(p).read()
a="""      // Beyond the button along the blast's line, which runs from him to it: on his side his box would cut it as he walks.
      expect((c.x - KEEP.button.x) * s.ux + (c.y - KEEP.button.y) * s.uy).toBeGreaterThan(SIZE.button.w / 2)
"""
assert a in s
s=s.replace(a,"""      // Beyond the button along the blast's line, which runs from him to it, or on the channel's upper bank well up the page from
      // the line he walks on: nearer that line his box would cut it as he walks.
      const along = (c.x - KEEP.button.x) * s.ux + (c.y - KEEP.button.y) * s.uy, across = -(c.x - KEEP.button.x) * s.uy + (c.y - KEEP.button.y) * s.ux
      if (along <= SIZE.button.w / 2) expect(across, `foot (${c.x}, ${c.y})`).toBeLessThanOrEqual(-AFTER.bank)
""")
open(p,'w').write(s)
