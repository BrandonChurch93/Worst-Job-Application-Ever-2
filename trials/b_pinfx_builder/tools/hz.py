import sys
from PIL import Image
import numpy as np
def L(p):
    a=np.asarray(Image.open(p).convert('RGB').resize((960,540),Image.LANCZOS)).astype(float); return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
for d in sys.argv[1:]:
    out=[d]
    for f in (6606,6610,6636):
        try:
            l=L('d15/out/work/pinfx/%s/%d.png'%(d,f)); out.append('%d cut %.1f glare %d all>235 %d'%(f,l[20:300,60:620].mean(),int((l[240:360,520:720]>235).sum()),int((l>235).sum())))
        except Exception as e: out.append('%d -'%f)
    print(' | '.join(out))
