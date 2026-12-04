import sys, json
from PIL import Image, ImageDraw
d=sys.argv[1]; out=sys.argv[2]; fs=sys.argv[3:]
s=Image.new('RGB',(4*362,2*362))
for i,f in enumerate(fs):
    p=f'{d}/{f}.png'
    A=Image.open(p).convert('RGB'); c=json.load(open(p[:-3]+'json')); bx,by=c['ballX'],c['ballY']
    x0=int(min(max(bx-360,0),1200)); y0=int(min(max(by-460,0),360))
    A=A.crop((x0,y0,x0+720,y0+720)).resize((360,360))
    ImageDraw.Draw(A).text((4,4),f'{f}',fill=(255,255,255))
    s.paste(A,((i%4)*362,(i//4)*362))
s.save(out)
