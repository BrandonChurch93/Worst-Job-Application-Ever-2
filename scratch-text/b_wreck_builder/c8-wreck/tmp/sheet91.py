# Sheet 85: six frames before the blast, the heat tree (wiring tip f292120d + wreck's wounds, SLAM_REWORK off, FALL_STEER off) against the plain tip. Whole frames of the heat tree.
import sys, json
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy import ndimage
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
OUT=sys.argv[1]; FR=[8150,8230,8236,8244,9030,9640]
WHAT={8150:'the swept beam',8230:'the slam, 4 frames in',8236:'the slam, 10 frames in',8244:'the slam, 18 frames in',9030:'round two, the rockets',9640:'after the fall'}
res=json.load(open('/tmp/wreck-dump6-res.json'))
L=lambda d,f: np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
def orange(a):
    m=(a[...,0]>215)&(a[...,1]>85)&(a[...,1]<135)&(a[...,2]<60); return int(m.sum())
TW=500; TH=281; LAB=35
heads=['WRECK sheet 85 - SIX FRAMES BEFORE THE BLAST (Builder 1:42 PM point 2b): the HEAT TREE = wiring tip f292120d with wreck\'s wounds laid in, SLAM_REWORK off and FALL_STEER off, against the PLAIN wiring tip. Draft, 960x540 drawn; each tile the heat tree\'s frame WHOLE, shown at 500 wide.',
 'File frames of the wiring tip (its cues: SWEEP 8088, SLAM 8226, ROUND2 8868, FALL 9558, DOWN 9607, FIRE 9838). Counts in film px at 960 wide. Yellow boxes, the only thing drawn on the tiles: the three places with the most px over 8 levels. NOT committed.',
 'CAUSES (two; the third I named, the three plates steered through the lens, is OFF here by the Builder\'s word of 2:10 PM): 1. the thrown pieces are torn LUMPS, not boxes (same places; some lie lower and smaller). 2. soot flecks on the ground under a low lens. No piece more, none fewer.']
tiles=[]; labs=[]
for f in FR:
    a=L('p1',f); b=L('p0',f); d=np.abs(a-b).max(axis=2); m8=d>8
    lab,n=ndimage.label(ndimage.binary_dilation(m8,iterations=4)); sl=ndimage.find_objects(lab)
    big=sorted(((int(m8[s].sum()),s[1].start,s[0].start,s[1].stop,s[0].stop) for s in sl),reverse=True)[:3]
    im=Image.fromarray(a.astype(np.uint8)).resize((TW,TH),Image.LANCZOS); dr=ImageDraw.Draw(im); k=TW/960
    for c,x0,y0,x1,y1 in big: dr.rectangle((x0*k-2,y0*k-2,x1*k+2,y1*k+2),outline=(255,235,0))
    oa=orange(a); ob=orange(b)
    pc=res[str(f)]
    labs.append(('FILE FRAME %d, %s. Heat tree, whole, draft, at 500 wide.'%(f,WHAT[f]),
                 'Against the tip: %s film px differ, %s over 8 levels, %s over 40. Pieces unlike in size or height: %d of %d. '%(format(int((d>0).sum()),','),format(int(m8.sum()),','),format(int((d>40).sum()),','),pc[1],pc[0]),
                 'Boxes, px over 8: %s.'%('; '.join('%d at x %d, y %d'%(c,(x0+x1)//2,(y0+y1)//2) for c,x0,y0,x1,y1 in big))))
    tiles.append(im)
    print(labs[-1])
W=3*TW; top=3+11*len(heads)
Sx=Image.new('RGB',(W, top+2*(TH+LAB)),(18,18,20)); dr=ImageDraw.Draw(Sx)
for i,h in enumerate(heads):
    assert dr.textlength(h,font=F(9))<W-8,(dr.textlength(h,font=F(9)),h)
    dr.text((5,2+11*i),h,font=F(9),fill=(235,235,235))
for i,f in enumerate(FR):
    x=(i%3)*TW; y=top+(i//3)*(TH+LAB)
    for k,lab in enumerate(labs[i]):
        assert dr.textlength(lab,font=F(8))<TW-6,(dr.textlength(lab,font=F(8)),lab)
        dr.text((x+3,y+1+11*k),lab,font=F(8),fill=(255,235,0) if k==0 else (235,235,235))
    Sx.paste(tiles[i],(x,y+LAB))
Sx.save(OUT); print(OUT,Sx.size,round(Sx.size[0]*Sx.size[1]/1e6,3),'MP')
for h in heads: print(h)
