from PIL import Image, ImageDraw, ImageFont
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
def label(d,x,y,t,f=font):
    w=d.textlength(t,font=f); d.rectangle([x,y,x+w+8,y+f.size+6],fill=(0,0,0)); d.text((x+4,y+2),t,fill=(255,255,255),font=f)
W=1500; H=760; sheet=Image.new('RGB',(W,H),(0,0,0)); d=ImageDraw.Draw(sheet)
box=(460,180,820,380)
for i,f in enumerate((9951,9954,9957,9960)):
    for r,(src,txt) in enumerate((('b','BEFORE: the mend switched off'),('n','AFTER: the mend, as pushed'))):
        im=Image.open(f's46/{src}/f{f}.png').convert('RGB').crop(box)
        sheet.paste(im,(i*360,r*200)); label(d,i*360+3,r*200+3,f'{f} {txt}')
im=Image.open('s46/n/f9908.png').convert('RGB').resize((480,270),Image.LANCZOS)
sheet.paste(im,(0,400)); label(d,3,403,'9908 low near side view, whole frame, half size, as it stands')
lb=(640,195,790,330)
sky=Image.open('/home/user/.perplexity/attachments/4d8a5f3002a84b8eb91cf7e368875eab/r32-whole-10250.png').convert('RGB').crop((640,195+18,790,330+18))
tiles=[(sky,'10250 as you saw it: pushed wreck'),(Image.open('s46/n/f10250.png').convert('RGB').crop(lb),'10250 my join: wreck on'),(Image.open('s46/f/f10250.png').convert('RGB').crop(lb),"slam's long cracks off: GONE"),(Image.open('s46/w/f10250.png').convert('RGB').crop(lb),'whole wreck layer off: GONE')]
for i,(im,txt) in enumerate(tiles):
    sheet.paste(im.resize((255,230),Image.LANCZOS),(480+i*255,400)); label(d,480+i*255+3,403,txt)
notes=['ALL TILES: scratch join, local, never pushed: wreck trial + boss c3668edf + camera 762d1e94 + the camera helper\'s near side rows (6053bcdb, local patch). Rows 1 and 2 at real draft size (960 x 540 frame), 360 x 200 px round the button.',
'ROWS 1 AND 2: near side lens: the face and the word Submit are whole in both rows; the mend removes chunks at the upper right only. White flash on the face at 9957, 9960: in both rows, owner UNKNOWN (no switch draw yet).',
'FORKED LINE (row 3, enlarged 1.7): it is the WRECK\'s: the thin end of one of the slam\'s long cracks, lying across the scorched band. White on the pushed head, dark grey in my trial. Not yet mended.',
'9908: the bed under the beam is hot and broken, but no large plate flies (the checks cut them for this lens). Below the bar; plates are next.']
for i,t in enumerate(notes): d.text((484 if i>=4 else 6, 676+i*20),t,fill=(255,255,255),font=small)
sheet.save('sheet54.png'); print(sheet.size, sheet.size[0]*sheet.size[1]/1e6, max(d.textlength(t,font=small) for t in notes))
