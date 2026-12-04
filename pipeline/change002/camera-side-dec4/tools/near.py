import sys,re
for line in sys.stdin:
    m=re.match(r'(\d+) (\S+)\s+arrow (-?\d+),(-?\d+) h(\d+) sq([\d.]+).*boss (-?\d+),(-?\d+)',line)
    if not m: continue
    f,row,ax,ay,h,sq,bx,by=m.groups(); ax=int(ax);ay=int(ay);h=int(h)
    near=[(n,int(x),int(y)) for n,x,y in re.findall(r'(\w+)@(-?\d+),(-?\d+)d\d+',line.split('NEAR')[1] if 'NEAR' in line else '')]
    over=[n for n,x,y in near if abs(x-ax)<h*0.45 and ay-h*0.6<y<ay+h*0.6]
    hid=re.findall(r'HID:(\S+)',line)
    print(f,'arrow',ax,ay,'h',h,'sq',sq,'boss',bx,by,'over:',' '.join(over) or '-', 'hid',hid)
