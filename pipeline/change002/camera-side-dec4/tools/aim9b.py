import sys; sys.argv.append('-v')
from aim9 import *
L=lambda on,tall,fov=46,**m: dict(on=on,az=-143,el=12,tall=tall,fov=fov,**m)
import itertools
best=[]
import io, contextlib
for soft in (0.5,0.7,1.0):
  for at in ((600,640),(640,620),(680,600),(720,590)):
    for lift in (60,90,120,150):
      for tall in (380,440,500):
        for fov in (46,30):
          run(f'soft {soft} at {at} lift {lift} tall {tall} fov {fov}',L('mid',tall,fov,at=at,lift=lift,soft=soft),show=())
