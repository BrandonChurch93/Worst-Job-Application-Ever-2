from PIL import Image, ImageDraw, ImageFont
import sys, json
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
F2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
C=json.load(open('c11.json'))
tw=246; ch=165; H=66
S=Image.new('RGB',(tw*6,H+ch*4),(16,16,16)); d=ImageDraw.Draw(S)
d.text((8,4),'R11  EVERY KNOCK OF THE ARENA GROUP IN THE FILM: real-size cuts (246 by 165 px of the 1920 frame) on the thing that stood doubled.',font=F2,fill=(255,255,255))
d.text((8,24),'DARK ROOM, draft tier (2 samples). Join (local): camera 42da4905 + fight 6bf6f5bf + acting f31e863e. Same frame order in both runs.',font=F2,fill=(255,255,255))
d.text((8,44),'BEFORE (rows 1 and 3) = as on origin. AFTER (rows 2 and 4) = the NEEDS commit: the shake of the frame start for every sample.',font=F2,fill=(255,255,255))
def lab(x,y,t): d.rectangle((x,y,x+len(t)*8.3+10,y+18),fill=(0,0,0)); d.text((x+5,y+1),t,font=F,fill=(255,230,120))
for i,(f,n,cx,cy) in enumerate(C):
    col=i%6; r=i//6
    for j,(dr,w) in enumerate([('pb','BEFORE'),('pa','AFTER')]):
        a=Image.open('%s/f%06d.png'%(dr,f)).convert('RGB'); x=max(0,min(1920-tw,cx-tw//2)); y=max(0,min(1080-ch,cy-ch//2))
        S.paste(a.crop((x,y,x+tw,y+ch)),(col*tw,H+(r*2+j)*ch)); lab(col*tw,H+(r*2+j)*ch,'%d %s %s'%(f,n,w))
S.save('r11.png'); print(S.size,S.size[0]*S.size[1]/1e6)
