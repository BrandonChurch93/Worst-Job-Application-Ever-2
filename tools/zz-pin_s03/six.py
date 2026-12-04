import sys, os
from PIL import Image, ImageChops, ImageStat
d=sys.argv[1]; a=int(sys.argv[2]); b=int(sys.argv[3]); gap=int(sys.argv[4]) if len(sys.argv)>4 else 6
c={}
def im(n):
    if n not in c:
        p=f'{d}/f{n+3516:06d}.png'
        c[n]=Image.open(p).convert('RGB') if os.path.exists(p) else None
    return c[n]
out=[]; low=(999,0)
for n in range(a,b+1):
    A=im(n);B=im(n+gap)
    if A is None or B is None: continue
    v=sum(ImageStat.Stat(ImageChops.difference(A,B)).mean)/3
    out.append(f'{n}:{v:.1f}')
    if v<low[0]: low=(v,n)
print(' '.join(out)); print('least %.1f on %d to %d'%(low[0],low[1],low[1]+gap), ' under 17:', [o for o in out if float(o.split(':')[1])<17])
