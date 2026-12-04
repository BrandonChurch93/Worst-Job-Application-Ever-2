import sys, io, contextlib, re, copy
import aim9
from aim9 import *
L=lambda on,tall,fov=46,**m: dict(on=on,az=-143,el=12,tall=tall,fov=fov,**m)
T0=dict(aim9.T)
def res(l):
    b=io.StringIO()
    with contextlib.redirect_stdout(b): run('x',l,RR=70,show=())
    m=re.search(r'least edge room (-?\d+) on (\d+); least stump gap (-?\d+) on (\d+)',b.getvalue()); return f"room {m[1]} ({m[2]}) stump {m[3]} ({m[4]})"
for name,l in (('T1',L('mid',360,at=(240,560),lift=100,soft=0.6)),('T2',L('mid',400,at=(200,520),lift=100,soft=0.6)),('T4 .6 160,500 l100 t400',L('mid',400,at=(160,500),lift=100,soft=0.6)),('T5 .5 200,520 l110 t420',L('mid',420,at=(200,520),lift=110,soft=0.5))):
    for dx,dy,dh in ((0,0,0),(-30,0,0),(30,0,0),(0,-30,0),(0,30,0),(0,0,30),(0,0,-30)):
        aim9.T.clear(); aim9.T.update({f:(x+dx,y+dy,max(0,h+dh)) for f,(x,y,h) in T0.items()})
        print(name,(dx,dy,dh),res(l))
