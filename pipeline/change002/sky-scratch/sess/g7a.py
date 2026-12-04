import os, json, numpy as np
from PIL import Image
G='/tmp/sess/G6p/'
# boxes of the three phrases at 1920x1080 with the lower edge at 1044 (kept list x and width, height 62)
PH=[('But then',8518,8545,874.0,171.9),('they remember',8546,8589,831.6,256.8),('their student loans.',8590,8664,806.3,307.3)]
Y0,Y1=982,1044; M=8
worst=None; n=0; hits=0; near=(9999,None)
for words,a,b,x,w in PH:
    for f in range(a,b+1):
        p=G+f'cover-{f}.png'
        if not os.path.exists(p): print('missing',f); continue
        C=np.asarray(Image.open(p).convert('L'))>0
        n+=1
        k=C.shape[1]/1920
        x0=int(np.floor((x-M)*k)); x1=int(np.ceil((x+w+M)*k)); y0=int(np.floor((Y0-M)*k)); y1=min(C.shape[0],int(np.ceil((Y1+M)*k)))
        c=int(C[y0:y1,x0:x1].sum())
        ys,xs=np.nonzero(C)
        if len(xs):
            dx=np.maximum(0,np.maximum(x0-xs,xs-(x1-1))); dy=np.maximum(0,np.maximum(y0-ys,ys-(y1-1))); d=float(np.hypot(dx,dy).min())/k
            if d<near[0]: near=(d,f)
            if f in (a,b) or f%20==0: print(f,words,'arrow x',int(xs.min()/k),int(xs.max()/k),'y',int(ys.min()/k),int(ys.max()/k),'px',len(xs),'in box+8:',c,'nearest',round(d,1))
        else:
            if f in (a,b) or f%20==0: print(f,words,'no arrow pixel in the picture')
        if c:
            hits+=1
            if worst is None or c>worst[0]: worst=(c,f)
print('frames',n,'frames with an arrow pixel in the box plus',M,'px:',hits,'worst',worst,'nearest arrow to box plus 8 px, in px of 1920:',near)
