import sys,numpy as np
from PIL import Image
import importlib.util
spec=importlib.util.spec_from_file_location('i7','/tmp/i7num.py'); i7=importlib.util.module_from_spec(spec); spec.loader.exec_module(i7)
D=sys.argv[1]; out={}
for f in range(int(sys.argv[2]),int(sys.argv[3])+1):
    Y=np.asarray(Image.open('%s/ab-%.2f.png'%(D,(f-4758)/60+0.0001)).convert('L')).astype(float)
    b=i7.box(i7.cams[f],i7.CARD); x0,y0,x1,y1=[int(round(q)) for q in b]; w=(x1-x0)//10
    band=Y[y1-6:y1+8,x0+w:x1-w]
    dark=band.min(0).mean(); thick=(band<170).sum(0).mean()
    floor=Y[y1+5:y1+8,x0+w:x1-w].mean()
    rb=Y[y0+(y1-y0)//4:y1-(y1-y0)//4,x1-6:x1+8]; rdark=rb.min(1).mean()
    out[f]=(dark,thick,floor,rdark)
    print('%d lower edge: darkest %5.1f, px under 170 in the edge %4.2f | right edge darkest %5.1f | floor 6 px under %5.1f'%(f,dark,thick,rdark,floor))
