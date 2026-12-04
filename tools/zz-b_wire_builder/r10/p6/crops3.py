# crops.py DIR OUT COLS CW : one sheet of crops round the largest white shape of each frame; plain labels of 16 pixels
import sys,glob,os,numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ni
d,out,cols,cw=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); only=set(sys.argv[5].split(',')) if len(sys.argv)>5 else None
ch=round(cw*3/4); lab=26; gap=6; wide=set(os.environ.get('WIDE','').split(','))
ps=[p for p in sorted(glob.glob(d+'/f0*.png')) if not only or str(int(os.path.basename(p)[1:-4])) in only]
rows=(len(ps)+cols-1)//cols; W=cols*cw+gap*(cols-1); H=rows*(ch+lab)+gap*(rows-1)
assert W<=1500 and W*H<=1150000,(W,H,W*H)
sh=Image.new('RGB',(W,H),(20,20,20)); dr=ImageDraw.Draw(sh); font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
for i,p in enumerate(ps):
    im=Image.open(p).convert('RGB'); a=np.asarray(im).astype(int); mn=a.min(2); mx=a.max(2); m=(mn>=205)&(mx-mn<=22)
    l,n=ni.label(m); f=int(os.path.basename(p)[1:-4]); note='whole frame'; box=(0,0,960,540)
    if n:
        sz=ni.sum(m,l,range(1,n+1)); k=int(np.argmax(sz)); o=ni.find_objects(l)[k]
        bw=o[1].stop-o[1].start; bh=o[0].stop-o[0].start
        if sz[k]>=300:
            cx=(o[1].start+o[1].stop)/2; cy=(o[0].start+o[0].stop)/2
            k2=2.6 if str(f) in wide else 1.7; w=max(cw,bw*k2,bh*k2*4/3); h=w*3/4
            x0=min(max(cx-w/2,0),960-w); y0=min(max(cy-h/2,0),540-h); box=(int(x0),int(y0),int(x0+w),int(y0+h))
            note='x%.2f  %d by %d'%(cw/w,bw,bh)
        print(f,'white shape',bw,'by',bh,'pixels at',o[1].start,o[0].start,'area',int(sz[k]),'crop',box)
    x=(i%cols)*(cw+gap); y=(i//cols)*(ch+lab+gap)
    c=im.crop(box); c=c.resize((cw,ch) if note!='whole frame' else (cw,round(cw*9/16)),Image.LANCZOS)
    sh.paste(c,(x,y+lab)); dr.text((x+3,y+3),'%d  %s'%(f,note),fill=(235,235,235),font=font)
sh.save(out,optimize=True); print(out,sh.size,sh.size[0]*sh.size[1],os.path.getsize(out))
