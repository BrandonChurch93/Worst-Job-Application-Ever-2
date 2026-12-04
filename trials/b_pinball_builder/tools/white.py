import sys,glob,numpy as np
from PIL import Image
out=[]
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
    fr=round(float(f.split('ab-')[1][:-4])*60+4758)
    a=np.asarray(Image.open(f).convert('RGB').resize((180,101),Image.LANCZOS)).astype(int)
    out.append('%d:%d'%(fr,int((a.min(axis=2)>225).sum())))
print('white px a 180 tile:',' '.join(out))
