from PIL import Image, ImageDraw, ImageFont
import numpy as np
A='/home/user/.perplexity/attachments/87950aa2533047009c8b9ffde2f33468/'
J=Image.open('s47/b14/f10310.png').convert('RGB'); K=Image.open(A+'p197-13594-K6on.png').convert('RGB'); M=Image.open(A+'p197-13594-M9on.png').convert('RGB')
j=np.asarray(J).astype(int); k=np.asarray(K).astype(int); m=np.asarray(M).astype(int)
box=(548,326,770,436); face=(572,346,746,412); hb=(566,344,752,418)
x0,y0,x1,y1=box; s=(slice(y0,y1+1),slice(x0,x1+1))
dk=np.abs(k[s]-j[s]).max(2); dm=np.abs(m[s]-j[s]).max(2); pair=np.abs(k[s]-m[s]).max(2)
g=(k[s].mean(2)*0.45+70).astype(np.uint8); out=np.stack([g,g,g],2)
out[(pair>0)&(dk>dm)]=(255,40,40); out[(pair>0)&(dk<dm)]=(40,220,60); out[(pair>0)&(dk==dm)]=(255,220,0)
st=dict(pair=int((pair>0).sum()), further=int(((pair>0)&(dk>dm)).sum()), nearer=int(((pair>0)&(dk<dm)).sum()), same=int(((pair>0)&(dk==dm)).sum()), fmax=int((dk-dm).max()), over8k=int((dk>8).sum()), over8m=int((dm>8).sum()), over8new=int(((dk>8)&(dm<=8)).sum()))
# inside the face, inside the housing box, in the ring of 10 px round the housing box, outside the ring
yy,xx=np.mgrid[y0:y1+1,x0:x1+1]
inface=(xx>=face[0])&(xx<=face[2])&(yy>=face[1])&(yy<=face[3])
inh=(xx>=hb[0])&(xx<=hb[2])&(yy>=hb[1])&(yy<=hb[3])
ring=(~inh)&(xx>=hb[0]-10)&(xx<=hb[2]+10)&(yy>=hb[1]-10)&(yy<=hb[3]+10)
for name,mk in [('face',inface),('housing box less the face',inh&~inface),('ring of 10',ring),('outside the ring',~inh&~ring)]:
    st[name]=(int(((pair>0)&mk).sum()), int(((pair>0)&(dk>dm)&mk).sum()), int(((dk>8)&mk).sum()), int(((dm>8)&mk).sum()))
print(st)
rms=lambda d,mk: float(np.sqrt((d[mk].astype(float)**2).mean())) if mk.any() else 0
dK=(k[s]-j[s]); dM=(m[s]-j[s]); pm=pair>0
print('rms over the differing px: with %.2f without %.2f'%(np.sqrt((dK[pm].astype(float)**2).mean()), np.sqrt((dM[pm].astype(float)**2).mean())))
# brighter than the join: lum
lum=lambda a: a[...,0]*0.299+a[...,1]*0.587+a[...,2]*0.114
print('px over 8 levels brighter than the join in the ring: with', int(((lum(k[s])-lum(j[s])>8)&ring).sum()), 'without', int(((lum(m[s])-lum(j[s])>8)&ring).sum()))
Z=3
def crop(im): c=im.crop((x0,y0,x1+1,y1+1)); return c.resize((c.width*Z,c.height*Z),Image.NEAREST)
mk=Image.fromarray(out).resize(((x1-x0+1)*Z,(y1-y0+1)*Z),Image.NEAREST)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11)
tw,th=(x1-x0+1)*Z,(y1-y0+1)*Z
W=tw; H=40+4*(th+15)+30
sh=Image.new('RGB',(W,H),(18,18,20)); d=ImageDraw.Draw(sh)
d.text((4,1),"Sheet 80i: the button with its housing and 12 px round it, lengths ON, frame 13594. No draw.",font=fb,fill=(255,255,255))
d.text((4,13),"Box film x 548-770, y 326-436 at 960, each tile at 3 times. Draft, 960 by 540. Join cb4be3a6 = its frame 10310",font=f,fill=(200,200,200))
d.text((4,25),"(lengths off, the same moment). White frame: the housing's box x 566-752, y 344-418. All counts in film px.",font=f,fill=(200,200,200))
y=40
tiles=[("JOIN cb4be3a6, frame 10310, lengths off (wreck's draw b14)",crop(J)),("WITHOUT wreck's patch: arena's patch alone, lengths on, frame 13594",crop(M)),("WITH wreck's boxes patch and arena's, lengths on, frame 13594",crop(K)),
 (f"WITH against WITHOUT: {st['pair']} px differ. Red {st['further']} further from the join, green {st['nearer']} nearer, yellow {st['same']} as far",mk)]
for lab,im in tiles:
    d.text((4,y+1),lab,font=f,fill=(255,255,255)); sh.paste(im,(0,y+15))
    dd=ImageDraw.Draw(sh); dd.rectangle(((hb[0]-x0)*Z-1,y+15+(hb[1]-y0)*Z-1,(hb[2]-x0+1)*Z,y+15+(hb[3]-y0+1)*Z),outline=(255,255,255))
    y+=th+15
r=st['ring of 10']; o=st['outside the ring']; hs=st['housing box less the face']; fc=st['face']
d.text((4,y+2),f"Differ: face {fc[0]}, housing box round the face {hs[0]} (red {hs[1]}), ring of 10 px {r[0]} (red {r[1]}), outside the ring {o[0]} (red {o[1]}).",font=f,fill=(255,220,0))
d.text((4,y+15),f"Px over 8 levels from the join, WITH / WITHOUT: face {fc[2]}/{fc[3]}, housing {hs[2]}/{hs[3]}, ring {r[2]}/{r[3]}, outside {o[2]}/{o[3]}.",font=f,fill=(255,220,0))
sh.save('sheet-80i.png'); print(sh.size, sh.size[0]*sh.size[1]/1e6)
