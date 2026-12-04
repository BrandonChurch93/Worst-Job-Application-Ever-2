import sys,glob,os
from PIL import Image,ImageDraw,ImageFont
d,out,cols,w,view=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
fs=sorted(glob.glob(d+'/*.png'),key=lambda p: float(os.path.basename(p).rsplit('-',1)[1][:-4]))
ims=[Image.open(f).convert('RGB') for f in fs]
h=round(w*ims[0].height/ims[0].width)
rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(cols*w,rows*(h+16)),(0,0,0)); dr=ImageDraw.Draw(S)
for i,(f,im) in enumerate(zip(fs,ims)):
    t=float(os.path.basename(f).rsplit('-',1)[1][:-4]); fr=4758+round(t*60)
    x=(i%cols)*w; y=(i//cols)*(h+16)
    S.paste(im.resize((w,h),Image.LANCZOS),(x,y+16)); dr.text((x+3,y+2),'film frame %d  %s'%(fr,view),fill=(255,255,255))
S.save(out); print(S.size, S.size[0]*S.size[1]/1e6)
