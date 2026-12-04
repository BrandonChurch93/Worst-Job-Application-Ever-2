from PIL import Image
from mkS3 import sheet3
O=lambda t,p: Image.open(f'/tmp/k1/o674/c25-{t}/f-{p}.png').convert('RGB')
tiles=[]
for p in (11640,11670,11704):
    tiles.append((f"P   own {p+391} | played {p}", O('tP',p)))
    tiles.append((f"Q   own {p+391} | played {p}", O('tQ1',p)))
sheet3('/tmp/k1/o674/order674-camera-sheet-6-first-looks-P-and-Q.png', "ORDER 674. CAMERA first looks. DARK ROOM. Lens P left, Q right, on boss trial 9. Half size. Draft.", tiles, 480, 270, 2)
