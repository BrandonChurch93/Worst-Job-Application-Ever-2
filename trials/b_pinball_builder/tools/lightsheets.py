from PIL import Image
import numpy as np, json
def L(p): return np.asarray(Image.open(p).convert('RGB')).astype(float)
def lum(a): return a[...,0]*0.2126+a[...,1]*0.7152+a[...,2]*0.0722
R={}
for f,n in [('30.47',6586),('30.48',6587),('30.50',6588)]:
    a=L(f'/tmp/j0-f/ab-{f}.png'); b=L(f'/tmp/P2-f/ab-{f}.png'); d=np.abs(b-a).max(axis=2)
    R[n]=dict(s=lum(a[168:592,1450:1870]).mean(), t=lum(b[168:592,1450:1870]).mean(), px=int((d>8).sum()), ws=lum(a).mean(), wt=lum(b).mean())
    print(n,R[n])
s=[R[n]['s'] for n in (6586,6587,6588)]; t=[R[n]['t'] for n in (6586,6587,6588)]
head=["THE JUMP OF LIGHT AT 6586 TO 6588 AT FINAL: my table lamps yield their room to the fire lights. Trial, uncommitted, film only. Whole frames at 480 wide.",
"Top row AS IT STANDS (the effects helper's feb6a5e6 joined with my local head before the cyan commit, fire on). Bottom row TRIAL (the same tree with the three trial files).",
"Box = mean luma (0.2126 r + 0.7152 g + 0.0722 b) of x 1450 to 1869, y 168 to 591 of the frame, the corner round him. MEASURED on these FINAL frames:",
"as it stands %.1f, %.1f, %.1f (%+.1f, %+.1f frame to frame); trial %.1f, %.1f, %.1f (%+.1f, %+.1f)."%(s[0],s[1],s[2],s[1]-s[0],s[2]-s[1],t[0],t[1],t[2],t[1]-t[0],t[2]-t[1]),
"Px that differ by more than 8 of 255, trial against as it stands: 6586 %s, 6587 %s, 6588 %s."%tuple(format(R[n]['px'],',') for n in (6586,6587,6588)),
"On 6586 the px that differ lie at x 1147 to 1919: a small pool of light on the floor by the right bat's lamp post (as it stands there on 6586 only,",
"gone from 6587 on; in the trial not there on any of the three) and the glass before the garage post. The rise left in the trial is the fire light's own."]
tiles=[]
for i,(f,n) in enumerate([('30.47',6586),('30.48',6587),('30.50',6588)]):
    tiles.append([f'/tmp/j0-f/ab-{f}.png',[0,0,1920,1080],0.25,i*480,0,"%d FINAL, whole at 480 wide, AS IT STANDS, box %.1f"%(n,R[n]['s'])])
    tiles.append([f'/tmp/P2-f/ab-{f}.png',[0,0,1920,1080],0.25,i*480,290,"%d FINAL, whole at 480 wide, TRIAL, box %.1f"%(n,R[n]['t'])])
json.dump({"w":1440,"head":head,"tiles":tiles},open('/tmp/spec-lightA.json','w'))
head=["THE JUMP OF LIGHT AT FINAL, the corner round him at film px (unscaled): cut x 1450 to 1869, y 168 to 591.",
"Left AS IT STANDS. Right TRIAL (uncommitted, film only). Top 6587, below 6588.",
"MEASURED mean luma of this cut: 6587 %.1f against %.1f; 6588 %.1f against %.1f (6586: %.1f against %.1f)."%(R[6587]['s'],R[6587]['t'],R[6588]['s'],R[6588]['t'],R[6586]['s'],R[6586]['t'])]
tiles=[]
for i,(f,n) in enumerate([('30.48',6587),('30.50',6588)]):
    tiles.append([f'/tmp/j0-f/ab-{f}.png',[1450,168,1870,592],1,0,i*444,"%d FINAL, corner at film px, AS IT STANDS, %.1f"%(n,R[n]['s'])])
    tiles.append([f'/tmp/P2-f/ab-{f}.png',[1450,168,1870,592],1,430,i*444,"%d FINAL, corner at film px, TRIAL, %.1f"%(n,R[n]['t'])])
json.dump({"w":850,"head":head,"tiles":tiles},open('/tmp/spec-lightB.json','w'))
