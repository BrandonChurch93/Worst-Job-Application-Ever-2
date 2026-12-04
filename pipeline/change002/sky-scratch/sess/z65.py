from PIL import Image, ImageDraw, ImageFont
K='/tmp/sess/K/'; L='/tmp/cc_j97/out/work/captions-l3/'; M='/tmp/sess/r6/mid/'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
def tile(frame, panel):
    im=Image.open(K+'zv-f%d.png'%frame).convert('RGBA'); p=Image.open(panel).convert('RGBA')
    assert im.size==(960,540)==p.size
    return Image.alpha_composite(im,p).convert('RGB')
tiles=[('2880 BEFORE: as laid now, middle (he under it, cut out)', tile(2880, M+'011-step1.shredded.0-0-hole-2880.png')),
       ('2880 AFTER: built rider, x 424.9 to 745.0', tile(2880, L+'011-step1.shredded.0-0.png')),
       ('2964 AFTER: built rider', tile(2964, L+'011-step1.shredded.0-0.png')),
       ('3003 AFTER: built rider, last frame of phrase 1', tile(3003, L+'011-step1.shredded.0-0.png')),
       ('3017 AFTER: phrase 2, first frame, stays in the middle x 323 to 637', tile(3017, L+'012-step1.shredded.0-1.png'))]
tw,th=530,298; pad=10; lab=22; head=44
W=2*tw+3*pad; H=head+3*(th+lab+pad)
S=Image.new('RGB',(W,H),(24,24,26)); d=ImageDraw.Draw(S)
d.text((pad,6),'z65  LINE 3, phrase 1 moved 105 px right by the BUILT rider: the panel pictures are the tool\'s own, laid unshifted',font=FB,fill=(240,240,240))
d.text((pad,25),'film frames 2880, 2964, 3003, 3017 (960 x 540, draft tier); my copy: wiring tip a4eee659 + overlay + one field step 1 + piece + riders 1 and 2',font=F,fill=(200,200,200))
for i,(t,im) in enumerate(tiles):
    x=pad+(i%2)*(tw+pad); y=head+(i//2)*(th+lab+pad)
    d.text((x,y+3),t,font=F,fill=(255,214,120) if 'BEFORE' in t else (235,235,235))
    S.paste(im.resize((tw,th),Image.LANCZOS),(x,y+lab))
x=pad+tw+pad; y=head+2*(th+lab+pad)+lab
import json,sys
lines=open('/tmp/sess/z65.txt').read().split('\n')
for k,t in enumerate(lines): d.text((x+6,y+4+k*19),t,font=F,fill=(235,235,235))
S.save('/tmp/sess/z65-line3-built.png'); print(S.size, S.size[0]*S.size[1])
