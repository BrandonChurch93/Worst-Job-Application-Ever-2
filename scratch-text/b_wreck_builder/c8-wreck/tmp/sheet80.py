from PIL import Image, ImageDraw, ImageFont
import numpy as np, glob
A='/home/user/.perplexity/attachments/87950aa2533047009c8b9ffde2f33468/'
J=Image.open('s47/b14/f10310.png').convert('RGB'); K=Image.open(A+'p197-13594-K6on.png').convert('RGB'); M=Image.open(A+'p197-13594-M9on.png').convert('RGB')
j=np.asarray(J).astype(int); k=np.asarray(K).astype(int); m=np.asarray(M).astype(int)
wb=(545,76,780,120); bb=(566,344,752,418); ub=(683,88,696,109)
def marked(box):
    x0,y0,x1,y1=box; s=(slice(y0,y1+1),slice(x0,x1+1))
    dk=np.abs(k[s]-j[s]).max(2); dm=np.abs(m[s]-j[s]).max(2); pair=np.abs(k[s]-m[s]).max(2)
    g=(k[s].mean(2)*0.45+70).astype(np.uint8); out=np.stack([g,g,g],2)
    out[(pair>0)&(dk>dm)]=(255,40,40); out[(pair>0)&(dk<dm)]=(40,220,60); out[(pair>0)&(dk==dm)]=(255,220,0)
    st=dict(pair=int((pair>0).sum()), further=int(((pair>0)&(dk>dm)).sum()), nearer=int(((pair>0)&(dk<dm)).sum()), same=int(((pair>0)&(dk==dm)).sum()), fmax=int((dk-dm).max()))
    return Image.fromarray(out), st
def crop(im,box,z): x0,y0,x1,y1=box; c=im.crop((x0,y0,x1+1,y1+1)); return c.resize((c.width*z,c.height*z),Image.NEAREST)
def up(im,z): return im.resize((im.width*z,im.height*z),Image.NEAREST)
mw,sw=marked(wb); mb,sb=marked(bb)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11); fs=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',10)
Wd=944; H=26+4*200+2*164+2
sh=Image.new('RGB',(Wd,H),(18,18,20)); d=ImageDraw.Draw(sh)
d.text((4,1),"Sheet 80h: the gate with the lengths ON, frame 13594 (join's same moment: 10310, lengths off), and the letter u. Draft, 960 by 540. No draw.",font=fb,fill=(255,255,255))
d.text((4,13),"JOIN = cb4be3a6, lengths off (wreck's draw b14). WITHOUT = arena's patch alone, lengths on. WITH = the same + wreck's boxes patch. All counts in film px at 960.",font=f,fill=(200,200,200))
y=26
labs=[("WORDS' BOX x 545-780, y 76-120, at 4 times. JOIN cb4be3a6 (lengths off, frame 10310)",crop(J,wb,4)),("WORDS' BOX at 4 times. WITHOUT wreck's patch, lengths on, frame 13594",crop(M,wb,4)),("WORDS' BOX at 4 times. WITH wreck's patch, lengths on, frame 13594",crop(K,wb,4)),(f"WORDS' BOX at 4 times, px that differ WITH against WITHOUT: {sw['pair']} film px. Red {sw['further']} further from the join (most {sw['fmax']} levels), green {sw['nearer']} nearer, yellow {sw['same']} as far",up(mw,4))]
for lab,im in labs:
    d.text((4,y+1),lab,font=f,fill=(255,255,255)); sh.paste(im,(0,y+14))
    yy=y+14+180
    xe=(751-545+1)*4; d.rectangle((xe-1,yy,xe,yy+5),fill=(255,255,255))
    d.rectangle(((760-545)*4,yy+1,(774-545+1)*4-1,yy+4),fill=(255,140,0))
    y+=200
blabs=[("BUTTON BOX x 566-752, y 344-418, at 2 times. JOIN",crop(J,bb,2)),("BUTTON BOX at 2 times. WITHOUT",crop(M,bb,2)),("BUTTON BOX at 2 times. WITH",crop(K,bb,2)),(f"differ {sb['pair']} film px: red {sb['further']} further, green {sb['nearer']} nearer, yellow {sb['same']}",up(mb,2))]
for i,(lab,im) in enumerate(blabs):
    x=(i%2)*380; yy=y+(i//2)*164
    d.text((x+4,yy+1),lab,font=f,fill=(255,255,255)); sh.paste(im,(x,yy+14))
# the letter u, at 4 times
st=Image.open(glob.glob('/home/user/workspace/wja-scratch/s420/*Still 436-4*')[0]).convert('RGB')
tip=st.crop((0,612,960,882))
j250=Image.open('s47/b14/f10250.png').convert('RGB')
a250=np.asarray(j250).astype(int)
def over(im):
    a=np.asarray(im).astype(int); x0,y0,x1,y1=(684,89,695,108)
    return int((np.abs(a[y0:y1+1,x0:x1+1]-a250[y0:y1+1,x0:x1+1]).max(2)>8).sum())
rows=[("u at 4 times, 10250, lengths off",[("JOIN",j250),("WITHOUT*",tip),("WITH",Image.open(A+'p197-10250-K6.png').convert('RGB'))]),
      ("u at 4 times, 13534, lengths on",[("JOIN 10250",j250),("WITHOUT",Image.open(A+'p197-13534-M9on.png').convert('RGB')),("WITH",Image.open(A+'p197-13534-K6on.png').convert('RGB'))])]
x=764; yy=y+1
for head,ts in rows:
    d.text((x,yy),head,font=fs,fill=(255,255,255)); yy+=12
    for i,(lab,im) in enumerate(ts):
        n=over(im); print(head,lab,n)
        d.text((x+i*60,yy),lab,font=fs,fill=(200,200,200)); sh.paste(crop(im,ub,4),(x+i*60,yy+12))
        d.text((x+i*60,yy+12+89),f"{n} px",font=fs,fill=(255,220,0) if n else (120,230,120))
    yy+=12+88+14
fn=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',9)
for i,(t,c) in enumerate([("px over 8 levels from the join in the",(200,200,200)),("u's box, film x 684-695, y 89-108.",(200,200,200)),("*Wiring's Still 436-4, tip fefb433b.",(200,200,200)),("White tick: last letter ends x 751.",(255,255,255)),("Orange bar: the strip x 760-774.",(255,140,0)),("Button at 2 times: 4 needs 1.58 MP.",(200,200,200))]):
    d.text((x,yy+i*12),t,font=fn,fill=c)
print('notes end',yy+6*12,'of',H)
sh.save('sheet-80h.png'); print(sh.size, sh.size[0]*sh.size[1]/1e6)
