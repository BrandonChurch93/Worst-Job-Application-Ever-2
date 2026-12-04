# usage: dust.py <dir> ; the foot dust alone on 11672 (with against the same draw with the foot dust off), and a look picture
import sys
from PIL import Image
import numpy as np
D=sys.argv[1]
def L(n): return np.asarray(Image.open(f'{D}/{n}').convert('RGB')).astype(int)
t=L('f11672-t2.png'); o=L('f11672-nofoot.png'); b=L('f11672-base.png'); d=np.abs(t-o).max(axis=2); s=t.sum(axis=2)-o.sum(axis=2)
ys,xs=np.nonzero(d>=8)
print('foot dust on 11672: by 8:',int((d>=8).sum()),'by 24:',int((d>=24).sum()),'box',(int(xs.min()),int(xs.max()),int(ys.min()),int(ys.max())),'paler',int(((d>=8)&(s>0)).sum()),'darker',int(((d>=8)&(s<0)).sum()))
for nm,(x0,y0,x1,y1) in {'sky':(0,0,359,119),'his':(0,240,265,539),'cap':(560,310,775,395),'word':(616,346,704,377),'hull above row 405':(425,200,900,404),'gun cols':(745,0,865,539),'left end':(266,300,424,460),'right end':(866,300,959,460)}.items():
    c=d[y0:y1+1,x0:x1+1]>=8; yy=np.nonzero(c.any(axis=1))[0]
    print(' ',nm,int(c.sum()), 'rows', (int(yy.min())+y0,int(yy.max())+y0) if len(yy) else None)
m=d>=24
if m.any(): print('dust mean with',t[m].mean(axis=0).round(),'without',o[m].mean(axis=0).round(), 'columns', int((d>=8).any(axis=0).sum()))
d2=np.abs(t-b).max(axis=2)
for nm,(x0,x1) in {'right':(866,959),'left':(266,430),'gun':(745,865)}.items():
    yy=np.nonzero((d2>=8)[:, x0:x1+1].any(axis=1))[0]; print(nm,'top row of mine',int(yy.min()) if len(yy) else None, 'px by 24', int((d2>=24)[:,x0:x1+1].sum()))
ims=[Image.open(f'{D}/f11672-{k}.png').convert('RGB') for k in ('t2','nofoot')]
W=Image.new('RGB',(1200,1000))
for i,im in enumerate(ims):
    W.paste(im.crop((260,330,560,480)).resize((600,300),Image.NEAREST),(0,300*i))
    W.paste(im.crop((660,300,960,480)).resize((500,300),Image.NEAREST),(600,300*i))
    W.paste(im.resize((320,180),Image.LANCZOS),(600*i,620)); W.paste(im.crop((400,380,700,480)).resize((600,200),Image.NEAREST),(600*i,800))
W.save('/tmp/wreck-r2/look-dust.png')
