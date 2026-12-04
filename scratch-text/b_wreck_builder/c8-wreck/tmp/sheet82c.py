from PIL import Image, ImageDraw, ImageFont
import numpy as np
J=Image.open('s47/b14/f10250.png').convert('RGB'); a=np.asarray(J).astype(float)
x0,y0,x1,y1=680,30,844,200; Z=3
c=J.crop((x0,y0,x1,y1)); t1=c.resize((c.width*Z,c.height*Z),Image.NEAREST)
b=np.clip((a[y0:y1,x0:x1]-204)*6+128,0,255).astype(np.uint8); t2=Image.fromarray(b).resize((c.width*Z,c.height*Z),Image.NEAREST)
lum=a[...,0]*0.299+a[...,1]*0.587+a[...,2]*0.114
# the line: mean darkening against the floor 8 px to either side, over rows clear of chips
rows=[y for y in range(112,180) if lum[y,750:780].min()>185]
side=(lum[rows,752:758].mean()+lum[rows,776:782].mean())/2
d1=side-lum[rows,762:765].mean(); d2=side-lum[rows,771:773].mean()
letters=np.argwhere(lum[85:112,700:760]<110); tx=int(letters[:,1].max())+700
print('rows',len(rows),'side %.1f line1 -%.1f line2 -%.1f, last dark letter px x %d'%(side,d1,d2,tx))
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
tw,th=t1.size; G=8; top=56; W=tw*2+G; H=top+16+th+14+46
sh=Image.new('RGB',(W,H),(18,18,20)); d=ImageDraw.Draw(sh)
d.text((4,2),"Sheet 82c: the faint line beside the last letter of the words Click to submit, walk frame 10250. No new draw, nothing changed.",font=fb,fill=(255,255,255))
d.text((4,15),"Join cb4be3a6, lengths off, its own still (the wreck helper's draw b14 of the join). Draft, 960 by 540. Cut: film x 680 to 844, y 30 to 200, at 3 times.",font=f,fill=(200,200,200))
d.text((4,28),"Yellow ticks above and below each tile stand over the line (film x 762 to 764); blue ticks over a second, fainter one (film x 771 to 772). Nothing is drawn on the picture.",font=f,fill=(200,200,200))
d.text((4,41),"Counts in film px at 960; the line runs about 189 page px, from page (1070,277) down to (1063,466).",font=f,fill=(200,200,200))
for i,(lab,im) in enumerate([("AS DRAWN, frame 10250, draft 960 by 540, at 3 times",t1),("THE SAME CUT, levels stretched 6 times round the floor's grey, to show it",t2)]):
    X=i*(tw+G); d.text((X+4,top+1),lab,font=f,fill=(255,255,255)); sh.paste(im,(X,top+16+6))
    for xa,xb,col in [(762,765,(255,220,0)),(771,773,(90,170,255))]:
        for yy in (top+16, top+16+6+th+1):
            d.rectangle((X+(xa-x0)*Z,yy,X+(xb-x0)*Z-1,yy+4),fill=col)
y=top+16+6+th+8
d.text((4,y),f"MEASURED on rows y 112 to 180 clear of chips: the floor beside is level {side:.0f}; the line at x 762 to 764 is {d1:.1f} levels darker, 2 to 3 px wide;",font=f,fill=(255,220,0))
d.text((4,y+13),f"the one at x 771 to 772 is {d2:.1f} levels darker. The last letter's last dark px is at x {tx}: the line stands {762-tx} px to its right and crosses no letter.",font=f,fill=(255,220,0))
d.text((4,y+26),"It reads as a hair of shade, not as a crack with a lip; at 960 it is hard to see without the stretch. Whether it shows at full size: UNKNOWN.",font=f,fill=(255,220,0))
sh.save('sheet-82c.png'); print(sh.size, sh.size[0]*sh.size[1]/1e6)
