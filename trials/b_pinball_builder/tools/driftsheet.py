from PIL import Image,ImageDraw
W,H,L=250,141,16
names={5613:'tier-3 first',5687:'tier-3 last',5707:'corporate-low first',5733:'corporate-low last',5734:'office-low first',5858:'office-low last',5859:'table-nest first',5975:'table-nest mid',6089:'table-nest last',6216:'street-low 0 first',6280:'street-low 0 mid',6341:'street-low 0 last',6432:'street-low 1 first',6494:'street-low 1 last',6586:'street-low 2 first',6665:'street-low 2 last',6690:'street-low 3 first',6749:'street-low 3 last',6816:'street-low 4 first',6871:'street-low 4 last',6872:'table-save first',6895:'table-save last',6896:'street-low 5 first',6950:'street-low 5 last'}
S=Image.new('RGB',(6*W,4*(H+L)),(0,0,0)); d=ImageDraw.Draw(S)
for i,f in enumerate(sorted(names)):
    p='/tmp/d1/d1-%.2f.png'%((f-4758)/60+0.0001)
    x=(i%6)*W; y=(i//6)*(H+L)
    S.paste(Image.open(p).convert('RGB').resize((W,H),Image.LANCZOS),(x,y+L)); d.text((x+3,y+2),'%d %s, preview draft'%(f,names[f]),fill=(255,255,255))
S.save('/tmp/drift-sheet.png'); print(S.size,S.size[0]*S.size[1]/1e6)
