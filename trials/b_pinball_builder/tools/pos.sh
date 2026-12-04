cd /home/user/workspace/wjae
node /tmp/steel.mjs ${1:-6100} ${2:-6140} 2>&1 | grep -av INEFFECTIVE | python3 -c "
import sys,re,math
for l in sys.stdin:
    f=l.split()[0]
    out=[];P={}
    for m in re.finditer(r'b\.([a-z.0-9]+)\(([\d.]+),([\d.]+) scr (-?\d+),(-?\d+) w(\d+)',l):
        n=m.group(1).replace('steel.','s'); x=float(m.group(2))-10; y=float(m.group(3))-26.5
        P[n]=(x,y)
        out.append('%s(%.2f,%.2f|%s,%s w%s)'%(n,x,y,m.group(4),m.group(5),m.group(6)))
    near=[ '%s-%s %.2f'%(a,b,math.dist(P[a],P[b])) for a in P for b in P if a<b and math.dist(P[a],P[b])<1.15]
    print(f,' '.join(out),'  NEAR '+'; '.join(near) if near else '')
"
