import sys
from aim9 import *
L=lambda on,tall,fov=46,**m: dict(on=on,az=-143,el=12,tall=tall,fov=fov,**m)
import re, io, contextlib
out=[]
for soft in (0.4,0.5,0.6):
  for at in ((560,620),(600,640),(600,600),(640,620),(640,660),(680,600)):
    for lift in (40,60,80,100):
      for tall in (440,500,560):
        for fov in (46,34):
          b=io.StringIO()
          with contextlib.redirect_stdout(b): run(f'soft {soft} at {at} lift {lift} tall {tall} fov {fov}',L('mid',tall,fov,at=at,lift=lift,soft=soft),show=())
          l=b.getvalue(); m=re.search(r'least edge room (-?\d+) on (\d+); least stump gap (-?\d+) on (\d+)',l)
          out.append((int(m[1]),int(m[3]),l.split(':')[0],m[2],m[4]))
out.sort(key=lambda r:-(min(r[0],120)+2*min(r[1],60)))
for r in out[:16]: print(r)
