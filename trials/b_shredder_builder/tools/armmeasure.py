# usage: armmeasure.py <with dir> <without dir> first last : at 960, per frame, drop pixels (difference 30 or more) and how many lie on his arms (level under 60 without) or on his white (level over 240 without)
import sys
from PIL import Image
import numpy as np
W,O,a0,a1=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
tot=arm=white=0; bad=[]
for f in range(a0,a1+1):
    try:
        a=np.asarray(Image.open('%s/frame-%06d-preview-draft.png'%(W,f)).convert('L')).astype(int)
    except FileNotFoundError: continue
    b=np.asarray(Image.open('%s/frame-%06d-preview-draft.png'%(O,f)).convert('L')).astype(int)
    m=np.abs(a-b)>=30
    n=int(m.sum()); na=int((m&(b<60)).sum()); nw=int((m&(b>240)).sum())
    tot+=n; arm+=na; white+=nw
    if na or nw: bad.append((f,n,na,nw))
print('frames',a0,a1,'drop pixels',tot,'on arms',arm,'on white',white)
for x in bad: print('   %d: drop %d, on arm %d, on white %d'%x)
