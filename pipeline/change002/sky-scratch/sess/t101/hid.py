from PIL import Image
import json, glob, sys
import numpy as np
J='/tmp/cc_j97/'; K='/tmp/sess/K/'
after=json.load(open(J+'pipeline/change002/shell-film-captions-960x540.json'))['captions']
for fr in [int(x) for x in sys.argv[1:]]:
    g=glob.glob(K+f'zm*-f{fr}.png'); im=np.asarray(Image.open(g[0]).convert('RGB')).astype(int); c=[x for x in after if x['first']<=fr<=x['last']][0]
    a=np.asarray(Image.open(J+c['file']).convert('RGBA'))[:,:,3]
    x,y,w,h=c['panel']['box']
    solid=a>=128
    lum=(0.2126*im[:,:,0]+0.7152*im[:,:,1]+0.0722*im[:,:,2])
    # local background: median of the panel's box
    box=lum[int(y):int(y+h)+1,int(x):int(x+w)+1]; med=np.median(box)
    diff=np.abs(lum-med)>25
    hid=diff&solid
    ys,xs=np.nonzero(hid)
    print(fr,c['words'],'box',c['panel']['box'],'median lum',round(float(med)),'px under the panel that differ >25 from it:',int(hid.sum()), ('x %d to %d, y %d to %d'%(xs.min(),xs.max(),ys.min(),ys.max()) if hid.sum() else ''))
