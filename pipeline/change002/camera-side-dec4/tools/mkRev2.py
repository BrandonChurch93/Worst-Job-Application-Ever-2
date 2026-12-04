from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
W=960
head=[(B,"DARK ROOM. DRAFT SCRATCH, not committed, not pushed. Two frames at the REVIEW tier, whole, real size (960x540)."),
(F,"Join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + my scratch lenses (A2, A3 cures, A9) + the wiring line + fight trial 4."),
(F,"Chain c181, 22:12Z to 22:15Z Dec 2, lengths on. Each frame alone, the first of its own session. Nothing hidden, nothing drawn on the frames.")]
rows=[(9599,'Film 9033 (played 9599): the first frame of shot A3'),(9629,'Film 9063 (played 9629): shot A9')]
HH=6+len(head)*16+2
im=Image.new('RGB',(W,HH+len(rows)*(16+540)+2),(18,18,18)); d=ImageDraw.Draw(im); y=5
for f,t in head:
    assert d.textlength(t,font=f)<W-10,(t,d.textlength(t,font=f)); d.text((5,y),t,font=f,fill=(240,240,240)); y+=16
yy=HH
for f,t in rows:
    d.text((5,yy+1),t,font=S,fill=(255,220,120)); im.paste(Image.open(f'sd1045/none-f{f:06d}.png').convert('RGB'),(0,yy+16)); yy+=556
im.save('camera-review-tier-9033-9063.png'); print(im.size, im.size[0]*im.size[1]/1e6)
