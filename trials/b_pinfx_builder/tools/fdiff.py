# floor check: ON beside OFF. usage: fdiff.py onFolder offFolder frame [out.png]
import sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd
P='/home/user/workspace/pin741/out/work/pinfx/'
on,off,f=sys.argv[1],sys.argv[2],sys.argv[3]
A=np.asarray(Image.open(P+f'{on}/{f}.png').convert('RGB'),float); B=np.asarray(Image.open(P+f'{off}/{f}.png').convert('RGB'),float)
k=A.shape[1]/1920
d=A-B; m=np.abs(d).max(2)
fire=(m>40)&(A[...,0]>150)&(A[...,0]-A[...,2]>60)
fire=nd.binary_opening(fire,iterations=1)
dist=nd.distance_transform_edt(~fire)/k
out=dist>150
n=out.sum(); bad=(m>15)&out
print(f, 'fire px %d  outside-150 px %d  of them over 15 levels: %d (%.2f in 100)  mean diff outside r %+.1f g %+.1f b %+.1f  worst 99.9th %.0f'%(fire.sum(), n, bad.sum(), 100*bad.sum()/n, d[out][:,0].mean(), d[out][:,1].mean(), d[out][:,2].mean(), np.percentile(m[out],99.9)))
if len(sys.argv)>4:
    im=np.zeros(A.shape,'uint8'); im[...]=(A*0.35).astype('uint8')
    im[bad]=(255,0,255); im[fire]=(255,160,0)
    Image.fromarray(im).save(sys.argv[4])
