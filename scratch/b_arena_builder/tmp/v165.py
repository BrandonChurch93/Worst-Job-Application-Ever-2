import sys
from PIL import Image
T=sys.argv[1]
a=Image.open('/tmp/s197-9135-%s.png'%T).convert('RGB'); b=Image.open('/tmp/s197-9133-%s.png'%T).convert('RGB'); c=Image.open('/tmp/s197-9131-%s.png'%T).convert('RGB')
im=Image.new('RGB',(1400,800)); im.paste(c.crop((0,460,350,860)),(0,0)); im.paste(b.crop((0,460,350,860)),(350,0)); im.paste(a.crop((0,460,350,860)),(700,0)); im.paste(a.crop((880,100,1230,500)),(1050,0)); im.paste(a.crop((1230,100,1580,500)),(0,400)); im.paste(a.resize((700,394)),(350,403)); im.paste(a.crop((1300,880,1650,1080)),(1050,400)); im.save('/tmp/v165.png')
