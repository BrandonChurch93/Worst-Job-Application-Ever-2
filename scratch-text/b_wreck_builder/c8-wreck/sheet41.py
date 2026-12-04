from PIL import Image, ImageDraw, ImageFont
W=1100; TW=550; TH=309; LH=18
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
rows=[(8430,'film frame 8430, he hides, lens low to his east'),(8560,'film frame 8560, he hides, lens low to his south')]
H=len(rows)*(TH+LH)+LH+340
s=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(s)
labels=[]
def label(x,y,t,w):
    assert d.textlength(t,font=font)<=w-8,(t,d.textlength(t,font=font),w)
    d.text((x+4,y+3),t,fill=(235,235,235),font=font); labels.append(t)
y=0
for f,name in rows:
    for i,(dr,what) in enumerate((('a','BEFORE (f81fa9ff): '),('c','AFTER (local trial): '))):
        im=Image.open(f's28/{dr}/f{f}.png').convert('RGB').resize((TW,TH),Image.LANCZOS)
        label(i*TW,y,what+name,TW); s.paste(im,(i*TW,y+LH))
    y+=TH+LH
im=Image.open('s28/c/f8500.png').convert('RGB').crop((0,120,960,460))
label(70,y,'AFTER at real size (960 wide, rows 120 to 460 of 540): film frame 8500, he hides, lens low to his east',960)
s.paste(im,(70,y+LH))
s.save('sheet41.png'); open('sheet41.txt','w').write('\n'.join(labels)+'\n')
print(s.size, s.size[0]*s.size[1]/1e6)
