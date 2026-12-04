import sys,json
from PIL import Image,ImageDraw
d,ctr,out,title=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4]
C=json.load(open(ctr))
rows=[(6135,'k-22.95.png','a strike'),(6148,'k-23.17.png','in flight')]
W,H,CW=750,422,480
S=Image.new('RGB',(W+CW,len(rows)*(H+16)),(0,0,0)); dr=ImageDraw.Draw(S)
for i,(f,name,what) in enumerate(rows):
    im=Image.open(d+'/'+name).convert('RGB'); assert im.size==(1920,1080),im.size
    y=i*(H+16)
    S.paste(im.resize((W,H),Image.LANCZOS),(0,y+16))
    dr.text((3,y+2),'film frame %d, %s. %s. whole frame, FINAL setting'%(f,what,title),fill=(255,255,255))
    cx,cy,bw=C[str(f)]
    x0=max(0,min(1920-CW,cx-CW//2)); y0=max(0,min(1080-H,cy-H//2))
    S.paste(im.crop((x0,y0,x0+CW,y0+H)),(W,y+16))
    dr.text((W+3,y+2),'film frame %d, real size round the ball (ball %d px wide)'%(f,bw),fill=(255,255,255))
S.save(out); print(S.size,S.size[0]*S.size[1]/1e6)
