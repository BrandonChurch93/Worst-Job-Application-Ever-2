import sys
from PIL import Image
import numpy as np
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
def L(d,f): return np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
dirs=sys.argv[1].split(','); frames=[int(x) for x in sys.argv[2].split(',')]
for d in dirs:
    rows={}
    for f in frames:
        try: a=L(d,f)
        except FileNotFoundError: continue
        red=(a[:,:,0]>140)&(a[:,:,0]>1.6*a[:,:,2])
        bx=(476,324,665,392) if f<10200 else (572,351,745,406)
        red[max(0,bx[1]-12):bx[3]+13,max(0,bx[0]-12):bx[2]+13]=False
        vein=(a[:,:,0]>170)&(a[:,:,0]>1.6*a[:,:,1]); vein[max(0,bx[1]-12):bx[3]+13,max(0,bx[0]-12):bx[2]+13]=False
        rows[f]=(red[440:536,400:761].sum(),red[180:441,760:960].sum(),vein[230:431,400:761].sum())
    if not rows: continue
    print(d)
    for f,(lo,ea,ve) in rows.items(): print('  %d low strip %5d east %5d veins %4d'%(f,lo,ea,ve))
    if 10250 in rows and 10370 in rows: print('  10370 of 10250, in 100: low %.0f east %.0f veins %.0f'%tuple(100*rows[10370][i]/max(1,rows[10250][i]) for i in range(3)))
