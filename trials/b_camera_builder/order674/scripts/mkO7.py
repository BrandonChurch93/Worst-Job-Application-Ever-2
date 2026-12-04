from PIL import Image
from mkS3 import sheet3
O=lambda p: Image.open(f'/tmp/k1/o674/c32-tY5c/f-{p}.png').convert('RGB')
L=lambda p: f"own {p+391} | played {p}"
B="/tmp/k1/o674/order674-camera-sheet-7"
TR="On boss trial 15 and arena landing 5"
sheet3(B+'a-Y5-thirds-fall.png', f"ORDER 674. CAMERA row Y5 (hard cut). DARK ROOM. {TR}. One third size. Draft. The fall.", [(L(p),O(p)) for p in range(11640,11704,4)], 320, 180, 4)
ps=[11604,11608,11612,11614]+list(range(11616,11640,2))
sheet3(B+'b-Y5-thirds-opening-and-cut.png', f"ORDER 674. CAMERA row Y5 (hard cut). DARK ROOM. {TR}. One third size. Draft. Opening, cut.", [(L(p),O(p)) for p in ps], 320, 180, 4)
for n,(a,b) in zip('cdefg',((11668,11670),(11672,11690),(11702,11704),(11616,11622),(11628,11630))):
    sheet3(B+f'{n}-Y5-real-{a}-{b}.png', "ORDER 674. CAMERA row Y5. DARK ROOM. Boss trial 15, arena landing 5. Real size. Draft.", [(L(a),O(a)),(L(b),O(b))], 960, 540, 1)
