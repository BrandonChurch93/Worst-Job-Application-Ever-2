import sys; sys.path.insert(0,'/tmp/k1')
from mkM import tile, TREE, CNT
from mkS2 import sheet2
def ts(row,d,o):
    l,im=tile(row,d,o)
    return ([l[0].replace('fight-',''),l[1].replace('he ','').replace(' by ','x').replace(' px; room left ','; L').replace(', right ',' R').replace(', top ',' T').replace(', bottom ',' B')],im)
sheet2('/tmp/k1/camera-second-tries-B8-H1.png',
["DARK ROOM. CAMERA: SECOND TRIES, fight-B8 (your ask a) and fight-H1 (your ask b). Lens only. DRAFT, whole frames; the two asked frames large.",TREE,CNT,
"B8 (own 9668 until 9725): first try lens('arrow', -138, 3, 220, 60, {lift -16}); NOW lens('arrow', -112, 9, 220, 60, {lift -8}): swung 26 degrees toward the south, lifted 6 degrees.",
"H1 (own 12068 until 12147): taken step lens('arrow', -50, 1, 190, 46, {lift -9}); NOW lens('arrow', -72, 1, 190, 46, {lift -9}): swung 22 degrees. Nothing else in either row.",
"No blow, place or time moved. The mask box holds his limbs and shoes as well as the card; small tiles: wide x tall; L R T B = room left, right, top, bottom (under the lowest part of him).",
"WHAT I SEE, B8 9675: both shoes, the left clear, the right beside the stem with a small flame before it. H1 12087: the slab still stands behind the left half of his card;",
"sky stands behind the right half of his tip and his right shoulder only. The H1 swing is my ONE try (the Builder's word); if not taken, H1 rides as you took it at az -50."],
[([tile('B8','sd1093',9675),tile('H1','sd1093',12087)],620,349),
 ([ts('B8','sd1093',9668),ts('B8','sd1093',9680),ts('B8','sd1093',9696),ts('B8','sd1095',9724),ts('H1','sd1093',12068),ts('H1','sd1093',12107),ts('H1','sd1095',12146)],310,174)])
