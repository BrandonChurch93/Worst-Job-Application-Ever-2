p='/tmp/s-slow/src/pages/step3/moves.ts'; s=open(p).read()
a="// A move that goes round: the lens keeps to the place it looks at and swings round it the short way, its distance out and its height over that place each going evenly from the first to the last, where a plain move goes straight from place to place."
assert s.count(a)==1
s=s.replace(a,a+" A move with `round` goes so. `ease`: the share of the move's way that goes by the smooth ease, the rest at an even pace; without it the whole move is eased. `slack`: the share by which the swing turns faster than even at the share `lead` of the move and slower half the move later. `bow` and `sag`: how much further out and how much lower the lens is at the middle of the move, in page pixels.")
open(p,'w').write(s)
p='/tmp/s-slow/src/pages/step3/views.ts'; s=open(p).read()
i=s.index('\nexport const VIEWS = {'); head=s[:i]
assert head.rstrip().endswith('.') or True
line=head.split('\n')[-1]
add=" `coil` is where the lens stands, over the garage's spiral ramp, when the film that slows the ball's first run down it cuts to that run: given as `low` is; the move of `street-coil` swings it round the coil from there."
s=head+add+s[i:]
open(p,'w').write(s)
