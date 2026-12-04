import sys
r=sys.argv[1]
def rep(p,a,b):
    s=open(r+p).read(); assert s.count(a)==1, a; open(r+p,'w').write(s.replace(a,b))
L="{ on: 'arrow', at: [272, 524], lift: 18, az: -100, el: 60, tall: 104, fov: 24, drop: 0.06, open: 0.6 }"
rep('/src/boss/film/shots.ts',"  row('beaten', CUE.HOLD, CUE.TURN, BEATEN, TIGHT),","  row('beaten', CUE.HOLD, CUE.TURN, "+L+", "+L+"),")
