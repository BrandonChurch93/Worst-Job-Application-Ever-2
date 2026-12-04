import sys, subprocess
X,Y=sys.argv[1],sys.argv[2]
r=subprocess.run(['python3','/tmp/k1/place9j.py',X,Y,'-130']); assert r.returncode==0
r=subprocess.run(['python3','/tmp/k1/ease9.py']); assert r.returncode==0
def v(name,new):
    r=subprocess.run(['python3','/tmp/k1/var9.py',name,new]); assert r.returncode==0
A="{ on: 'arrow', lift: 10, az: -104, el: 40, tall: 170, fov: 42, drop: 0.04, open: 2"
M="{ on: 'arrow', lift: 10.42, az: -98.33, el: 39.37, tall: 167.8, fov: 42.32, drop: 0.04, open: 1.806"
B="{ on: 'arrow', lift: 14, az: -50, el: 34, tall: 150, fov: 45, drop: 0.04, open: 0.15 }"
v('lies',"row('lies', CUE.CRAWL, 8357, "+A+", ease: [0, 0.201] }, "+M+" })")
v('lies-near',"row('lies-near', 8357, CUE.HOLD, "+M+", ease: [0.201, 1] }, "+B+")")
if len(sys.argv)>3: v('beaten',sys.argv[3])
