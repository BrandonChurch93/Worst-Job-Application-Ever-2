from PIL import Image, ImageDraw, ImageFont
f=10340
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
off=Image.open(f'K/coff-f{f}.png').convert('RGB'); A=Image.open(f'K/cA-f{f}.png').convert('RGB'); old=Image.open(f'K/cold-f{f}.png').convert('RGB')
box=(880,560,1180,840); lim=(900,720,1110,825)
ways=((off,'cone off'),(A,'draft A'),(old,'as drawn'))
s=Image.new('RGB',(1280,24+280+24+210+26),(24,24,24)); d=ImageDraw.Draw(s)
for i,(im,n) in enumerate(ways):
    s.paste(im.crop(box),(i*425+60,24)); d.text((i*425+60,4),f'{f} {n}, real size',font=font,fill=(235,235,235))
    t=im.crop(lim).resize((420,210),Image.NEAREST); s.paste(t,(i*425,24+280+24)); d.text((i*425+4,24+280+4),f'{f} low limb, twice size, {n}',font=font,fill=(235,235,235))
d.text((4,24+280+24+214),'cb4be3a6 clean, hd, present lens, no acting press patch. real size cut x 880 to 1180, y 560 to 840; twice size cut x 900 to 1110, y 720 to 825',font=font,fill=(200,200,200))
s.save('send/r53-cone-arrow-picture-10340.png'); print(s.size, s.size[0]*s.size[1]/1e6)
