# strip.py DIR OUT FIRSTFRAME LASTFRAME STEP COLS headfile : every tile whole frame at 1440/COLS wide, labelled by film frame
import sys,json,os
d,out,a,b,st,cols,headf=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6]),sys.argv[7]
extra=json.load(open(sys.argv[8])) if len(sys.argv)>8 else {}
tw=1440//cols; sc=tw/960; th=round(540*sc)
tiles=[]
for i,f in enumerate(range(a,b+1,st)):
    sec=(f-4758)/60+0.0001
    p='%s/ab-%.2f.png'%(d,sec)
    assert os.path.exists(p),p
    tiles.append([p,[0,0,960,540],sc,(i%cols)*tw,(i//cols)*(th+17),('%d'%f)+extra.get(str(f),'')])
json.dump({'w':1440,'head':open(headf).read().strip().split('\n'),'tiles':tiles},open('/tmp/strip-spec.json','w'))
os.system('python3 /tmp/sheetp.py /tmp/strip-spec.json %s'%out)
