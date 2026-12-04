import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); b=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int)
d=np.abs(a-b).max(2); m=d>12
lab,n=nd.label(m,structure=np.ones((3,3)))
luma=(0.299*a[:,:,0]+0.587*a[:,:,1]+0.114*a[:,:,2]); mean=a.mean(2); mx=a.max(2)
out=[]
for i in range(1,n+1):
    yy,xx=np.where(lab==i)
    if len(xx)<60: continue
    out.append((len(xx),int(xx.min()),int(xx.max()),int(yy.min()),int(yy.max()),round(float(np.median(luma[yy,xx])),1),round(float(np.median(mean[yy,xx])),1),int(np.median(mx[yy,xx]))))
print(sys.argv[1],'px over 12:',int(m.sum()),'areas of 60 px or more:',len(out))
for o in sorted(out,key=lambda o:-o[5]): print('  px',o[0],'box',o[1:5],'w',o[2]-o[1]+1,'h',o[4]-o[3]+1,'median luma',o[5],'mean',o[6],'max',o[7])
