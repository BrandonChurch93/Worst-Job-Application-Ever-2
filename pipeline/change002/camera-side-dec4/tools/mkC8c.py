import sys; sys.path.insert(0,'/tmp/k1')
from mkSheet import sheet
from mkM import tile, TREE
from PIL import Image
def im(d,o): return Image.open(f'/tmp/k1/{d}/none-f{o+566:06d}.png').convert('RGB')
def t(d,o,note): 
    l,i=tile('C8',d,o); return ([l[0]+note,l[1]],i)
sheet('/tmp/k1/camera-C8-strip-el10-and-el20.png',
["DARK ROOM. CAMERA: row fight-C8 AS SENT (el 10, no move): the strip to its end; 10239 at el 20. DRAFT, half size.",TREE,
"Counts on every tile: the fight's OWN frame | my played (own + 566) | wiring's played (own - 391). Line 2: MEASURED by mask at 960.",
"I SEE at el 10: 10200 a strip of sky between the hull and his tip; 10210 and 10220 the hull's edge lies ON his burnt tip;",
"10230 and 10239 the tip is under the hull. First DRAWN frame of touch: own 10210 (10201 to 10209 not drawn).",
"Own 10239 at el 20, tall 200 (the row as on the tip): the hull fills the frame, he is not seen at all."],
[t('sd1084',10200,' el 10'),t('sd1084',10210,' el 10'),t('sd1084',10220,' el 10'),t('sd1084',10230,' el 10'),t('sd1076',10239,' el 10'),
(['fight-C8 own 10239 | mine 10805 | wiring 9848 EL 20, tall 200','he is not seen: the hull fills the frame'],im('sd1085',10239))],480,270,2,2)
box=(190,40,670,310)
sheet('/tmp/k1/camera-C8-mended-strip.png',
["DARK ROOM. CAMERA: row fight-C8 MENDED inside its one move: the strip to its end. Lens only. DRAFT, half size.",TREE,
"Row: lens('arrow', -75, 10, 195, 40, {ease [0.3, 0.9]}) to lens('arrow', -75, 2, 195, 40): el 10 eased down to el 2, no jump, no cut.",
"Counts on every tile: the fight's OWN frame | my played (own + 566) | wiring's played (own - 391). Line 2: MEASURED by mask at 960.",
"MEASURED, sky between the hull's lower edge and his tip, in the 13 px column over the tip (to 6 px, the column was read every 6 px):",
"10200 about 97 px; 10210 about 78; 10220 about 72; 10230 about 52; 10239 about 59. Own 10182 (the sky's cue) also drawn: top room 114.",
"Last tile: own 10239 cut at real size (1 px of the 960 frame = 1 px here), x 190 to 670, y 40 to 310."],
[t('sd1089',10200,''),t('sd1089',10210,''),t('sd1089',10220,''),t('sd1089',10230,''),t('sd1089',10239,''),
(['fight-C8 own 10239: real size cut','x 190 to 670, y 40 to 310'],im('sd1089',10239).crop(box))],480,270,2,2)
