import sys, subprocess
X,Y,AZ=sys.argv[1],sys.argv[2],sys.argv[3]
r=subprocess.run(['python3','/tmp/k1/place9g.py',X,Y]); assert r.returncode==0
def v(name,new):
    r=subprocess.run(['python3','/tmp/k1/var9.py',name,new]); assert r.returncode==0
v('lies',"row('lies', CUE.CRAWL, 8357, { on: 'arrow', lift: 10, az: -104, el: 36, tall: 178, fov: 42, drop: 0.03, open: 2 }, { on: 'arrow', lift: 10, az: -104, el: 36, tall: 166, fov: 42, drop: 0.03, open: 2 })")
v('beaten',"row('beaten', CUE.HOLD, CUE.TURN, { ...BEATEN, az: %s, el: 28, open: 0.6 }, { ...BEATEN, az: %s, el: 26, tall: 104, open: 0.6 })" % (AZ,AZ))
