import sys
f=sys.argv[1]+'/src/table/pinfx.ts'; s=open(f).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a)); s=s.replace(a,b)
rep("the heart is yellow, narrow and low (`crownHeart`: its half width in the flame's own, and how far up the flame it reaches), and it starts above the foot, so the feet and the tongues that lick over the rim are red-orange.","the heart is a yellow core in the flame's lower half, palest by the glass (`crownHeart`: its half width in the flame's own, and how far up the flame it reaches), the body's heat falls from root to tip (`crownFall`: from where to where along the flame), so three tones can be told apart in every tongue: yellow, orange, and a deep red tip and edge. A tip breaks into two or three loose licks (`crownLick`: how strongly, from where to where along the flame, and how fine the licks are across and along it) and thins to see-through (`crownThin`: by how much, and from where).")
rep("`clusters` handfuls of `each`, thrown up from the top of the ball in one direction `fan` radians wide,","`clusters` handfuls of `each`, thrown up from the height of the flame tips (`from`, in balls over the ball's middle) in one direction `fan` radians wide,")
open(f,'w').write(s)
