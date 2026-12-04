import sys, os, zlib, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
D=sys.argv[1]; OUT=sys.argv[2]; WHICH=sys.argv[3]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
PAN={3:Image.open('/tmp/cc_j97/out/work/captions-l3/025-decision.letter.0-3.png').convert('RGBA'),4:Image.open('/tmp/cc_j97/out/work/captions-l3/026-decision.letter.0-4.png').convert('RGBA')}
BOX={3:(412.2,100.5,135.6,31.5),4:(393.8,100.5,172.4,31.5)}
def words(f):
    a=np.asarray(Image.open(f'{D}/f{f}.png').convert('RGB')).astype(np.int16); m=a.mean(2); ch=a.max(2)-a.min(2)
    dark=(m<105)&(ch<=60); col=ch>60
    lab,n=nd.label(dark,structure=np.ones((3,3))); keep=np.zeros(n+1,bool); sizes=nd.sum(dark,lab,range(1,n+1))
    for k,sl in enumerate(nd.find_objects(lab)):
        hh=sl[0].stop-sl[0].start; ww=sl[1].stop-sl[1].start
        keep[k+1]=not (max(hh,ww)>=60 and sizes[k]/(hh*ww)<0.25)
    him=np.zeros((540,960),bool); p=f'{D}/c{f}.z'
    if os.path.exists(p): him=np.frombuffer(zlib.decompress(open(p,'rb').read()),np.uint8).reshape(540,960)>0
    return keep[lab]|col|him
def measure(f,ph,dx,dy):
    x,y,w,h=BOX[ph]; x+=dx; y+=dy
    W=words(f); x0=int(np.floor(x)); x1=int(np.ceil(x+w)); y0=int(np.floor(y)); y1=int(np.ceil(y+h))
    u=int(W[y0:y1,x0:x1].sum())
    B=np.ones((540,960),bool); B[y0:y1,x0:x1]=False
    d=nd.distance_transform_edt(B); d2=np.where(W&B,d,1e9); i=np.unravel_index(d2.argmin(),d2.shape)
    return u,float(d2[i]),(int(i[1]),int(i[0])),(x0,y0,x1,y1)
CAND={'before':{3:(0,0),4:(0,0)},'a':{3:(0,0),4:(-49,0)},'b':{3:(-24,0),4:(-24,0)}}[WHICH]
if __name__=='__main__':
    head=sys.argv[4]; sub=sys.argv[5]; sub2=sys.argv[6]
    fr=[13642,13648,13664,13680,13700,13718]
    TW,TH,LH,HH=480,270,26,74
    S=Image.new('RGB',(3*TW,HH+2*(TH+LH)),(250,250,248)); dr=ImageDraw.Draw(S)
    dr.text((8,6),head,font=FB,fill=(0,0,0)); dr.text((8,30),sub,font=F,fill=(40,40,40)); dr.text((8,50),sub2,font=F,fill=(40,40,40))
    for i,f in enumerate(fr):
        ph=3 if f<=13642 else 4; dx,dy=CAND[ph]
        Q=Image.new('RGBA',(960,540),(0,0,0,0)); Q.paste(PAN[ph],(dx,dy))
        im=Image.alpha_composite(Image.open(f'{D}/f{f}.png').convert('RGBA'),Q).convert('RGB')
        u,dn,pt,bx=measure(f,ph,dx,dy)
        d2=ImageDraw.Draw(im)
        if u==0:
            cx=min(max(pt[0],bx[0]),bx[2]); cy=min(max(pt[1],bx[1]),bx[3]); d2.line([cx,cy,pt[0],pt[1]],fill=(230,0,160),width=2); d2.ellipse([pt[0]-4,pt[1]-4,pt[0]+4,pt[1]+4],outline=(230,0,160),width=2)
        im=im.resize((TW,TH),Image.LANCZOS)
        X=(i%3)*TW; Y=HH+(i//3)*(TH+LH); S.paste(im,(X,Y))
        name='phrase 3' if ph==3 else 'last phrase'
        lab=f'played {f}, {name}: ' + (f'ON page words, {u} px under the panel' if u else f'nearest thing {dn:.0f} px (ringed)')
        dr.text((X+6,Y+TH+5),lab,font=F,fill=(170,0,0) if u else (0,0,0))
        print(f,ph,u,round(dn,1),pt)
    S.save(OUT); print(S.size,S.size[0]*S.size[1]/1e6)
