import json
from PIL import Image, ImageDraw, ImageFont
P='/home/user/workspace/pin741/out/work/pinfx/'
O='/home/user/workspace/repo/out/work/sheets/'
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
import sys
ON=sys.argv[1]
S=Image.new('RGB',(1500,3*(236+18)),(16,16,16)); d=ImageDraw.Draw(S)
for i,(f,off) in enumerate([(6906,'off5'),(6912,'off5'),(6918,'off5')]):
    for k,(n,name) in enumerate([(off,'ALL MY EFFECTS OFF'),(ON,'ON (uncommitted)')]):
        im=Image.open(P+n+'/%d.png'%f).convert('RGB').crop((0,87,1920,993)).resize((500,236),Image.LANCZOS)
        S.paste(im,(k*500,i*254+18)); d.text((k*500+4,i*254+2),'film frame %d  %s  whole frame, small'%(f,name),font=small,fill=(255,255,255))
    j=json.load(open(P+off+'/%d.json'%f)); x,y=round(j['ballX']),round(j['ballY'])
    x0=min(max(0,x-700),1920-500); y0=min(max(0,y-300),1080-236)
    S.paste(Image.open(P+off+'/%d.png'%f).convert('RGB').crop((x0,y0,x0+500,y0+236)),(1000,i*254+18)); d.text((1004,i*254+2),'%d OFF, real-size cut left of the ball'%f,font=small,fill=(255,255,255))
S.save(O+'pinfx-named138.png'); print(S.size, S.size[0]*S.size[1]/1e6)
