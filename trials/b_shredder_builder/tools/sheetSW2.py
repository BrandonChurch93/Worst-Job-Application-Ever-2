import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetH as h
from PIL import Image, ImageDraw
W=960; WH=(236,231,221); OR=(255,170,60); FS=11; LH=14
def sheet(name,f,n8,big,lo,hi,blow,worst):
    head=[('%s. THE SWEAT DROPS, DEEPER BLUE AND LARGER, frame %d (%s), whole at 960, one to one: WITH above, WITHOUT below. A trial, film only, in no film. Draft tier, drawn 1:16 AM MT, December 4, 2026.'%(name,f,blow),WH),
     ('WORST OPEN FAULT: '+worst,OR),
     ('MEASURED, with against without at 960: %d marks of 8 px or more (asked: four), the largest %d px, each %d to %d levels from what lies behind it (asked: 30); nothing else in the frame differs. At 1920 the largest single drop is 39 px (cap 40). Join 940b6514, commit 4c0664c0.'%(n8,big,lo,hi),WH)]
    hl=h.headlines(head,W,FS); assert len(hl)<=6,len(hl)
    y=90; H=y+2*(540+13)
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(hl): d.text((6,i*LH+3),t,font=h.F(FS),fill=c)
    for j,(dr,lab) in enumerate((('c1','WITH the drops'),('c0','WITHOUT'))):
        d.text((6,y),'%d  %s'%(f,lab),font=h.F(10),fill=h.TAG)
        o.paste(Image.open('AV/%s/frame-%06d-preview-draft.png'%(dr,f)).convert('RGB'),(0,y+13)); y+=553
    assert W*H<=1150000,(W,H,W*H)
    o.save('AV/sheet%s.png'%name,optimize=True); print(name,W,H,round(W*H/1e6,3))
sheet('SW-2',2754,7,18,64,84,'blow 2 has thrown him east 7 frames before','the drops are sweat that leaves him; there is still none on him and his body shows no strain (the acting helper\'s file, not built). Two of the seven marks lie against his dark edge and not on the pale deck. Below the bar? As drops I hold this at 7; the tug as a whole stays below the bar until he strains.')
sheet('SW-3',2788,6,17,57,79,'blow 3 has thrown him west 5 frames before','two drops cross his black arm in flight and read less there; none rests on him. No sweat on him and no strain in his body (the acting helper\'s file, not built). Below the bar? As drops I hold this at 7; the tug as a whole stays below the bar until he strains.')
