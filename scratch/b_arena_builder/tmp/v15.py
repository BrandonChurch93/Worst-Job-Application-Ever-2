import sys
from PIL import Image
t = sys.argv[1]
a = Image.open('/tmp/p197-10250-%s.png' % t).convert('RGB'); b = Image.open('/tmp/p197-10370-%s.png' % t).convert('RGB')
def cut(box, k):
    w, h = (box[2]-box[0])*k, (box[3]-box[1])*k
    S = Image.new('RGB', (w, h*2+4)); S.paste(a.crop(box).resize((w,h), Image.LANCZOS), (0,0)); S.paste(b.crop(box).resize((w,h), Image.LANCZOS), (0,h+4)); return S
A = cut((540,0,780,48), 4); B = cut((290,395,470,520), 3); C = cut((250,150,340,345), 3); D = cut((384,0,576,90), 3)
W = max(A.size[0], B.size[0] + C.size[0] + D.size[0] + 8); H = A.size[1] + 4 + max(B.size[1], C.size[1], D.size[1])
S = Image.new('RGB', (W, H), (40, 40, 40)); S.paste(A, (0, 0)); y = A.size[1] + 4; S.paste(B, (0, y)); S.paste(C, (B.size[0] + 4, y)); S.paste(D, (B.size[0] + C.size[0] + 8, y)); S.save('/tmp/v15.png'); print(S.size)
