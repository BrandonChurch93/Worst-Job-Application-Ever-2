# tiles.py : real-size tiles from pass 3's words copy (before any squeeze), one file each, label strip above. No draw.
import subprocess, os, json
from PIL import Image, ImageDraw, ImageFont
F='/tmp/thu/join/thursday3-words.mp4'; O='/tmp/thu/pass3/tiles'; os.makedirs(O,exist_ok=True)
T=[(6392,'line 6, new phrase 1 "Still foggy from the assessment," laid 6335-6451, middle','L6-phrase-1'),
   (6502,'line 6, new phrase 2 "the applicant carries on." laid 6458-6548, middle','L6-phrase-2'),
   (7708,'line 7, new "The applicant has nothing left." laid 7666-7753, middle','L7-sentence-1'),
   (7810,'line 7, new "They consider closing the Chrome tab." laid 7760-7863, middle','L7-sentence-2'),
   (3196,'line 5 moved 28 earlier, laid 3195-3436: its first picture','L5-first'),
   (3436,'line 5 moved 28 earlier, laid 3195-3436: its last picture','L5-last'),
   (7862,'EXTRA, not asked: line 7 second sentence on its last picture, where he is nearest the panel','L7-sentence-2-last')]
sel='+'.join(f'eq(n\\,{f//2})' for f,_,_ in sorted(T))
subprocess.check_call(['ffmpeg','-nostdin','-v','error','-y','-i',F,'-vf',f"select='{sel}'",'-vsync','0',O+'/raw-%02d.png'])
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
for j,(fr,lab,short) in enumerate(sorted(T)):
    im=Image.open(f'{O}/raw-{j+1:02d}.png').convert('RGB'); sh=Image.new('RGB',(960,558),(0,0,0)); d=ImageDraw.Draw(sh)
    d.text((4,2),f'played {fr} | real size 960x540 | pass 3 words copy | {lab}',font=f,fill=(255,255,255)); sh.paste(im,(0,18))
    out=f'{O}/pass3_{short}_played-{fr}_real-size.png'; sh.save(out); os.remove(f'{O}/raw-{j+1:02d}.png'); print(out, os.path.getsize(out))
