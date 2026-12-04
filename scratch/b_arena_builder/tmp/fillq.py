# usage: fillq.py TAG FRAME NEROOTY : per row of each plume's lower two thirds: the span of px moved over 15 levels and the share of it that is filled
import sys
from PIL import Image
import numpy as np
T,F,RY=sys.argv[1],sys.argv[2],int(sys.argv[3])
J=np.asarray(Image.open(f'/tmp/p197-{F}-Jp.png').convert('RGB')).astype(int); A=np.asarray(Image.open(f'/tmp/p197-{F}-{T}.png').convert('RGB')).astype(int)
m=np.abs(A-J).max(axis=2)>15; lj=J.mean(axis=2); d=A.mean(axis=2)-lj
for name,(y0,y1,x0,x1) in (('north east',(RY-140,RY-4,790,960)),('south east',(330,466,790,960))):
    f=[];w=[]
    for y in range(y0,y1):
        xs=np.where(m[y,x0:x1])[0]
        if len(xs)>3: f.append(len(xs)/(xs.max()-xs.min()+1)); w.append(xs.max()-xs.min()+1)
    f=np.array(f); w=np.array(w); print(f"{F} {T} {name} plume, lower two thirds ({len(f)} rows): filled share mean {100*f.mean():.0f} per cent (tenth of rows under {100*np.percentile(f,10):.0f}); span mean {w.mean():.0f} px, 90th per cent {np.percentile(w,90):.0f}, most {w.max()}")
# the north east plume's upper half over pale ground
mm=np.zeros(m.shape,bool); mm[RY-235:RY-100,790:960]=True
pale=mm&(lj>170); dk=pale&(d<=-30)&(d>=-55); dk2=pale&(d<=-30)
print(f"{F} {T} north east plume's upper half (rows {RY-235} to {RY-100}): over pale ground (join over 170) darker by 30 to 55: {int(dk.sum())} px; darker by 30 or more: {int(dk2.sum())} px; darker by 15 or more: {int((pale&(d<=-15)).sum())} px")
