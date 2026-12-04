from PIL import Image, ImageDraw, ImageFont
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
def label(d,x,y,t,f=font):
    w=d.textlength(t,font=f); d.rectangle([x,y,x+w+8,y+f.size+6],fill=(0,0,0)); d.text((x+4,y+2),t,fill=(255,255,255),font=f)
W=1500; sheet=Image.new('RGB',(W,540+200),(0,0,0)); d=ImageDraw.Draw(sheet)
box=(430,190,805,390)  # 375 x 200 round the button, real draft size
for i,(f,src,txt) in enumerate([(10010,'s44/t5','with the wreck'),(10010,'s45/nw','wreck switched off'),(10030,'s44/t5','with the wreck'),(10030,'s45/nw','wreck switched off')]):
    im=Image.open(f'{src}/f{f}.png').convert('RGB').crop(box)
    sheet.paste(im,(i*375,0)); label(d,i*375+3,3,f'{f} from above, real size: {txt}')
im=Image.open('s45/nw/f10020.png').convert('RGB')
sheet.paste(im,(0,200)); label(d,3,203,'10020 from above, whole frame, real size, wreck switched off: the thin orange lines are still there')
d.rectangle([740,625,959,650],outline=(255,255,0)); d.rectangle([870,340,959,362],outline=(255,255,0))
d.text((975,220),'SWITCH DRAW: all of the wreck layer hidden (one line, restored after).\n\nStill there with the wreck off, so NOT the wreck:\n- 10010: the dark bevelled part over the right end of the button\n  and the torn orange strips\n- 10030: the white-yellow cluster on the word Submit\n- 10020: the thin straight orange lines (yellow boxes),\n  and the dark plates with orange outlines at the right\n\nGone with the wreck off (so mine): the pale lip slabs,\nthe grey plates and chips, the scorch on the floor.',fill=(255,255,255),font=font,spacing=6)
sheet.save('sheet53.png'); print(sheet.size, sheet.size[0]*sheet.size[1]/1e6)
