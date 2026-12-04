from PIL import Image
import numpy as np
K='keep/%s/frame-%06d-hd-draft.png'
def lip(a,guess,win=60):
    sat=(a.max(axis=2).astype(int)-a.min(axis=2).astype(int))
    grey=(sat<22)&(a.min(axis=2)>150)
    cand=[]
    for x in range(1040,1150,3):
        for y in range(max(0,guess-win),min(1050,guess+win)):
            if grey[y:y+24,x].all() and not grey[y-1,x]:
                cand.append(y); break
    return int(np.median(cand)) if len(cand)>6 else None
if __name__=='__main__':
    import sys
    g=int(sys.argv[2])
    for f in map(int,sys.argv[3:]):
        a=np.asarray(Image.open(K%(sys.argv[1],f)).convert('RGB'))
        r=lip(a,g); print(f,r)
        if r: g=r
