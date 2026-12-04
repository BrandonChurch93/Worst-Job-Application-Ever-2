from PIL import Image
a=Image.open('/home/user/workspace/wja-scratch/c8/wreck-wt/references/approved-002/boss-arena-after-the-cannon.png').convert('RGB')
m=Image.open('s15/top/f8960.png').convert('RGB'); sm=m.size[0]/1920
ca=a.crop((1090,426,1570,696)).resize((720,405),Image.LANCZOS)
cm=m.crop(tuple(int(v*sm) for v in (1365,420,1635,900))).rotate(90,expand=True).resize((720,405),Image.LANCZOS)
o=Image.new('RGB',(720,814)); o.paste(ca,(0,0)); o.paste(cm,(0,409)); o.save('s15/pair.png')
