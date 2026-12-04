p='src/scenes/pinball/kit/lens/views.ts'
s=open(p).read()
a="plateEye: [13.6, APRON_Y - 0.5, 3.5] as V3"
assert a in s; s=s.replace(a,"plateEye: [14.4, APRON_Y - 0.5, 4.2] as V3")
a="""  const down = eased(n, caught - WAKING.come[0], plate - WAKING.come[1])
  const round = eased(n, plate + WAKING.hold, wakingUp(take))
  // it never rests: while it holds the plate it still creeps toward its next place, and from its high place it presses on to the last frame
  const m = Math.max(round, 0.02 * share(n, plate - WAKING.come[1], plate + WAKING.hold))
  return mix3(mix3(mix3(WAKING.topEye, WAKING.plateEye, down), WAKING.cupEye, m), WAKING.lastEye, share(n, wakingUp(take), at(take, 'lane')))
}"""
b="""  const launch = at(take, 'launch')
  const down = wakingDown(take, n)
  const round = wakingRound(take, n)
  // it never rests (T58 A point 2): while it holds the plate it creeps evenly toward its next place, and after the launch it presses on to the last frame
  const m = WAKING.creep * share(n, plate - WAKING.come[1], launch) + (1 - WAKING.creep) * round
  return mix3(mix3(mix3(WAKING.topEye, WAKING.plateEye, down), WAKING.cupEye, m), WAKING.lastEye, share(n, launch, at(take, 'lane')))
}"""
assert a in s; s=s.replace(a,b)
a="// the frame by which it has risen: half way from the Street's lamp to Corporate's, so that each bank wakes in the picture\nconst wakingUp = (take: Take): number => (at(take, 'lampStreet') + at(take, 'lampCorporate')) / 2\n"
b="""// the slide from over the gap to over the plate: under way from the scene's first frame (part of it even, so the lens does not stand before the catch)
const wakingDown = (take: Take, n: number): number => {
  const to = at(take, 'lampPlate') - WAKING.come[1]
  return WAKING.even * share(n, at(take, 'in'), to) + (1 - WAKING.even) * eased(n, at(take, 'cupCatch') - WAKING.come[0], to)
}
// THE TURN from straight down to low behind him is DRIVEN BY THE WIND-UP (T58 A point 4): it starts as the plunger begins to draw him back (the hold
// after the plate's lamp) and ends on the launch; the boards wake up the table in the picture while it turns
const wakingRound = (take: Take, n: number): number => eased(n, at(take, 'lampPlate') + WAKING.hold, at(take, 'launch'))
"""
assert a in s; s=s.replace(a,b)
a="  come: [6, 2] as [number, number], hold: 12, follow: 0.45, letGo: 6,"
b="  come: [6, 2] as [number, number], hold: 12, follow: 0.45, letGo: 6, even: 0.35, creep: 0.12,"
assert a in s; s=s.replace(a,b)
i=s.index("export const waking = (take: Take, n: number): View => {")
j=s.index("\n}\n", i)
blk=s[i:j]
a="""  const down = eased(n, caught - WAKING.come[0], plate - WAKING.come[1])
  const round = eased(n, plate + WAKING.hold, wakingUp(take))
"""
b="""  const down = wakingDown(take, n)
  const round = wakingRound(take, n)
"""
assert a in blk; blk=blk.replace(a,b)
s=s[:i]+blk+s[j:]
open(p,'w').write(s)
