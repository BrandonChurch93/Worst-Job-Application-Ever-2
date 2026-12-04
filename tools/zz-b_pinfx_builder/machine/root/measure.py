import sys, json
from PIL import Image
import numpy as np
def run(png, js, label):
    im=Image.open(png).convert('RGB'); a=np.asarray(im).astype(float)
    j=json.load(open(js)); k=im.size[0]/1920
    cx,cy,r=j['ballX']*k,j['ballY']*k,j['ballScreenPx']*k/2
    mx=a.max(axis=2); mn=a.min(axis=2)
    Y=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
    yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]
    d=np.hypot(xx-cx,yy-cy)
    inner=d<r*0.6
    # the arrow: the pale, grey-white pixels inside the ball (low colour, upper half of the inner disc's brightness)
    sat=(mx-mn)
    thr=np.percentile(Y[inner],65)
    arrow=inner&(Y>=thr)&(sat<40)
    rim=(d>r*0.86)&(d<r*0.99)
    def s(m): return 'n %d, mean luma %.0f, median %.0f, max channel %.0f, share over 235 %.3f'%(m.sum(),Y[m].mean(),np.median(Y[m]),mx[m].max(),(mx[m]>235).mean())
    print(label,'ball at %.0f,%.0f r %.0f'%(cx,cy,r))
    print('  arrow face:',s(arrow))
    print('  rim band  :',s(rim))
    fl=(d>r)&(d<r*2.2)&(yy<cy)
    print('  flame behind (1..2.2 r, above):',s(fl), 'p99 luma %.0f'%np.percentile(Y[fl],99))
    for name,(bx,by) in {'burst right':(1536,775),'burst left':(856,715)}.items():
        m=np.hypot(xx-bx*k,yy-by*k)<110*k
        print('  %s:'%name,s(m),'p99 luma %.0f'%np.percentile(Y[m],99))
run(sys.argv[1],sys.argv[2],sys.argv[3])
