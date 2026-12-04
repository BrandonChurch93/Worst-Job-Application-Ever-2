import sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont
src, f0, f1, out, note = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]
f=ImageFont.load_default(size=20); g=ImageFont.load_default(size=14)
W,H=960,540+36
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','%dx%d'%(W,H),'-r','60','-i','-','-c:v','libx264','-crf','12','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
miss=[]
for F in range(f0,f1+1):
    n='%s/ab-%.2f.png'%(src,(F-4758)/60+0.0001)
    if not os.path.exists(n): miss.append(F); continue
    im=Image.new('RGB',(W,H),(14,14,14)); im.paste(Image.open(n).convert('RGB'),(0,0)); d=ImageDraw.Draw(im)
    d.text((8,545),'frame %d'%F,font=f,fill=(255,225,130)); d.text((150,551),note,font=g,fill=(200,200,200))
    p.stdin.write(im.tobytes())
p.stdin.close(); p.wait(); print('missing',miss,'exit',p.returncode)
