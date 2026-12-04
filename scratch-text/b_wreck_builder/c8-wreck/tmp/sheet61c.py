from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; f12=ImageFont.truetype(F,12)
def band(w,lines,h=16):
    b=Image.new('RGB',(w,h*len(lines)+4),(0,0,0)); d=ImageDraw.Draw(b)
    for i,t in enumerate(lines): d.text((4,2+i*h),t,fill=(255,255,255),font=f12)
    return b
parts=[band(960,['film frame 9609, AFTER: the leaving. Two of the three plates are in the air (the third leaves at 9613). No marks drawn on the picture.']),Image.open('s47/f2/f9609.png').convert('RGB'),
       band(960,['film frame 9624, AFTER: the landing, through the next lens of the film (it cuts at 9619). No marks drawn on the picture.']),Image.open('s47/f2/f9624.png').convert('RGB'),
       band(960,['scratch join, near side lens, draft setting, whole frame at half of film size (1 px here = 2 film px). LOCAL TRIAL, not committed.'])]
W=960; H=sum(p.size[1] for p in parts); o=Image.new('RGB',(W,H)); y=0
for p in parts: o.paste(p,(0,y)); y+=p.size[1]
o.save('sheet61c.png'); print(o.size,o.size[0]*o.size[1]/1e6)
