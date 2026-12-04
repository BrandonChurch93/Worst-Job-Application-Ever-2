import sys, glob
from PIL import Image, ImageChops
a,b,shift=sys.argv[1],sys.argv[2],int(sys.argv[3]); box=[int(v) for v in sys.argv[4:8]] if len(sys.argv)>7 else None
fa={int(p.split('-f')[1][:-4]):p for p in glob.glob(f'K/{a}[0-9]*-f*.png')}; fb={int(p.split('-f')[1][:-4]):p for p in glob.glob(f'K/{b}[0-9]*-f*.png')}
tot=0;n=0
for f in sorted(fa):
    if f+shift not in fb: continue
    x=Image.open(fa[f]).convert('RGB'); y=Image.open(fb[f+shift]).convert('RGB')
    d=ImageChops.difference(x,y).convert('L').point(lambda v: 255 if v else 0)
    c=d.histogram()[255]; ins=0
    if box: ins=d.crop((box[0],box[1],box[2]+1,box[3]+1)).histogram()[255]
    bb=d.getbbox()
    tot+=c-ins; n+=1
    print(f'{a} {f} vs {b} {f+shift}: {c} px differ of {x.size[0]*x.size[1]}' + (f', {ins} inside the box, {c-ins} outside' if box else '') + (f', bbox {bb}' if bb else ''))
print(f'{a} vs {b} shift {shift}: {tot} px differ{" outside the box" if box else ""} in {n} pairs')
