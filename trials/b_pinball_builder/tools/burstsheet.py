import sys,glob
from PIL import Image,ImageDraw
src,out,label=sys.argv[1],sys.argv[2],sys.argv[3]
names=sorted(glob.glob(src+'/*.png')); T=280; box=(230,300,750,540); th=round(T*(box[3]-box[1])/(box[2]-box[0])); cols=5; rows=(len(names)+cols-1)//cols; top=18
S=Image.new('RGB',(cols*T,top+rows*(th+16)),(16,16,16)); d=ImageDraw.Draw(S)
d.text((4,3),label,fill=(255,255,255))
for i,n in enumerate(names):
    f=round(4758+60*float(n.split('-')[-1][:-4]))
    c=Image.open(n).convert('RGB').crop(box).resize((T,th),Image.LANCZOS)
    x,y=(i%cols)*T,top+(i//cols)*(th+16)
    S.paste(c,(x,y+16)); d.text((x+4,y+2),'film frame %d, low view at the save'%f,fill=(255,255,255))
S.save(out); print(S.size,S.size[0]*S.size[1]/1e6)
