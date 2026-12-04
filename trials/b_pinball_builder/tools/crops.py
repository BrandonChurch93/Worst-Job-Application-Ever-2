import json,sys
from PIL import Image, ImageDraw
d=json.load(open(sys.argv[1])); out=sys.argv[2]; size=int(sys.argv[3]); cols=int(sys.argv[4]); items=sys.argv[5:]
tiles=[]
for it in items:
    dr,f,lab=it.split(':'); f=int(f)
    im=Image.open('%s/fa-%.2f.png'%(dr,(f-4758)/60)).convert('RGB'); s=im.size[0]/1920
    x,y,r=d[str(f)][1]; x*=s;y*=s;r*=s
    c=im.crop((int(x-1.2*r),int(y-1.2*r),int(x+1.2*r),int(y+1.2*r))).resize((size,size),Image.LANCZOS)
    dd=ImageDraw.Draw(c); dd.rectangle((0,0,size,13),fill=(0,0,0)); dd.text((3,1),'%d %s'%(f,lab),fill=(255,255,255))
    tiles.append(c)
rows=(len(tiles)+cols-1)//cols
sh=Image.new('RGB',(cols*size,rows*size))
for i,t in enumerate(tiles): sh.paste(t,((i%cols)*size,(i//cols)*size))
sh.save(out); print(sh.size)
