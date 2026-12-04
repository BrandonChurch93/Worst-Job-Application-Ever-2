import json, re, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 10)
FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 10)
F12=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 12)
def words(im):
    a=np.asarray(im.convert('RGB')).astype(float)
    return (0.299*a[:,:,0]+0.587*a[:,:,1]+0.114*a[:,:,2])<150
def measure(capf, cleanf, t, b):
    cap=Image.open(capf).convert('RGB'); clean=Image.open(cleanf).convert('RGB')
    k=words(clean); H,W=k.shape
    A=np.asarray(cap).astype(int); C=np.asarray(clean).astype(int)
    T=int(round(t)); B=int(round(b)); df=(np.abs(A-C).sum(axis=2)>25)[T+3:B-3,:]
    cols=np.nonzero(df.mean(axis=0)>0.5)[0]
    l,r=int(cols[0]),int(cols[-1])+1
    above=[y for y in range(T-1,-1,-1) if k[y,l:r].any()]
    below=[y for y in range(B,H) if k[y,l:r].any()]
    inside=[y for y in range(T,B) if k[y,l:r].any()]
    ga=(t-above[0]-1) if above else None; gb=(below[0]-b) if below else None
    return cap, dict(l=l,r=r,t=t,b=b,above=ga,below=gb,inside=(inside[0],inside[-1]) if inside else None)
G12='/tmp/sess/G12/'; G13='/tmp/sess/G13/'
order=[(s,w) for s in ('1920x1080','960x540') for w in ('top','half','foot')]
beforeY={'top':(918,980),'half':(918,980),'foot':(633,695)}
tiles=[]
for s,w in order:
    f=1 if s=='1920x1080' else 0.5
    t,b=beforeY[w]; capf=G12+('1920x1080-foot-try0.png' if (s,w)==('1920x1080','foot') else f'{s}-{w}-cap.png')
    tiles.append(('before',s,w)+measure(capf, G12+f'{s}-{w}-clean.png', t*f, b*f))
for s,w in order:
    f=1 if s=='1920x1080' else 0.5
    tiles.append(('after',s,w)+measure(G13+f'{s}-{w}-cap0.png', G13+f'{s}-{w}-clean.png', 982*f, 1044*f))
TW=344; LH=38
def tile(S,d,cx,cy,im,head,l2,l3,box=None):
    W,H=im.size; f=TW/W
    sm=im.resize((TW,int(H*f)), Image.LANCZOS)
    if box:
        dd=ImageDraw.Draw(sm); dd.rectangle([box[0]*f-2,box[1]*f-2,box[2]*f+2,box[3]*f+2], outline=(220,0,0), width=1)
    d.rectangle([cx,cy,cx+TW-1,cy+LH-1], fill=(40,40,40))
    d.text((cx+3,cy+1), head, font=FB, fill=(255,255,255)); d.text((cx+3,cy+13), l2, font=F, fill=(255,255,255)); d.text((cx+3,cy+25), l3, font=F, fill=(255,255,255))
    S.paste(sm,(cx,cy+LH))
S=Image.new('RGB',(7*(TW+4),2*(194+LH)+2),(250,250,250)); d=ImageDraw.Draw(S)
print('when size place | panel x | panel y | words above px | words below px | words under the panel')
for i,(when,s,w,im,m) in enumerate(tiles):
    row=0 if when=='before' else 1; col=i%6
    fa='none' if m['above'] is None else f"{m['above']:.0f}"; fb='none' if m['below'] is None else f"{m['below']:.0f}"
    fi='none' if not m['inside'] else f"y {m['inside'][0]} to {m['inside'][1]}"
    print(when,s,w,'|',m['l'],m['r'],'|',m['t'],m['b'],'|',fa,'|',fb,'|',fi)
    tile(S,d,col*(TW+4),row*(194+LH+2),im,f"{when.upper()} {s} {w}",f"panel x {m['l']} to {m['r']}, y {m['t']:.0f} to {m['b']:.0f}",f"words above {fa} px, below {fb} px, under: {fi}",(m['l'],m['t'],m['r'],m['b']))
for row,(n,txt,box,l3) in enumerate((('line1','FILM line 1, frame 108 (as now, unchanged)',(790.8,982,1129.3,1044),'the strip words y 1036 to 1053 are under the panel'),('line9','FILM line 9, frame 11190 (as now, unchanged)',(799.8,982,1120.2,1044),'the page is in its turn; strip words above end at 970'))):
    tile(S,d,6*(TW+4),row*(194+LH+2),Image.open(G13+f'film-{n}.png'),txt,f'panel x {box[0]:.0f} to {box[2]:.0f}, y 982 to 1044',l3,box)
print(S.size,S.size[0]*S.size[1]); S.save(G13+'order-g13-tiles.png')
# detail sheet: real-size crops of the after pictures and the film
rows=[('AFTER 1920x1080 top, real size, x 560 to 1360, y 860 to 1080',G13+'1920x1080-top-cap0.png',(560,860,1360,1080)),
      ('AFTER 1920x1080 foot, real size, x 560 to 1360, y 860 to 1080',G13+'1920x1080-foot-cap0.png',(560,860,1360,1080)),
      ('FILM line 1 (frame 108, as now), real size, x 560 to 1360, y 860 to 1080',G13+'film-line1.png',(560,860,1360,1080)),
      ('FILM line 9 (frame 11190, as now), real size, x 560 to 1360, y 860 to 1080',G13+'film-line9.png',(560,860,1360,1080))]
D=Image.new('RGB',(812,4*238+128),(250,250,250)); dd=ImageDraw.Draw(D); y=0
for txt,f,c in rows:
    dd.rectangle([0,y,812,y+17], fill=(40,40,40)); dd.text((4,y+2),txt,font=F12,fill=(255,255,255)); D.paste(Image.open(f).convert('RGB').crop(c),(6,y+18)); y+=238
dd.rectangle([0,y,812,y+17], fill=(40,40,40)); dd.text((4,y+2),'AFTER 960x540 top (left) and foot (right), real size, x 280 to 680, y 430 to 540',font=F12,fill=(255,255,255))
D.paste(Image.open(G13+'960x540-top-cap0.png').convert('RGB').crop((280,430,680,540)),(4,y+18)); D.paste(Image.open(G13+'960x540-foot-cap0.png').convert('RGB').crop((280,430,680,540)),(408,y+18))
print(D.size,D.size[0]*D.size[1]); D.save(G13+'order-g13-detail.png')
