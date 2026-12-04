import numpy as np
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
def im(t,f): return Image.open(f'K/{t}-f{f}.png').convert('RGB')
def tile(t,f,w,label):
    a=im(t,f); a=a.resize((w,round(w*540/960)),Image.LANCZOS)
    o=Image.new('RGB',(w,a.height+22),(16,16,16)); o.paste(a,(0,22)); ImageDraw.Draw(o).text((4,2),label,font=F,fill=(235,235,235)); return o
g=8; W=720
top=[tile('zhA',9562,W,'BEFORE: frame 9562, commit 9d78fd1f, draft setting'),tile('zwA',9562,W,'AFTER: frame 9562, scratch: the machine\'s four legs take no band')]
w2=(2*W+g-3*g)//4
bot=[tile('zhA',9563,w2,'BEFORE 9563'),tile('zwA',9563,w2,'AFTER 9563'),tile('zhA',9564,w2,'BEFORE 9564'),tile('zwA',9564,w2,'AFTER 9564')]
S=Image.new('RGB',(2*W+g,top[0].height+g+bot[0].height),(16,16,16)); x=0
for t in top: S.paste(t,(x,0)); x+=t.width+g
x=0
for t in bot: S.paste(t,(x,top[0].height+g)); x+=t.width+g
S.save('sheet-z24a.png'); print(S.size, S.size[0]*S.size[1]/1e6)
# probe of what is still lifted in the two left boxes on 9563
def A(t,f): return np.asarray(im(t,f)).astype(int)
X=A('zwA',9563); N=A('zgN',9563); lift=(X-N).mean(2)>8
L=np.zeros_like(X); L[...,1]=lift*255
box=(0,90,260,540)
a=im('zwA',9563).crop(box).resize((520,900),Image.NEAREST); b=Image.fromarray(np.uint8(L)).crop(box).resize((520,900),Image.NEAREST)
P=Image.new('RGB',(1048,900)); P.paste(a,(0,0)); P.paste(b,(528,0)); P.save('probe-9563left.png')
