from PIL import Image, ImageDraw, ImageFont
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
head=56; s=Image.new('RGB',(1920,540+head),(17,17,17)); d=ImageDraw.Draw(s)
d.text((8,4),"SHEET 134, order 674: the strike, played 11670 = own 12061 (the first even frame of the strike on own 12060), the whole draft picture at real size (960 by 540). LEFT: AS IT IS. RIGHT: WITH PATCH v2 (md5 dc6eff3b).",font=F(13),fill=(255,255,255))
d.text((8,21),"Tree: bd814772 + settings overlay 8c0d9379, drawn in /tmp/feet; draft tier; the film's own lens (row fight-G8, lens fixed from played 11668 to 11704 by probe); light: the dusk room as the film has it.",font=F(13),fill=(200,200,200))
d.text((8,38),"With the patch: the slabs go down and the loose plates leave on this frame; the two fall jets are thrown as one splash, but neither shows (see the mail). No ring is drawn: the tiles are at real size.",font=F(13),fill=(200,200,200))
s.paste(Image.open('/tmp/p197-11670-A674.png').convert('RGB'),(0,head)); s.paste(Image.open('/tmp/p197-11670-Q674.png').convert('RGB'),(960,head))
s.save('/tmp/p674/sheet134.png'); print(s.size,s.size[0]*s.size[1])
