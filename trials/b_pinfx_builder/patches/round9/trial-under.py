# The Builder's trial (4:08 PM MT, point 3): on 6551 to 6554 the flame under the ball dies faster, gone by 6553. Consts only. usage: trial-under.py TREE on|off
import sys
tree,way=sys.argv[1:3]
p=tree+'/src/table/pinfx.ts'; s=open(p).read()
pairs=(("turn: 9","turn: 6"),("shrink: [2, 0.72, 0.75]","shrink: [0, 0.6, 0.75]"))
for a,b in pairs:
    if way=='off': a,b=b,a
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
open(p,'w').write(s)
