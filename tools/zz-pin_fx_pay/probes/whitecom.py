import sys
p=sys.argv[1]
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:80],s.count(a))
    s=s.replace(a,b)
rep("""// The white that opens from the blow (flash with `fill`): how far the round of white has run when it is whole, in half heights of the picture (half
// way there it is a round of white about as high as the picture, soft to the corners; whole, it is the whole frame); how much white it adds (enough to be white); `rim`:""",
"""// The white that opens from the blow (flash with `fill`). THE WHITE IS NEVER A CARD (rulings T117 A 4, T118 Q5: on no frame of the drain or the
// pipe a mean over 190 of 255 or a share near white over 0.60): `most`: how far the round of white has run when it is whole, in half heights of
// the picture, times its torn edge; it grows to that by like steps of the caller's `fill` (`grow`: 1 evenly) and whole it is STILL the torn round
// burst, never the whole frame (the gold flash keeps the whole frame). `own`, `wane`: once he is far from the mouth it burst from (over the cut,
// in the pipe) what is left of it stands round HIM, that share of `most`, and that much smaller each frame; `tail`: the opening along his fire
// (how narrow at its end against his glass, how torn, how soft its edge); how much white it adds (enough to be white); `rim`:""")
rep("""`fill`: THE WHITE THAT OPENS FROM THE BLOW (ruling T64 d): the frames after the blow at which the white
 *  lies over the whole frame (it grows out of the blow's place till then, then holds, all white, as long as `life` says: give `life` the frames from
 *  the blow to the cut; with `fill: 0` it is over the whole frame on the blow's own frame; with `gold` it is gold, not white); `fade`: the frames after `life` over which that white dies away, so that the picture after the cut opens out of it too (0
 *  without it). The flash is open where he is: at the blow's place without `ball`, where his ball is with it. It is light only. */""",
"""`fill`: THE WHITE THAT OPENS FROM THE BLOW (ruling T64 d): the frames after the blow at which the white
 *  is whole (it grows out of the blow's place till then, then holds as long as `life` says: give `life` the frames from the blow to the cut).
 *  Whole, the white is a torn round burst at its largest reach and NEVER the whole frame (rulings T117 A 4, T118 Q5); with `gold` it is gold, not
 *  white, and over the whole frame when whole (`fill: 0`: on the blow's own frame); `fade`: the frames after `life` over which it dies away (0
 *  without it); `tail` (optional, with `ball`): the place his fire ends, so that the white is open along his fire as well as at his glass
 *  (ruling T115 g: up to the cut and no further; without it nothing changes). The flash is open where he is: at the blow's place without
 *  `ball`, where his ball is with it. It is light only. */""")
open(p,'w').write(s)
