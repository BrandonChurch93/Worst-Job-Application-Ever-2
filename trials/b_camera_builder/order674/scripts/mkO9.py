from PIL import Image
from mkS3 import sheet3
def O(p): return Image.open(f'/tmp/k1/o674/c38-tY7/f-{p}.png' if 11612<=p<=11640 else f'/tmp/k1/o674/c37-tY6/f-{p}.png').convert('RGB')
L=lambda p: f"played {p}"
B="/tmp/k1/o674/order674-camera-sheet-9"
H="ORDER 674. CAMERA row Y7. DARK ROOM. Boss trial 16. Draft. "
sheet3(B+'a-Y7-thirds-fall.png', H+"One third size. The fall, every fourth frame.", [(L(p),O(p)) for p in range(11640,11704,4)], 320, 180, 4)
ps=[11604,11608,11612,11614]+list(range(11616,11640,2))
sheet3(B+'b-Y7-thirds-opening-and-cut.png', H+"One third size. The opening, the cut 11615 | 11616, the lamps.", [(L(p),O(p)) for p in ps], 320, 180, 4)
for n,(a,b) in zip('cdefg',((11668,11670),(11672,11690),(11702,11704),(11616,11622),(11628,11630))):
    sheet3(B+f'{n}-Y7-real-{a}-{b}.png', H+"Real size.", [(L(a),O(a)),(L(b),O(b))], 960, 540, 1)
sheet3(B+'h-Y7-11624-to-11640.png', H+"Every even frame 11624 to 11640, at 0.44 size.", [(L(p),O(p)) for p in range(11624,11642,2)], 426, 240, 3)
for n,(a,b) in zip('ijk',((11616,11646),(11646,11676),(11676,11706))):
    sheet3(B+f'{n}-Y7-cap-real-{a}-{b-2}.png', H+"The cap, cut-outs at real size.", [(L(p),O(p).crop((480,200,800,400))) for p in range(a,b,2)], 320, 200, 3)
