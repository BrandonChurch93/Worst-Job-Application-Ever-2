# The hall's floor sheet: the gold before the doors after one to four catches, as it was and with the second and third steps a third larger.
from PIL import Image, ImageDraw, ImageFont
import numpy as np, os
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
im=lambda d,n: Image.open(f'/tmp/{d}/f{3516+n:06d}.png').convert('RGB')
P=(230,430,400,470)
red=lambda i: int(round(np.asarray(i).astype(float)[P[1]:P[3],P[0]:P[2],0].mean()))
BAR=24; TW,TH=480,270; CH=135; W=TW*4; NOTE=5
H=2*(BAR+TH)+2*(BAR+CH)+BAR*NOTE
sheet=Image.new('RGB',(W,H),(16,16,16)); dr=ImageDraw.Draw(sheet)
def tile(img,x,y,label):
    dr.rectangle((x,y,x+TW-1,y+BAR-1),fill=(0,0,0)); dr.text((x+5,y+2),label,font=font,fill=(255,255,255)); sheet.paste(img,(x,y+BAR))
half=lambda i: i.resize((TW,TH),Image.LANCZOS)
cut=lambda i: i.crop((200,405,680,540))
cols=((618,'HG21','doorCatch + 16: 1 catch'),(640,None,'doorCatch.2 + 16: 2 catches'),(658,None,'doorCatch.3 + 14: 3 catches'),(674,None,'doorCatch.4 + 12: 4 catches'))
for k,(n,d,name) in enumerate(cols):
    for r,(dd,word) in enumerate((('HG21','AS IT WAS'),('HG22','LARGER STEPS'))):
        i=im(d or dd,n); lab='HJKL'[r*0+0] if False else 'HJ'[r]
        w='BOTH (equal)' if d else word
        tile(half(i),k*TW,r*(BAR+TH),f'{lab}{k+1} {word if not d else "1 catch, both equal"}: {name.split(":")[1].strip() if not d else ""} red {red(i)}'.replace('  ',' '))
        tile(cut(i),k*TW,2*(BAR+TH)+r*(BAR+CH),f'{"KL"[r]}{k+1} the floor of {lab}{k+1}, draft size, red {red(i)}')
Y=2*(BAR+TH)+2*(BAR+CH)
notes=['LIGHT KIT, scratch trial, OFF: the hall\'s floor gold by steps (the switch goldFloodBySteps) on a stand-in copy of the ELEVENTH lay, the still bout lens, pass 12\'s effects.',
 'Row H: kit 99343b5a, the steps equal. Row J: kit e73b2901 (mend10), the second and third steps a third larger. Column 1 is after ONE catch and is equal in both by the kit\'s numbers.',
 'Columns: doorCatch + 16 (1 catch), doorCatch.2 + 16 (2 catches), doorCatch.3 + 14 (3 catches), doorCatch.4 + 12 (4 catches). Rows H, J half of draft size; rows K, L the floor at draft size.',
 'red = mean red, 0 to 255, of the floor left of the white disc (draft pixels 230 to 400 across, 430 to 470 down), MEASURED.',
 'Catch to catch the red rises 30, 19, 12 as it was, and 37, 21, 8 with the larger steps: the floor nears white, so the third step gains little and the fourth loses.']
for j,t in enumerate(notes): dr.text((6,Y+2+j*BAR),t,font=font,fill=(255,230,120))
for q in (88,84,80,76,72):
    sheet.save('/tmp/light-kit-hall-floor-larger-steps.jpg',quality=q,subsampling=0)
    if os.path.getsize('/tmp/light-kit-hall-floor-larger-steps.jpg')<950000: break
print(sheet.size,q,os.path.getsize('/tmp/light-kit-hall-floor-larger-steps.jpg'))
