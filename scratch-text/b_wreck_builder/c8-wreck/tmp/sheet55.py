from PIL import Image, ImageDraw, ImageFont
import numpy as np
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
def label(d,x,y,t,f=font):
    w=d.textlength(t,font=f); d.rectangle([x,y,x+w+8,y+f.size+6],fill=(0,0,0)); d.text((x+4,y+2),t,fill=(255,255,255),font=f)
W=1500; H=744; sheet=Image.new('RGB',(W,H),(0,0,0)); d=ImageDraw.Draw(sheet)
# column 0: the stone, 9838
sb=(350,150,710,350)
for r,(src,txt) in enumerate((('b2','BEFORE'),('a2','AFTER'))):
    sheet.paste(Image.open(f's46/{src}/f9838.png').convert('RGB').crop(sb),(0,r*200)); label(d,3,r*200+3,f'9838 view from behind him, {txt}: the stone')
# columns 1 to 3: the forked line
lb=(600,150,960,350)
for i,(f,bsrc) in enumerate(((10166,'b2'),(10250,'n'),(10310,'b2'))):
    for r,(src,txt) in enumerate(((bsrc,'BEFORE'),('a2','AFTER'))):
        sheet.paste(Image.open(f's46/{src}/f{f}.png').convert('RGB').crop(lb),(360+i*360,r*200)); label(d,360+i*360+3,r*200+3,f'{f} from above, {txt}: the old crack in the band')
        if r==0: d.ellipse([360+i*360+95,55,360+i*360+195,185],outline=(255,255,0))
# row 3: the flash
def num(path,pts):
    n=np.asarray(Image.open(path).convert('RGB')).astype(int); return [tuple(int(v) for v in n[y-2:y+3,x-2:x+3].reshape(-1,3).mean(0)) for x,y in pts]
k=0
for f,pts in ((9957,[(560,292),(700,318)]),(9960,[(545,305),(690,345)])):
    for s,txt in (('n','as it stands'),('w2','wreck layer off'),('bb','beam layer off')):
        p=f's46/{s}/f{f}.png'; sheet.paste(Image.open(p).convert('RGB').crop((515,195,765,375)),(k*250,400)); label(d,k*250+3,403,f'{f} {txt}')
        a,b=num(p,pts); label(d,k*250+3,560,f'left {a}  right {b}',small); k+=1
notes=['ALL TILES: draft setting (960 x 540 frame), real size. Scratch join, local, never pushed: wreck trial + boss c3668edf + camera 762d1e94 + the camera helper\'s near side rows (6053bcdb).',
'BEFORE = the two mends switched off by one line each, restored after.',
'COLUMN 1, THE STONE: on 9838 to 9942 the words Click to submit are not seen in the picture at all (he, the boss and the glare stand before them), so the cut shows no change there.',
'    The count is the proof: 93 piece-frames within 10 px of the words before, 0 after, with the lens on either side.',
'COLUMNS 2 TO 4, THE LINE (yellow ring on BEFORE): the old crack that crossed the scorched band is gone inside the band; outside the band it stays. It goes only behind the head of the beam (a rule in the drawing; a test for it is not written yet).',
'ROW 3, THE FLASH: the same to the number with the wreck layer off and with the beam layer off (tube, tongues, flare, pressure rings). So it is neither the wreck nor the beam. Owner still UNKNOWN: it starts at the break at 9957.']
for i,t in enumerate(notes): d.text((6, 590+i*22),t,fill=(255,255,255),font=small)
sheet.save('sheet55.png'); print(sheet.size, sheet.size[0]*sheet.size[1]/1e6, [int(d.textlength(t,font=small)) for t in notes])
