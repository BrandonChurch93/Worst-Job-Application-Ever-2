import sys, json
from PIL import Image, ImageDraw, ImageFont
b='/home/user/workspace/'; P=b+'pin741/out/work/pinfx/'+sys.argv[1]+'/'; tag=sys.argv[2]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
w,h=500,730
for part,fs in enumerate(((6544,6546,6548),(6550,6552,6556))):
  S=Image.new('RGB',(1500,h+24),(14,14,14)); d=ImageDraw.Draw(S)
  for i,f in enumerate(fs):
    j=json.load(open(P+'%d.json'%f)); x,y=round(j['ballX']),round(j['ballY'])
    x0=min(max(0,x-w//2),1920-w); y0=min(max(0,y-300),1080-h)
    S.paste(Image.open(P+'%d.png'%f).convert('RGB').crop((x0,y0,x0+w,y0+h)),(i*w,24))
    d.text((i*w+4,5),'film %d, real size cut 500 by 730'%f,fill=(255,255,255),font=font)
  o=b+'repo/out/work/sheets/pinfx-%s-row%d.png'%(tag,part+1); S.save(o); print(o,S.size,S.size[0]*S.size[1]/1e6)
W=Image.new('RGB',(960,2*(540+24)),(14,14,14)); d=ImageDraw.Draw(W)
for i,f in enumerate((6544,6556)):
    d.text((4,i*564+5),'film %d, whole frame at half size'%f,fill=(255,255,255),font=font)
    W.paste(Image.open(P+'%d.png'%f).convert('RGB').resize((960,540),Image.LANCZOS),(0,i*564+24))
o=b+'repo/out/work/sheets/pinfx-%s-whole.png'%tag; W.save(o); print(o,W.size,W.size[0]*W.size[1]/1e6)
