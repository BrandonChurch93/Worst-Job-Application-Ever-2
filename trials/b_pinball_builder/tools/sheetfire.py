from PIL import Image, ImageDraw
W,H,LAB=272,153,12
s=Image.new('RGB',(6*W,4*(H+LAB)),(20,20,22)); d=ImageDraw.Draw(s)
for i in range(24):
    im=Image.open(f'/tmp/clip-fire/{i:04d}.png').convert('RGB').resize((W,H),Image.LANCZOS)
    x,y=(i%6)*W,(i//6)*(H+LAB)
    s.paste(im,(x,y+LAB)); d.text((x+3,y+1),f'frame {6012+i}  {20.9+i/60:.3f} s',fill=(235,235,235))
print(s.size,s.width*s.height/1e6); s.save('/tmp/pinball-c8s1-fire.jpg',quality=92)
