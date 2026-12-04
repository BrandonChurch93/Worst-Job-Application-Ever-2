import sys
from PIL import Image
tag,frame=sys.argv[1],sys.argv[2]
a=Image.open('/tmp/p197-%s-%s.png'%(frame,tag)).convert('RGB')
boxes=[(200,0,680,270),(0,270,480,540)]
s=Image.new('RGB',(960,1080))
for i,b in enumerate(boxes): s.paste(a.crop(b).resize((960,540),Image.LANCZOS),(0,540*i))
s.save('/tmp/view-%s-z.png'%tag)
