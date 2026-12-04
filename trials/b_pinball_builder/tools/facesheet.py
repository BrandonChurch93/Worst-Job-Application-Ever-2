import json,numpy as np
from PIL import Image,ImageDraw
d=json.load(open('/tmp/scan-discs.json')); m=json.load(open('/tmp/face2.json'))
fs=[6132,6549,6659,6909,7009,7019]; T=232; top=34
S=Image.new('RGB',(len(fs)*T,top+2*(T+30)),(18,18,18)); dr=ImageDraw.Draw(S)
dr.text((6,4),'Arrow face, brightest pixel. Crops round the clear ball from whole frames at preview size (960 wide), DRAFT setting, measuring merge of the effects head 9f266b80 on 8bfaecd3.',fill=(255,255,255))
dr.text((6,18),'Row 1: the crop, green circle = the measured disc (0.6 of the ball). Row 2: same crop, magenta = all three channels over 235, yellow = one or two channels over 235.',fill=(255,255,255))
for i,f in enumerate(fs):
    im=Image.open('/tmp/scan/scan-%.2f.png'%((f-4758)/60)).convert('RGB'); s=im.width/1920
    x,y,r=d[str(f)][1]; x*=s;y*=s;r*=s; h=r*1.25; k=T/(2*h)
    c=im.crop((int(x-h),int(y-h),int(x+h),int(y+h))).resize((T,T),Image.NEAREST)
    a=np.asarray(c).copy(); mn=a.min(axis=2); mx=a.max(axis=2)
    b=a.copy(); b[mx>235]=(255,230,0); b[mn>235]=(255,0,255)
    q=m[str(f)]
    for row,pic in enumerate([c,Image.fromarray(b)]):
        ox,oy=i*T,top+row*(T+30)
        S.paste(pic,(ox,oy+30))
        dr.text((ox+4,oy+2),'frame %d  ball %d px  crop x%.1f'%(f,q['diam'],k),fill=(255,255,255))
        dr.text((ox+4,oy+15),('preview draft, plain' if row==0 else 'white %d  any %d  of %d px'%(q['white'],q['any'],q['n'])),fill=(200,220,255))
        if row==0: dr.ellipse((ox+T/2-0.6*r*k,oy+30+T/2-0.6*r*k,ox+T/2+0.6*r*k,oy+30+T/2+0.6*r*k),outline=(0,255,0))
S.save('/tmp/face-sheet.png'); print(S.size,S.size[0]*S.size[1]/1e6)
