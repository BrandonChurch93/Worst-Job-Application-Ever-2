import sys, numpy as np
sys.path.insert(0,'/tmp/k1')
from card import card, himmask, redeye
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
k=sys.argv[1]; G=6; Y=(255,220,120)
if k=='A3':
    fs=(9599,9600,9601,9602,9603); more=(9606,9613,9619); OD,ND='pf/H-a','sd1020'; FW,FH,CW,CH=272,153,272,188
    head=[(B,"DARK ROOM. DRAFT SCRATCH, not committed, not pushed. Shot A3, film 9033 to 9053 (played 9599 to 9619): OLD lens beside the CURE."),
    (F,"Join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + the wiring line (md5 514acd1d). OLD drawn on fight trial 3, NEW on trial 4; the two trials"),
    (F,"differ on 9063 to 9065 only (STATED by the fight helper). Film lengths on, 960x540 preview, draft tier. Each side one session begun on played 9599, ascending."),
    (F,"OLD: lens('mid', -135, 10, 235, 46, { span: 0.5, lift: 55 }). NEW: the same with soft: 0.35, so the held aim leans 0.35 of the way to him and comes in. Lens only: no time,"),
    (F,"cut or blow moved. Row 3: NEW at real size, a cut round him (boxed above). West room = px at 960 from the frame's west edge to the nearest px that changes when he is hidden.")]
else:
    fs=(9548,9563,9581,9590,9598); more=(9556,9572,9596); OD,ND='pf/E-a','sd1021'; FW,FH,CW,CH=272,153,272,188
    head=[(B,"DARK ROOM. DRAFT SCRATCH, not committed, not pushed. Shot A2, film 8982 to 9032 (played 9548 to 9598): OLD lens beside the CURE."),
    (F,"Join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + the wiring line (md5 514acd1d). OLD drawn on fight trial 3, NEW on trial 4; the two trials"),
    (F,"differ on 9063 to 9065 only (STATED by the fight helper). Film lengths on, 960x540 preview, draft tier. OLD session begun on played 9434, NEW on 9548, ascending."),
    (F,"OLD: lens('arrow', -125, 12, 480, 46). NEW: lens('arrow', -145, 8, 260, 46, { at: [780, 545], lift: 40, soft: 0.85 }): nearer, lower, over his shoulder from the south-west,"),
    (F,"aimed 0.85 of the way from the boss's eye line to him. Lens only: no time or cut moved. Row 3: NEW at real size, a cut round his card (boxed above). Card = its longest span.")]
W=G+5*(FW+G); HH=8+len(head)*16+4; R1=FH+16; R3=CH+16+28; R4=FH+16+14
im=Image.new('RGB',(W,HH+2*R1+R3+R4+4),(18,18,18)); d=ImageDraw.Draw(im); y=6
for f,t in head:
    assert d.textlength(t,font=f)<W-12,(t,d.textlength(t,font=f)); d.text((6,y),t,font=f,fill=(240,240,240)); y+=16
def put(t,x,y,w=FW,col=(225,225,225)):
    assert d.textlength(t,font=S)<w,(t,d.textlength(t,font=S)); d.text((x+1,y+1),t,font=S,fill=col)
for i,f in enumerate(fs):
    o=Image.open(f'{OD}/P-f{f:06d}.png').convert('RGB'); n=Image.open(f'{ND}/none-f{f:06d}.png').convert('RGB'); m=himmask(ND,f)
    c=card(f'{ND}/none-f{f:06d}.png',m); co=card(f'{OD}/P-f{f:06d}.png')
    ys,xs=np.where(m); L=int(xs.min())
    cx,cy=(c['x0']+c['x1'])//2,(c['y0']+c['y1'])//2+(34 if k=='A3' else 22); x0=min(max(cx-CW//2,0),960-CW); y0=min(max(cy-CH//2,0),540-CH); x=G+i*(FW+G)
    put(f'OLD: film frame {f-566} (played {f})',x,HH,col=Y); im.paste(o.resize((FW,FH),Image.LANCZOS),(x,HH+16))
    nb=n.copy(); ImageDraw.Draw(nb).rectangle((x0,y0,x0+CW,y0+CH),outline=Y,width=3)
    put(f'NEW: film frame {f-566} (played {f})',x,HH+R1,col=Y); im.paste(nb.resize((FW,FH),Image.LANCZOS),(x,HH+R1+16))
    put(f'NEW, real size: x {x0} to {x0+CW}, y {y0} to {y0+CH}',x,HH+2*R1,col=Y); im.paste(n.crop((x0,y0,x0+CW,y0+CH)),(x,HH+2*R1+16))
    if k=='A3':
        put(f"west room: OLD {co['x0']} px (his card), NEW {L} px",x,HH+2*R1+16+CH); put(f"card: OLD {co['long']} px, NEW {c['long']} px",x,HH+2*R1+16+CH+13)
    else:
        e=redeye(f'{ND}/none-f{f:06d}.png'); put(f"card: OLD {co['long']} px, NEW {c['long']} px",x,HH+2*R1+16+CH); put(f"NEW: the boss's eye at ({e[0]}, {e[1]})",x,HH+2*R1+16+CH+13)
    print(k,f,'cut',x0,y0,'L',L,'old',co,'new',c)
yy=HH+2*R1+R3; PW=226; PH=127
for j,f in enumerate(more):
    o=Image.open(f'{OD}/P-f{f:06d}.png').convert('RGB'); n=Image.open(f'{ND}/none-f{f:06d}.png').convert('RGB'); c=card(f'{ND}/none-f{f:06d}.png',himmask(ND,f)); co=card(f'{OD}/P-f{f:06d}.png')
    x=G+j*2*(PW+G)
    put(f'OLD: film {f-566} (played {f})',x,yy,PW,Y); im.paste(o.resize((PW,PH),Image.LANCZOS),(x,yy+16)); put(f"card {co['long']} px",x,yy+16+PH,PW)
    put(f'NEW: film {f-566} (played {f})',x+PW+G,yy,PW,Y); im.paste(n.resize((PW,PH),Image.LANCZOS),(x+PW+G,yy+16)); put(f"card {c['long']} px",x+PW+G,yy+16+PH,PW)
    print(k,f,'old',co,'new',c)
im=im.crop((0,0,W,yy+16+PH+16)); out=f'camera-cure-old-new-{k}.png'; im.save(out); print(out,im.size,im.size[0]*im.size[1]/1e6)
