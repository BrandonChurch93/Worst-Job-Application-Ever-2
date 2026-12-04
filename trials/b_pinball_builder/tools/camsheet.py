from PIL import Image,ImageDraw
W,H,L=300,169,16
tiles=[('p3g/p3g-22.20.png',6090,'flat view BEFORE'),('p3g/p3g-22.40.png',6102,'flat view BEFORE'),('p3g/p3g-22.60.png',6114,'flat view BEFORE'),('p3g/p3g-24.20.png',6210,'low view BEFORE'),('p3g/p3g-24.23.png',6212,'low view BEFORE')]
for t,f in [('22.20',6090),('22.33',6098),('22.40',6102),('22.53',6110),('22.60',6114),('22.65',6117),('22.68',6119)]: tiles.append(('c1/c1-%s.png'%t,f,'flat view AFTER'))
for t,f in [('24.15',6207),('24.20',6210),('24.25',6213),('24.28',6215)]: tiles.append(('c1/c1-%s.png'%t,f,'gate view AFTER'))
for t,f in [('24.30',6216),('24.32',6217),('24.37',6220),('24.42',6223)]: tiles.append(('c1/c1-%s.png'%t,f,'low view AFTER'))
S=Image.new('RGB',(5*W,4*(H+L)),(0,0,0)); d=ImageDraw.Draw(S)
for i,(p,f,v) in enumerate(tiles):
    x=(i%5)*W; y=(i//5)*(H+L)
    S.paste(Image.open(p).convert('RGB').resize((W,H),Image.LANCZOS),(x,y+L)); d.text((x+3,y+2),'film frame %d  %s  preview draft'%(f,v),fill=(255,255,255))
S.save('/tmp/cam-sheet.png'); print(S.size,S.size[0]*S.size[1]/1e6,len(tiles))
