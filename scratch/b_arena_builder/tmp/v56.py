from PIL import Image
o=lambda p: Image.open(p).convert('RGB')
s=Image.new('RGB',(1280,800))
s.paste(o('/tmp/s197-8300-bk.png').crop((860,240,1500,640)),(0,0))
s.paste(o('/tmp/s197-8300-bk.png').crop((1020,330,1340,530)).resize((640,400),Image.LANCZOS),(640,0))
s.paste(o('/tmp/s197-8500-bk.png').crop((900,440,1540,840)),(0,400))
s.paste(o('/tmp/s197-8300-bk.png').crop((1100,560,1740,960)),(640,400))
s.save('/tmp/v56.png')
