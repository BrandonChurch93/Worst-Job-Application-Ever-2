import sys
from PIL import Image
fs=[int(x) for x in sys.argv[2:]]
W,H=700,394
sheet=Image.new('RGB',(W*2,H*((len(fs)+1)//2)))
for i,f in enumerate(fs):
    im=Image.open(f'out/work/seq/frame-{f:06d}-hd-draft.png').convert('RGB').resize((W,H),Image.LANCZOS)
    sheet.paste(im,((i%2)*W,(i//2)*H))
sheet.save(sys.argv[1])
