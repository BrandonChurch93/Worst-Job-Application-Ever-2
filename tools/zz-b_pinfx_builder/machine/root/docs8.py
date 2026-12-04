p='/home/user/workspace/repo/src/table/pinfx.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a[:60]
    s=s.replace(a,b)
rep("is seen through its glass at `heroBehind` of its strength.\nexport const FIRE = {",
"is seen through its glass at `heroBehind` of its strength.\n// On a clear ball at rest the fire stands `restTall` of its moving height (about 1.2 ball widths over the ball), behind and round it. `steelClear` of a steel ball's own disc is kept free of its flames, so the ball reads through its fire. `corona` is how far (in ball radii from its middle) the clear ball's own white-gold corona of flame reaches at most: torn by noise, mostly above the ball, with gaps, drawn in the film only while the ball burns. `steelRim` is the strength of the orange rim a burning steel ball wears in the blackout.\nexport const FIRE = {")
rep("At `out` all go out in one beat: a gust runs from where the ball went at `gust` balls a second, each fire lasts `die` seconds once it reaches it.\n",
"At `out` all go out in one beat: a gust runs from where the ball went at `gust` balls a second, each fire lasts `die` seconds once it reaches it. Seen from above the tongues lie flat, so there they lean `lean` toward the lens and a bed of glowing roof `bed` of the roof across, `bedPower` strong, lies under them.\n")
rep("burn `hot` hotter, `rise` seconds in.\n",
"burn `hot` hotter, `rise` seconds in. Its light on the table is `light` times the fire's and reaches `reach` times as far, its pool on the floor `pool` times as far.\n")
rep("its flash lights the table by `light`.\n",
"its flash lights the table by `light`. At `gone` no stars are drawn (the pinball scene's own burst is the burst there): `embers` embers leave the place instead, thrown `emberOut` sideways and `emberUp` upward, falling at `emberFall`, living `emberLife` seconds, `emberWide` across and drawn `emberLong` seconds of their speed long, so they arc, fall and die.\n")
open(p,'w').write(s)
