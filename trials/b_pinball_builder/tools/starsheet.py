import json,numpy as np
from PIL import Image,ImageDraw
d=json.load(open('/tmp/g-discs.json'))
fs=[6659,6660,6661,6663,6665,6667]; T=240
S=Image.new('RGB',(len(fs)*T,2*(T+18)+18),(20,20,20)); dr=ImageDraw.Draw(S)
dr.text((4,3),'film path, preview picture (960 wide), draft setting (2 samples). top: head 3bc8b20a. bottom: with the guard while the bat throws the ball. green: 0.6 of the ball.',fill=(255,255,255))
for j,(dirn,n,lab) in enumerate((('/tmp/m1','m1','before'),('/tmp/g3','t','after'))):
    for i,f in enumerate(fs):
        im=Image.open('%s/%s-%.2f.png'%(dirn,n,(f-4758)/60)).convert('RGB'); s=im.width/1920
        x,y,r=d[str(f)][1]; x*=s;y*=s;r*=s; h=r*2.2
        c=im.crop((int(x-h),int(y-h),int(x+h),int(y+h))).resize((T,T),Image.LANCZOS)
        ox,oy=i*T,18+j*(T+18)
        S.paste(c,(ox,oy+18)); dr.text((ox+4,oy+3),'%d %s ball %d px x%.1f'%(f,lab,round(2*r/s),T/(2*h)),fill=(255,255,255))
        k=T/(2*h); dr.ellipse((ox+T/2-0.6*r*k,oy+18+T/2-0.6*r*k,ox+T/2+0.6*r*k,oy+18+T/2+0.6*r*k),outline=(0,255,0))
S.save('/tmp/star-sheet.png'); print(S.size, S.size[0]*S.size[1]/1e6)
