from PIL import ImageFont, Image, ImageDraw
f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); d=ImageDraw.Draw(Image.new('RGB',(4,4)))
def wrap(paras,W):
    out=[]
    for p in paras:
        cur=''
        for w in p.split(' '):
            t=(cur+' '+w).strip()
            if d.textlength(t,font=f2)<=W-10: cur=t
            else: out.append(cur); cur=w
        out.append(cur)
    return out
