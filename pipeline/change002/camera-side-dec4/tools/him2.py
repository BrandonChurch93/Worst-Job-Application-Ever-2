import sys, numpy as np
from PIL import Image
from scipy import ndimage
def him2(a):
    a=a.astype(int); s=a.shape[1]/1920
    warm=a[:,:,0]-a[:,:,2]; L=a.mean(2)
    fl=np.median(a[int(500*s):int(560*s),int(60*s):int(160*s)].reshape(-1,3),axis=0); fw=fl[0]-fl[2]
    white=(a.min(axis=2)>170)&((a.max(axis=2)-a.min(axis=2))<60)
    lab,n=ndimage.label(white); sizes=ndimage.sum(white,lab,range(1,n+1)); core=lab==(int(np.argmax(sizes))+1)
    cand=(warm>fw+11)|core
    cand=ndimage.binary_opening(cand,iterations=max(1,int(2*s)))|core
    lab2,n2=ndimage.label(cand); ids=np.unique(lab2[core]); ids=ids[ids>0]
    return np.isin(lab2,ids), (fl,fw)
if __name__=='__main__':
    tiles=[]
    for arg in sys.argv[1:]:
        im=Image.open(arg).convert('RGB'); a=np.asarray(im); m,(fl,fw)=him2(a); yy,xx=np.nonzero(m); s=1920/a.shape[1]
        print(arg,'floor',fl,'L/R/T/B at 1920: %d %d %d %d'%(xx.min()*s,(a.shape[1]-1-xx.max())*s,yy.min()*s,(a.shape[0]-1-yy.max())*s))
        o=a.copy(); e=m&~ndimage.binary_erosion(m,iterations=2); o[e]=(255,0,255); tiles.append(Image.fromarray(o).resize((640,360)))
    S=Image.new('RGB',(1280,360*((len(tiles)+1)//2)))
    for i,t in enumerate(tiles): S.paste(t,((i%2)*640,(i//2)*360))
    S.save('v-him2.png')
