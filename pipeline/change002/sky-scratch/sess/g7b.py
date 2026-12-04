import sys, numpy as np
from PIL import Image, ImageDraw
G='/tmp/sess/G6p/'
PH=[('But then',8518,8545,874.0,171.9),('they remember',8546,8589,831.6,256.8),('their student loans.',8590,8664,806.3,307.3)]
def ph(f):
    for w,a,b,x,ww in PH:
        if a<=f<=b: return x,ww
def whole(fs,out,cols=3,k=0.66):
    ims=[]
    for f in fs:
        im=Image.open(G+f'frame-{f}.png').convert('RGB'); d=ImageDraw.Draw(im)
        x,w=ph(f); d.rectangle([(x-8)/2,(982-8)/2,(x+w+8)/2,(1044+8)/2],outline=(255,0,255))
        im=im.resize((int(960*k),int(540*k)),Image.LANCZOS); ImageDraw.Draw(im).text((4,4),str(f),fill=(255,255,0)); ims.append(im)
    W,H=ims[0].size; rows=(len(ims)+cols-1)//cols
    S=Image.new('RGB',(W*cols,H*rows))
    for i,im in enumerate(ims): S.paste(im,((i%cols)*W,(i//cols)*H))
    S.save(out); print(out,S.size)
def crops(fs,out,cols=3,k=2):
    ims=[]
    for f in fs:
        im=Image.open(G+f'frame-{f}.png').convert('RGB')
        c=im.crop((330,455,630,540)).resize((300*k,85*k),Image.LANCZOS); d=ImageDraw.Draw(c)
        x,w=ph(f); d.rectangle([((x-8)/2-330)*k,((982-8)/2-455)*k,((x+w+8)/2-330)*k,((1044+8)/2-455)*k],outline=(255,0,255))
        d.text((4,4),str(f),fill=(255,255,0)); ims.append(c)
    W,H=ims[0].size; rows=(len(ims)+cols-1)//cols
    S=Image.new('RGB',(W*cols,H*rows))
    for i,im in enumerate(ims): S.paste(im,((i%cols)*W,(i//cols)*H))
    S.save(out); print(out,S.size)
whole([8518,8546,8575,8590,8630,8664],'/tmp/sess/G7/w1.png')
crops(list(range(8518,8665,7)),'/tmp/sess/G7/c1.png')
