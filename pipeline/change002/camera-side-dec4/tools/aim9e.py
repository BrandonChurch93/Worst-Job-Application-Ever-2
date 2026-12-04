import sys, io, contextlib, re
from aim9 import *
L=lambda on,tall,fov=46,**m: dict(on=on,az=-143,el=12,tall=tall,fov=fov,**m)
out=[]
for soft in (0.5,0.6,0.7,0.8):
  for ax in range(240,641,40):
    for ay in (560,600,640,680):
      for lift in (40,70,100):
        for tall in (360,400,440,480,520):
          b=io.StringIO()
          with contextlib.redirect_stdout(b): run('x',L('mid',tall,at=(ax,ay),lift=lift,soft=soft),RR=70,show=())
          m=re.search(r'least edge room (-?\d+) on (\d+); least stump gap (-?\d+) on (\d+)',b.getvalue())
          out.append((int(m[1]),int(m[3]),soft,ax,ay,lift,tall,m[2],m[4]))
ok=[r for r in out if r[0]>=70 and r[1]>=50]
ok.sort(key=lambda r:(r[6],-r[1]))
print(len(ok))
for r in ok[:25]: print(r)
