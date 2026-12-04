from PIL import Image
import numpy as np
from scipy import ndimage
import sys
new=sys.argv[1]
print('frame | arrow px | button px | new vs pushed on arrow: px>3, px>12 | on button: px>3 | bolt core px (brighter by >40 and every channel over 235) | nearest bolt px to arrow, px | bolt px within 60 px of arrow')
for f in range(9558,9567):
    P=np.asarray(Image.open(f'K/jp-f{f}.png').convert('RGB')).astype(int)
    N=np.asarray(Image.open(f'K/{new}-f{f}.png').convert('RGB')).astype(int)
    M=np.asarray(Image.open(f'K/jm-f{f}.png').convert('RGB')).astype(int)
    dm=np.abs(M-P).max(2)>8
    green=(M[:,:,1]>M[:,:,0]+30)&(M[:,:,1]>M[:,:,2]+30)
    pink=(M[:,:,0]>M[:,:,1]+30)&(M[:,:,2]>M[:,:,1]+30)&(np.abs(M[:,:,0]-M[:,:,2])<40)
    button=dm&green; arrow=dm&pink
    d=np.abs(N-P).max(2)
    up=(N-P).max(2)
    bolt=(up>40)&(N.min(2)>235)
    near=''
    if arrow.any():
        dist=ndimage.distance_transform_edt(~arrow)
        near=f'{dist[bolt].min():.0f}' if bolt.any() else 'no bolt px'
        within=int((bolt&(dist<=60)).sum())
    else: within=0; near='no arrow px'
    ring=(dist<=60)&~arrow if arrow.any() else arrow
    print(f, int(arrow.sum()), int(button.sum()), int((d[arrow]>3).sum()), int((d[arrow]>12).sum()), int((d[button]>3).sum()), int(bolt.sum()), near, within, '| px within 60 of arrow that differ >3, >12:', int((d[ring]>3).sum()), int((d[ring]>12).sum()))
