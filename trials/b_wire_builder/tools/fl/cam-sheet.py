from PIL import Image, ImageDraw, ImageFont
import sys
fr=[8672,8674,8689,8697]
W,H=670,377
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
pad=22; top=44
S=Image.new('RGB',(W*2,top+(H+pad)*2),(20,20,20))
d=ImageDraw.Draw(S)
d.text((6,4),'Camera patch 77c30c65 on tip a4eee659, TRIAL, not laid. Switched film, overlay ee6472c2, draft tier, 960x540 shown at 670 wide.',font=font,fill=(235,235,235))
d.text((6,24),'Played frames (the camera own count is played plus 957). Line 1 voice is a 7.80 s stand-in for timing only; the power-up 13 beats is a stand-in figure, STATED.',font=font,fill=(235,235,235))
for i,f in enumerate(fr):
    im=Image.open('/tmp/fl/cam-1/f%06d.png'%f).convert('RGB').resize((W,H),Image.LANCZOS)
    x=(i%2)*W; y=top+(i//2)*(H+pad)
    S.paste(im,(x,y+pad))
    d.text((x+6,y+3),'played %d = camera own %d, with the patch'%(f,f+957),font=font,fill=(255,220,120))
S.save('/tmp/r10/sheets/cam-four.png')
print(S.size, S.size[0]*S.size[1]/1e6)
