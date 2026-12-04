import sys
from PIL import Image
import numpy as np
T=sys.argv[1]
def I(t,f): return Image.open(f'K/{t}-f{f}.png').convert('RGB')
im=Image.new('RGB',(1440,760),(18,18,18))
for i,f in enumerate((9562,9563)):
    im.paste(I(T,f).crop((560,0,860,110)).resize((600,220),Image.LANCZOS),(0,i*230))
    im.paste(I('zdN',f).crop((560,0,860,110)).resize((600,220),Image.LANCZOS),(610,i*230))
for i,f in enumerate((9562,9563,9564)):
    im.paste(I(T,f).crop((700,150,820,240)).resize((300,225),Image.NEAREST),(i*300,470))
im.paste(I(T,9562).resize((480,270),Image.LANCZOS),(960,470))
im.save('probe-z20a.png')
for f in (9562,9563,9564):
    a=np.asarray(I(T,f)).astype(int); b=np.asarray(I('zdN',f)).astype(int); h=np.asarray(I('ykN',f)).astype(int)
    d=(a-np.asarray(I('zfN' if False else T,9564)).astype(int))
    ys,xs=np.where(a[185:240,700:820].min(2)>=235)
    print(f,'near-white px (>=235) rows 185..240:',len(ys), 'x',(int(xs.min())+700,int(xs.max())+700) if len(xs) else None,'y',(int(ys.min())+185,int(ys.max())+185) if len(ys) else None)
    al=a.mean(2)
    for y in (10,25,40): print('   row',y,[int(al[y,x]) for x in range(600,770,12)])
