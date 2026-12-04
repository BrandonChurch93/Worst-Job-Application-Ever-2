import sys; sys.path.insert(0,'/tmp/k1')
from mkSheet import sheet
from hbox2 import box
from PIL import Image
TREE="Tree: join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + the wiring line (way A) + fight TRIAL 4 + wreck patch 64da4922."
CNT="Counts on every tile: the fight's OWN frame | my played (own + 566) | wiring's played (own - 391). Line 2: MEASURED by mask at 960."
def tile(row,d,o,note=''):
    a=f'/tmp/k1/{d}/none-f{o+566:06d}.png'
    try: r=box(a)
    except Exception: r=None
    m=f"he {r['wide']} by {r['tall']} px; room left {r['L']}, right {r['R']}, top {r['T']}, bottom {r['B']}" if r else 'he is not in this frame (no mask)'
    return ([f'fight-{row} own {o} | mine {o+566} | wiring {o-391}{note}',m],Image.open(a).convert('RGB'))
if __name__=='__main__':
    which=sys.argv[1]
    if which=='1':
        sheet('/tmp/k1/camera-mended-1-H1-E3.png',
        ["DARK ROOM. CAMERA: FAULT ROWS MENDED, sheet 1: fight-H1 and fight-E3. Lens only. DRAFT, whole frames at 0.479.",TREE,CNT,
        "H1 (own 12068 until 12147): before lens('arrow', -50, 1, 120, 46); now lens('arrow', -50, 1, 190, 46, {lift -9}). First, middle (the frame of the first sheet) and last frame.",
        "E3 (own 10825 until 10862): before lens('arrow', -60, 2, 160, 60); now lens('arrow', -60, 2, 260, 60). First, middle (the frame of the first sheet) and last frame.",
        "No blow, place or time moved. The mask box holds his limbs and shoes as well as the card."],
        [tile('H1','sd1079',12068),tile('H1','sd1079',12107),tile('H1','sd1079',12146),tile('E3','sd1078',10825),tile('E3','sd1078',10843),tile('E3','sd1078',10861)],460,259,3,2)
    if which=='2':
        sheet('/tmp/k1/camera-mended-2-A7-B8-C5.png',
        ["DARK ROOM. CAMERA: FAULT ROWS MENDED, sheet 2: fight-A7, fight-B8, fight-C5. Lens only. DRAFT, whole frames at 0.479.",TREE,CNT,
        "A7 (own 9239 until 9319): before lens('arrow', -138, 4, 150, 40); now lens('arrow', -138, 4, 205, 40, {lift 8}).",
        "B8 (own 9668 until 9725): before lens('arrow', -138, 3, 180, 60); now lens('arrow', -138, 3, 220, 60, {lift -16}).",
        "C5 (own 10005 until 10062): before lens('boss', -150, 14, 420, 46, {lift 120}); now lens('boss', -150, 14, 640, 46, {lift 60}). The lens is on the boss; he is small.",
        "No blow, place or time moved. The mask box holds his limbs and shoes as well as the card."],
        [tile('A7','sd1084',9278),tile('A7','sd1084',9318),tile('C5','sd1080',10030),tile('B8','sd1078',9675),tile('B8','sd1078',9696),tile('B8','sd1078',9724)],460,259,3,2)
