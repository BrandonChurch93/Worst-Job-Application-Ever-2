import sys, subprocess, math
X,Y,AZ=sys.argv[1],sys.argv[2],float(sys.argv[3])
r=subprocess.run(['python3','/tmp/k1/place9j.py',X,Y,'-130']); assert r.returncode==0
r=subprocess.run(['python3','/tmp/k1/ease9.py']); assert r.returncode==0
def v(name,new):
    r=subprocess.run(['python3','/tmp/k1/var9.py',name,new]); assert r.returncode==0
u=0.201; k=u*u*(3-2*u)
a=dict(lift=10,az=-104,el=40,tall=170,fov=42,open=2); b=dict(lift=14,az=AZ,el=34,tall=150,fov=45,open=0.15)
m={q:round(a[q]+(b[q]-a[q])*k,3) for q in a}; m['tall']=round(math.exp(math.log(170)+(math.log(150)-math.log(170))*k),2)
L=lambda d,e='': "{ on: 'arrow', lift: %s, az: %s, el: %s, tall: %s, fov: %s, drop: 0.04, open: %s%s }"%(d['lift'],d['az'],d['el'],d['tall'],d['fov'],d['open'],e)
v('lies',"row('lies', CUE.CRAWL, 8357, "+L(a,', ease: [0, 0.201]')+", "+L(m)+")")
v('lies-near',"row('lies-near', 8357, CUE.HOLD, "+L(m,', ease: [0.201, 1]')+", "+L(b)+")")
if len(sys.argv)>4: v('beaten',sys.argv[4])
print(L(m))
