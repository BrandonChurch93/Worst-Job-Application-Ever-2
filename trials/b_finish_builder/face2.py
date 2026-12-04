import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def face(path, seed, save=None):
    a=np.asarray(Image.open(path).convert('RGB')).astype(float)
    lum=a.mean(axis=2); sat=a.max(axis=2)-a.min(axis=2)
    ok=(lum>105)&(sat<45)
    core=ndi.binary_erosion(ok,iterations=4)
    lab,n=ndi.label(core)
    x,y=seed
    i=lab[y,x]
    if i==0:
        # nearest labelled pixel within 20 px
        win=lab[y-20:y+21,x-20:x+21]; v=win[win>0]
        if v.size==0: return None
        i=np.bincount(v).argmax()
    m=ndi.binary_dilation(lab==i,iterations=4)&ok
    ys,xs=np.where(m)
    if save:
        b=a.copy(); b[m]=b[m]*0.5+np.array([255,0,255])*0.5
        Image.fromarray(b.astype('uint8')).crop((max(0,xs.min()-60),max(0,ys.min()-60),xs.max()+60,ys.max()+60)).save(save)
    return round(float(lum[m].mean()),1), int(m.sum()), (int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max()))
if __name__=='__main__':
    args=sys.argv[1:]
    for k in range(0,len(args),3):
        print(args[k].split('/')[-1], face(args[k],(int(args[k+1]),int(args[k+2])), '/tmp/mask-'+args[k].split('/')[-1]))
