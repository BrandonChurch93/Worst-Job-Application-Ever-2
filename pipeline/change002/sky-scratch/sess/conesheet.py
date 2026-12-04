from PIL import Image, ImageDraw, ImageFont
import numpy as np, sys
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
frames=(10166,10250,10310)
rows=[(t,l) for t,l in zip(sys.argv[2::2],sys.argv[3::2])]
ref=sys.argv[1]
TW,TH=480,240
W=1440; H=len(rows)*(TH+20)
s=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(s)
for c,f in enumerate(frames):
    a=np.asarray(Image.open(f'K/{rows[0][0]}-f{f}.png').convert('RGB')).astype(int); o=np.asarray(Image.open(f'K/{ref}-f{f}.png').convert('RGB')).astype(int)
    df=np.abs(a-o).max(axis=2)
    m=(df>(10 if f>10200 else 5))&(o.min(axis=2)<100)&(o[...,0]>140)
    med=np.median(o[m],axis=0)
    m=m&(np.abs(o-med).max(axis=2)<=20)
    ys,xs=np.nonzero(m); cx=int(xs.mean()); cy=int(ys.mean())
    box=(cx-TW//2,cy-TH//2,cx+TW//2,cy+TH//2)
    for r,(tag,lab) in enumerate(rows):
        im=Image.open(f'K/{tag}-f{f}.png').convert('RGB')
        mean=tuple(round(float(v),1) for v in np.asarray(im).astype(float)[m].mean(axis=0))
        s.paste(im.crop(box),(c*TW,r*(TH+20)+20))
        d.text((c*TW+5,r*(TH+20)+3),f'{f}  {lab}  plain face mean {mean}',font=font,fill=(235,235,235))
        print(f,tag,lab,'plain face mean',mean,'px',int(m.sum()))
s.save(sys.argv[-1] if sys.argv[-1].endswith('.png') else 'send/r27-cone-face.png'); print(s.size, s.size[0]*s.size[1]/1e6)
