import sys, numpy as np
from PIL import Image
on=np.asarray(Image.open(sys.argv[1]).convert('RGB'),int); off=np.asarray(Image.open(sys.argv[2]).convert('RGB'),int)
cx,cy,r=514,294,104
yy,xx=np.mgrid[0:540,0:960]; ins=((xx-cx)**2+(yy-cy)**2)<(0.93*r)**2
dark=ins&(off.sum(2)<450)   # a dark body behind the glass (the steel ball seen through is mid grey: take all that is not bright)
dr=(on-off)[...,0]
print('inside glass px',ins.sum(),'not bright in OFF',dark.sum())
print('red over OFF on those: median %d, 90th %d, largest %d; px over +20: %d'%(np.median(dr[dark]),np.percentile(dr[dark],90),dr[dark].max(),(dr[dark]>20).sum()))
ys,xs=np.nonzero(dark&(dr>20))
if len(xs): print('box of over +20: x %d-%d y %d-%d'%(xs.min(),xs.max(),ys.min(),ys.max()),'mean on',on[dark&(dr>20)].mean(0).round(),'off',off[dark&(dr>20)].mean(0).round())
