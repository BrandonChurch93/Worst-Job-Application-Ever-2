from PIL import Image, ImageDraw, ImageFont
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
def label(d,x,y,t,f=font):
    w=d.textlength(t,font=f); d.rectangle([x,y,x+w+8,y+f.size+6],fill=(0,0,0)); d.text((x+4,y+2),t,fill=(255,255,255),font=f)
def sheet(name,f,stands,changed,land,left,notes):
    S=Image.new('RGB',(960,540*2+14*len(notes)+8),(0,0,0)); d=ImageDraw.Draw(S)
    S.paste(Image.open(stands).convert('RGB'),(0,0)); S.paste(Image.open(changed).convert('RGB'),(0,540))
    for (x,y) in left: d.rectangle([x-13,y-13,x+13,y+13],outline=(0,200,255))
    for (x,y) in land: d.ellipse([x-17,540+y-17,x+17,540+y+17],outline=(255,0,255),width=2)
    label(d,3,519,f'{f} AS IT STANDS (pushed wounds), seen from above. Squares: a piece lies here that the change takes away')
    label(d,3,1059,f'{f} CHANGED (stone commit), seen from above. Rings: what is left of a thrown piece lies here now')
    for i,t in enumerate(notes): d.text((6,1084+14*i),t,fill=(255,255,255),font=small)
    S.save(name); print(name,S.size,S.size[0]*S.size[1]/1e6)
c=lambda b:((b[0]+b[1])//2,(b[2]+b[3])//2)
b9=[(666,683,0,8),(761,772,0,8),(517,527,94,110),(524,532,113,126),(745,768,134,156),(681,691,141,152),(724,736,145,160),(644,661,146,168),(592,602,165,177),(161,190,168,193),(604,620,190,208),(406,417,194,210),(440,454,198,216),(488,532,230,270),(383,463,234,326)]
T='09:23 AM MT'
sheet('sheet57a.png',9668,'s47/p/f9668.png','s47/c4/f9668.png',[c(b9[0]),c(b9[1]),c(b9[9]),(334,52)],[c(b9[i]) for i in (2,3,5,6,7,8,10,11,12,13,14)],
 [f'Sheet 57a, {T}. Frame 9668: the first frame of the finish that sees this ground (the lens starts above and comes down).',
  'Draft setting, 960 by 540, whole frame at half size. Scratch join on the present heads with the near side lens (not pushed).',
  '10 pieces are thrown at the fall (9607 to 9612): 3 plates of 52 to 65 px and 7 stones of 6 to 20 px. Each breaks where it lands: 20 px or less stays.',
  '4 lie inside this frame (rings); 5 land beyond the top edge of this frame, 1 at the top right is not seen. Nearest to the words 81 px, to the button 347 px.'])
b1=[(666,688,0,11),(759,779,0,13),(319,350,45,60),(680,692,144,156),(642,683,148,187),(161,197,168,197),(580,599,180,199)]
sheet('sheet57b.png',10250,'s47/sk/f10250.png','s47/c4/f10250.png',[c(b1[0]),c(b1[1]),c(b1[2]),c(b1[5])],[c(b1[3]),c(b1[4]),c(b1[6])],
 [f'Sheet 57b, {T}. Frame 10250, by day. Draft setting, 960 by 540, whole frame at half size. Same join, near side lens (not pushed).',
  'The same 4 pieces lie in this frame (rings), each 20 px or less, pale as the stones round them; none alone as a dark slab.',
  '1183 px differ in the whole frame (over 25 levels). Squares: three stones that lay under the words Click to submit and are gone now.',
  'Nothing new within 81 px of the words or 347 px of the button.'])
