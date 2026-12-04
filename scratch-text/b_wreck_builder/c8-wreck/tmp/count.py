import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
def counts(rgb):
    a=rgb.astype(float); L=a@[0.299,0.587,0.114]
    # dark ground: lightness under 110, not orange, not near white
    sat=a.max(2)-a.min(2)
    dark=(L<115)&~((a[...,0]>150)&(sat>90))
    out={}
    for name,spread in (('std',None),('range',None)):
        if name=='std':
            m=nd.uniform_filter(L,9); m2=nd.uniform_filter(L*L,9); sp=np.sqrt(np.maximum(0,m2-m*m))
        else:
            sp=nd.maximum_filter(L,9)-nd.minimum_filter(L,9)
        out['grain '+name]=round(float(np.median(sp[dark])),1)
    for w in (9,15):
        med=nd.median_filter(L,w)
        out[f'lines vs median{w}']=round(100*float(((L<med-14)&dark).sum())/max(1,dark.sum()),1)
        mean=nd.uniform_filter(L,w)
        out[f'lines vs mean{w}']=round(100*float(((L<mean-14)&dark).sum())/max(1,dark.sum()),1)
    out['dark share']=round(100*dark.mean(),1)
    return out
if __name__=='__main__':
    im=np.asarray(Image.open(sys.argv[1]).convert('RGB'))
    if im.shape[0]==1572:
        for i,n in enumerate(('as it stands','mended','approved')): print(n, counts(im[i*524+24:(i+1)*524]))
    else: print(counts(im))
