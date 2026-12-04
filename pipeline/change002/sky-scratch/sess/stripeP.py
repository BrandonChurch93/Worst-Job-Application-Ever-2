import sys
r=sys.argv[1]
def rep(p,a,b):
    s=open(r+p).read(); assert s.count(a)==1, a; open(r+p,'w').write(s.replace(a,b))
W="((globalThis as { __cone?: string }).__cone ?? '')"
rep('/src/boss/film/shots.ts',"  row('beaten', CUE.HOLD, CUE.TURN, BEATEN, TIGHT),","  row('beaten', CUE.HOLD, CUE.TURN, { on: 'arrow', at: [198.3, 518.3], lift: 18, az: -100, el: 60, tall: 104, fov: 24, drop: 0.06, open: 0.6 }, { on: 'arrow', at: [196.7, 514.2], lift: 18, az: -100, el: 60, tall: 52, fov: 24, drop: 0.06, open: 0.6 }),")
rep('/src/arena/roomlight.ts',"  const dim = roomDimNow(), k = roomLightNow()\n  room.light = dim","  const dim = "+W+".includes('xd1') ? 1 : roomDimNow(), k = "+W+".includes('xt0') ? 0 : roomLightNow()\n  room.light = dim")
rep('/src/arena/roomlight.ts',"shadowTall.value = frame === null ? 0 : roomTall(frame)","shadowTall.value = "+W+".includes('tall0') ? 0 : frame === null ? 0 : roomTall(frame)")
