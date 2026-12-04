exec(open('/tmp/fl/bc-box.py').read())
import os
c=im('/tmp/fl/bc-20/f010360.png'); k=cap(c)
r,g,b=c[:,:,0],c[:,:,1],c[:,:,2]
box=np.zeros(c.shape[:2],bool); box[k[1]:k[3]+1,k[0]:k[2]+1]=True
print('against cb4be3a6 file frame 10360 (seed 10361); cap box',k[:4])
def line(n,p):
    t=im(p); d=np.abs(t-c).max(axis=2)
    print('%s: cap box %d of %d px differ (%d by 8+, largest %d) | whole picture %d of %d px differ (%d by 8+, largest %d)'%(n,int((d[box]>0).sum()),int(box.sum()),int((d[box]>=8).sum()),int(d[box].max()),int((d>0).sum()),d.size,int((d>=8).sum()),int(d.max())))
for n,f in (('five-outside-the-boss',9403),('verifyRest-alone',10676),('powerUp-alone',10610),('fightLong-alone',13276)):
    p='/tmp/fl/gr-%s/f%06d.png'%(n,f)
    if os.path.exists(p): line('switches '+n+', played %d'%f,p)
    else: print(n,'no picture')
line('all on (the tip side of mail 182), played 12885','/tmp/fl/nt1-T/f012885.png')
