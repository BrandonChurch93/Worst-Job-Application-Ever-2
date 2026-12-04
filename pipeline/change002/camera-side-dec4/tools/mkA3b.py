import sys; sys.path.insert(0,'/tmp/k1')
from mkSheet import sheet, F, S, S2
from PIL import Image, ImageDraw
src={9033:'sd1074',9039:'sd1074',9045:'sd1074',9049:'sd1074',9053:'sd1074',9060:'sd1074',9062:'sd1074',9063:'sd1074',9064:'sd1078',9065:'sd1074',9066:'sd1074',9080:'sd1076',9083:'sd1074',9088:'sd1076',9090:'sd1074'}
def im(o): return Image.open(f'/tmp/k1/{src[o]}/none-f{o+566:06d}.png').convert('RGB')
def lab(o,extra=''): return f'own {o} | mine {o+566} | wiring {o-391}{extra}'
tree="Tree: join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + the wiring line (way A) + fight TRIAL 4."
row1="New row: a = lens('mid', -135, 10, 70, 46, {span 0.8, at [710, 569], lift 60, ease [0.2, 1], drop 0.07});"
row2="b = lens('arrow', -94, -8, 310, 46, {lift 30, pull [0.1, 0.4], open 0.5}). One eased move, no jump. Lens only: no blow, place or time moved."
cnt="Counts on every tile: the fight's OWN frame | my played (own + 566) | wiring's played (own - 391)."
b2=(130,190,610,460)
sheet('/tmp/k1/camera-A3-second-2-landing.png',
["DARK ROOM. CAMERA: row fight-A3 (own 9033 until 9091), SECOND LENS-ONLY TRY, sheet 2 of 4: THE LANDING. DRAFT.",tree,cnt,row1,row2,
"Rows 1 and 2: whole frames at 0.5. Row 3: own 9062 and 9064 cut at real size (1 px of the 960 frame = 1 px here), x 130 to 610, y 190 to 460.",
"MEASURED by mask at 960, px of room left / top / bottom: 9062 259/231/120; 9063 252/240/99; 9064 265/253/111; 9065 289/253/110; 9066 214/221/99.",
"I SEE: he whole on all five; shoes on lit ground; a soft near heap with low flames stands left of him and does not reach his shoe on 9062 or 9064."],
[([lab(9062),'whole frame at 0.5'],im(9062)),([lab(9063),'whole frame at 0.5'],im(9063)),([lab(9065),'whole frame at 0.5'],im(9065)),([lab(9066),'whole frame at 0.5'],im(9066)),
([lab(9062,': real size cut'),'x 130 to 610, y 190 to 460'],im(9062).crop(b2)),([lab(9064,': real size cut'),'x 130 to 610, y 190 to 460'],im(9064).crop(b2))],480,270,2,2)
b3=(205,215,685,485)
sheet('/tmp/k1/camera-A3-second-3-leap.png',
["DARK ROOM. CAMERA: row fight-A3 (own 9033 until 9091), SECOND LENS-ONLY TRY, sheet 3 of 4: THE LEAP. DRAFT.",tree,cnt,row1,row2,
"Rows 1 and 2: whole frames at 0.5. Row 3: own 9080 and 9088 cut at real size (1 px of the 960 frame = 1 px here), x 205 to 685, y 215 to 485.",
"MEASURED by mask at 960, px of room left / top / bottom: 9080 335/224/80; 9083 338/238/70; 9088 335/247/67; 9090 331/247/70.",
"What I SEE is written under each tile; whether his legs stand against the sky is yours to rule from the cuts."],
[([lab(9080),'whole frame at 0.5'],im(9080)),([lab(9083),'whole frame at 0.5'],im(9083)),([lab(9088),'whole frame at 0.5'],im(9088)),([lab(9090),'whole frame at 0.5'],im(9090)),
([lab(9080,': real size cut'),'x 205 to 685, y 215 to 485'],im(9080).crop(b3)),([lab(9088,': real size cut'),'x 205 to 685, y 215 to 485'],im(9088).crop(b3))],480,270,2,2)
s=sheet('/tmp/k1/zz-a3-4.png',
["DARK ROOM. CAMERA: row fight-A3 (own 9033 until 9091), SECOND TRY, sheet 4 of 4: THE RUN UP. DRAFT.",tree,cnt,row1,row2,
"Rows 1 and 2: whole frames at 0.333. Row 3: own 9045, the whole width cut at real size (1 px of the 960 frame = 1 px here), y 100 to 480.",
"MEASURED by mask at 960, his box wide by tall, and room left / top / bottom: 9033 246 by 305, 133/135/100; 9039 262 by 355, 396/96/89;",
"9045 232 by 349, 405/118/73 (his white card alone 95 by 184 by my measure); 9049 304 by 298, 236/192/50;","9053 189 by 239, 273/155/146; 9060 216 by 259, 245/200/81.",
"I SEE on 9045: he whole, both fists and both shoes in the frame; the boss is cut by the top and the right edge."],
[([lab(o),'whole frame at 0.333'],im(o)) for o in (9033,9039,9045,9049,9053,9060)],320,180,3,2)
W,H=s.size; out=Image.new('RGB',(W,H+30+380),(18,18,18)); out.paste(s,(0,0)); d=ImageDraw.Draw(out)
d.text((4,H+1),lab(9045,': real size cut, the whole width'),font=S,fill=(255,220,120)); d.text((4,H+15),'x 0 to 960, y 100 to 480',font=S2,fill=(225,225,225))
out.paste(im(9045).crop((0,100,960,480)),(0,H+30)); out.save('/tmp/k1/camera-A3-second-4-run-up.png'); print(out.size, out.size[0]*out.size[1]/1e6)
assert out.size[1]<=1400 and out.size[0]*out.size[1]<=1150000
