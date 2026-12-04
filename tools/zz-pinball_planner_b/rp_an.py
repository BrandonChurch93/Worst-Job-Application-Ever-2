# usage: python3 rp_an.py film.mp4 outdir prefix
import sys, os, glob, subprocess
from PIL import Image, ImageDraw
import numpy as np
film,out,pre=sys.argv[1:4]
os.makedirs(out,exist_ok=True)
subprocess.run(['ffmpeg','-v','error','-i',film,out+'/f_%04d.png'],check=True)
fs=sorted(glob.glob(out+'/f_*.png')); print(len(fs),'pictures')
g=[np.asarray(Image.open(f).convert('L').resize((240,135)),dtype=float) for f in fs]
ch=[0]+[float(np.abs(g[i]-g[i-1]).mean()) for i in range(1,len(g))]
dk=[float((np.asarray(Image.open(f).convert('L').resize((240,135)))<18).mean()) for f in fs]
open(pre+'_chg.txt','w').write('\n'.join('%d %.1f %.2f'%(i+1,c,d) for i,(c,d) in enumerate(zip(ch,dk))))
W,H=384,216; cols=5; per=25
for s in range(0,len(fs),per):
    part=fs[s:s+per]; rows=(len(part)+cols-1)//cols; sh=Image.new('RGB',(W*cols,H*rows))
    for j,f in enumerate(part):
        im=Image.open(f).convert('RGB').resize((W,H)); d=ImageDraw.Draw(im)
        for e in range(1,8): d.line([(0,H*e//8),(W,H*e//8)],fill=(0,255,0))
        d.rectangle([W-110,H-16,W,H],fill=(0,0,0)); d.text((W-106,H-14),'k%d c%.0f d%.2f'%(s+j+1,ch[s+j],dk[s+j]),fill=(255,255,0))
        sh.paste(im,((j%cols)*W,(j//cols)*H))
    sh.save('%s_%02d.jpg'%(pre,s//per),quality=85)
print('sheets',(len(fs)+per-1)//per)
