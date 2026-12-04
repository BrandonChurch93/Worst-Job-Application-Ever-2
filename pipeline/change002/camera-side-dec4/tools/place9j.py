import sys, subprocess
X,Y,AZ=sys.argv[1],sys.argv[2],sys.argv[3]
r=subprocess.run(['python3','/tmp/k1/place9g.py',X,Y]); assert r.returncode==0
def v(name,new):
    r=subprocess.run(['python3','/tmp/k1/var9.py',name,new]); assert r.returncode==0
v('lies',"row('lies', CUE.CRAWL, 8357, { on: 'arrow', lift: 10, az: -104, el: 40, tall: 170, fov: 42, drop: 0.04, open: 2 }, { on: 'arrow', lift: 10.4, az: -98.6, el: 39.4, tall: 168, fov: 42.3, drop: 0.04, open: 1.8 })")
v('lies-near',"row('lies-near', 8357, CUE.HOLD, { on: 'arrow', lift: 10.4, az: -98.6, el: 39.4, tall: 168, fov: 42.3, drop: 0.04, open: 1.8 }, { on: 'arrow', lift: 14, az: -50, el: 34, tall: 150, fov: 45, drop: 0.04, open: 0.15 })")
v('beaten',"row('beaten', CUE.HOLD, CUE.TURN, { on: 'arrow', at: [158, 478], lift: 18, az: -156, el: 36, tall: 140, fov: 38, drop: 0.06, open: 0.6 }, { on: 'arrow', at: [174, 484], lift: 18, az: -138, el: 27, tall: 112, fov: 38, drop: 0.06, open: 0.6 })")
