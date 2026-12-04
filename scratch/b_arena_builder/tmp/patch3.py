p='src/arena/afterblast.ts'; s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (s.count(a), a[:70])
    s=s.replace(a,b)
rep("""    { along: 230, across: 47, tall: 470, wide: 135, far: 200 },
    { along: 310, across: -40, tall: 430, wide: 125, far: 185 },
    { along: -262, across: 0, tall: 390, wide: 105, far: 90, brief: true },
    { along: -150, across: 0, tall: 300, wide: 85, far: 70, brief: true }
  ] as readonly { along: number; across: number; tall: number; wide: number; far: number; brief?: boolean }[],
  wind: [0.465, -0.885] as readonly [number, number],""","""    { along: 255, across: -45, tall: 470, wide: 135, wind: [210, -30] },
    { along: 150, across: 92, tall: 345, wide: 110, wind: [150, -22] },
    { along: 360, across: -25, tall: 430, wide: 125, wind: [185, -28] },
    { along: -262, across: 0, tall: 390, wide: 105, wind: [90, -14], brief: true },
    { along: -150, across: 0, tall: 300, wide: 85, wind: [70, -10], brief: true }
  ] as readonly { along: number; across: number; tall: number; wide: number; wind: readonly [number, number]; brief?: boolean }[],
  wind: [0.99, -0.14] as readonly [number, number],""")
rep("      tall: c.tall, wide: c.wide, wind: [AFTER.wind[0] * c.far, AFTER.wind[1] * c.far] as const, seed: rnd(seed, 470, i), brief: !!c.brief","      tall: c.tall, wide: c.wide, wind: c.wind, seed: rnd(seed, 470, i), brief: !!c.brief")
rep("""// `wind`: the way the wind carries all smoke on the page (a unit of page px; up the page and to the right, as the wreck helper's
// column leans, so that the room has one wind). A column's top is carried `far` px by it.
""","""// `wind`: the way the low smoke drifts on the page (a unit of page px): the way the columns' tops are carried.
""")
open(p,'w').write(s)
