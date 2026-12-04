from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy import ndimage
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
def label(d,x,y,t,f=font):
    w=d.textlength(t,font=f); d.rectangle([x,y,x+w+8,y+f.size+6],fill=(0,0,0)); d.text((x+4,y+2),t,fill=(255,255,255),font=f)
W=1500; TH=300; H=TH*2+150; sheet=Image.new('RGB',(W,H),(0,0,0)); d=ImageDraw.Draw(sheet)
box=(250,95,650,335); S=1.25
def blobs(f):
    a=np.asarray(Image.open(f's47/ab/f{f}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f's47/bb/f{f}.png').convert('RGB')).astype(int)
    m=np.abs(a-b).max(axis=2)>25
    lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=3))
    out=[]
    for i,s in enumerate(ndimage.find_objects(lab)):
        if (m[s]&(lab[s]==i+1)).sum()>=6: out.append((s[1].start,s[0].start,s[1].stop,s[0].stop))
    return out
def tile(col,row,src,f,txt,ring=True):
    im=Image.open(f's47/{src}/f{f}.png').convert('RGB').crop(box).resize((500,TH),Image.LANCZOS)
    sheet.paste(im,(col*500,row*TH))
    if ring:
        for (x0,y0,x1,y1) in blobs(f):
            cx=((x0+x1)/2-box[0])*S+col*500; cy=((y0+y1)/2-box[1])*S+row*TH; r=max(x1-x0,y1-y0)*S/2+5
            if 0<cx-col*500<500 and 0<cy-row*TH<TH: d.ellipse([cx-r,cy-r,cx+r,cy+r],outline=(255,255,0))
    label(d,col*500+3,row*TH+3,txt)
tile(0,0,'bb',9618,'9618 BEFORE, seen from above: the old pieces lie still (rings)')
tile(1,0,'ab',9611,'9611 AFTER, seen from above: they leave the blow (rings)')
tile(2,0,'ab',9618,'9618 AFTER, seen from above: in the air, going outward')
tile(0,1,'ab',9626,'9626 AFTER, seen from above: landing farther out')
for col,f,txt in ((1,9611,'9611 AFTER, the film\'s own lens at the boss\'s fall'),(2,9690,'9690 AFTER, the film\'s lens coming down: none goes out here now')):
    im=Image.open(f's47/a/f{f}.png').convert('RGB').resize((500,281),Image.LANCZOS); sheet.paste(im,(col*500,TH)); label(d,col*500+3,TH+3,txt)
notes=['ALL TILES: draft setting. The four tiles seen from above are a cut of 400 x 240 px of the 960 x 540 frame, enlarged by a quarter. They are NOT a film view: the film\'s shots are switched off for them, so that the pieces can be seen at all.',
'Scratch join, local, never pushed (boss c3668edf, camera 762d1e94 + near side rows 6053bcdb). Yellow rings: every place where BEFORE and AFTER differ by over 25 levels (found by the computer, not by eye).',
'WHAT WAS WRONG: 9 old stones and 4 old plates that a lens of the finish would see on or by the words went out where they lay, at film 9676 to 9832, while the film\'s lens came down from above. Not at the firing.',
'NOW: 7 stones and 3 plates are thrown outward from the boss\'s fall (crater at page (829, 544), film 9607 to 9612), 90 to 290 px, and land where no lens of the finish sees them on the words or the button.',
'The other 2 stones and 1 plate were raised by that same fall at 9607: they are simply not raised there. Nothing is switched off in place any more.',
'BELOW THE BAR, said plainly: in the film\'s own lens at the fall (lower middle) the flight cannot be told from the rest of the blow; the lens races and the picture is blurred. The proof is the view from above and the count.']
for i,t in enumerate(notes): d.text((6, TH*2+8+i*22),t,fill=(255,255,255),font=small)
sheet.save('sheet56.png'); print(sheet.size, sheet.size[0]*sheet.size[1]/1e6, max(int(d.textlength(t,font=small)) for t in notes))
