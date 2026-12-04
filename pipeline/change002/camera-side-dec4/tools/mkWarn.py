from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); Y=(255,220,120)
fs=(8392,8398,8403)
head=[(B,"DARK ROOM. DRAFT SCRATCH, not committed. The 'warning' row before the sweep: film frames 8076, 8082, 8087 (played 8392, 8398, 8403)."),
(F,"Join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + fight trial 4 + the wiring line (md5 514acd1d) + my scratch lenses. Film lengths on"),
(F,"(played = file + 316 here), 960x540 preview, draft tier, one session begun on played 8392, ascending. The row is row('warning', SWEEP - 12, SWEEP, null):"),
(F,"it has NO lens, so the film shows the page straight down for these 12 frames, between the 'helm' lens and the 'sweep' lens."),
(F,"Top: whole frames small, the cut boxed. Middle: the cut x 502 to 960, y 260 to 500 at real size (its east edge is the frame's east edge). Bottom: x 900 to 960,"),
(F,"y 356 to 406 three times enlarged. He on 8082 (his group hidden and drawn again, over 24 of 255, with his shadow): x 932..959, y 364..398 at 960; he meets the east edge.")]
G=6; T=458; W=G+3*(T+G); HH=8+len(head)*16+4; th=round(T*540/960); CH=240; x0,y0=502,260; ZH=150
im=Image.new('RGB',(W,HH+16+th+16+CH+16+ZH+6),(18,18,18)); d=ImageDraw.Draw(im); y=6
for f,t in head:
    assert d.textlength(t,font=f)<W-12,(t,d.textlength(t,font=f)); d.text((6,y),t,font=f,fill=(240,240,240)); y+=16
for i,f in enumerate(fs):
    im0=Image.open(f'/tmp/k1/sd1032/none-f{f:06d}.png').convert('RGB'); x=G+i*(T+G)
    d.text((x+1,HH+1),f'film frame {f-316} (played {f}), whole frame small',font=S,fill=Y)
    q=im0.copy(); ImageDraw.Draw(q).rectangle((x0,y0,x0+T-1,y0+CH),outline=Y,width=3); im.paste(q.resize((T,th),Image.LANCZOS),(x,HH+16))
    yy=HH+16+th; d.text((x+1,yy+1),f'film frame {f-316}, the cut at real size',font=S,fill=Y); im.paste(im0.crop((x0,y0,x0+T,y0+CH)),(x,yy+16))
    yy+=16+CH; d.text((x+1,yy+1),f'film frame {f-316}, x 900..960, y 356..406, three times enlarged',font=S,fill=Y); im.paste(im0.crop((900,356,960,406)).resize((180,150),Image.NEAREST),(x+T-180,yy+16))
im.save('/tmp/k1/camera-warning-row-8076-8087.png'); print(im.size,im.size[0]*im.size[1]/1e6)
