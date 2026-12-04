from PIL import Image, ImageDraw, ImageFont
import numpy as np
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
def im(w,f): return Image.open(f'K/yo{w}-f{f}.png').convert('RGB')
box=(640,0,960,280)
def grid(tiles,name,head):
    W=320*4; H=30+2*(280+24)
    s=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(s)
    d.text((6,6),head,font=F,fill=(235,235,235))
    for i,(w,f,lab) in enumerate(tiles):
        x=(i%4)*320; y=30+(i//4)*304
        s.paste(im(w,f).crop(box),(x,y+24)); d.text((x+4,y+3),lab,font=F,fill=(255,220,120) if w=='A' else (235,235,235))
    s.save(name); print(name,s.size,s.size[0]*s.size[1])
grid([('N',f,f'{f} after') for f in range(9556,9563)]+[('A',9558,'9558 before (head d74a1822)')],'sheet-z10a.png','Draft, scratch. Sky box x 640 to 960, y 0 to 280 of the 960 picture, real size. Film frames 9556 to 9562.')
grid([('N',f,f'{f} after') for f in range(9563,9569)]+[('A',9566,'9566 before (head d74a1822)'),('A',9562,'9562 before (head d74a1822)')],'sheet-z10b.png','Draft, scratch. Sky box x 640 to 960, y 0 to 280 of the 960 picture, real size. Film frames 9563 to 9568.')
s=Image.new('RGB',(960,1080+56),(18,18,18)); d=ImageDraw.Draw(s)
d.text((6,5),'Film frame 9558 whole at 960. BEFORE: head d74a1822',font=F,fill=(255,220,120)); s.paste(im('A',9558),(0,28))
d.text((6,28+540+5),'Film frame 9558 whole at 960. AFTER: draft, scratch',font=F,fill=(235,235,235)); s.paste(im('N',9558),(0,56+540))
s.save('sheet-z10c.png'); print(s.size,s.size[0]*s.size[1])
for f in range(9556,9569):
    a=np.asarray(im('A',f)).astype(int); n=np.asarray(im('N',f)).astype(int)
    df=np.abs(a-n).max(2); out=df.copy(); out[0:280,640:960]=0
    def bright(x): 
        b=(x.min(2)>=235); return int(b.sum()), int(b.any(1).sum())
    top=lambda x: tuple(int(round(v)) for v in x[0:40,640:960].reshape(-1,3).mean(0))
    print(f,'differ',int((df>0).sum()),'over20',int((df>20).sum()),'outside box',int((out>0).sum()),'bright px,rows before',bright(a),'after',bright(n),'boxtop before',top(a),'after',top(n),'mean before %.2f after %.2f'%(a.mean(),n.mean()))
