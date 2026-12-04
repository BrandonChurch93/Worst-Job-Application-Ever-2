import json, sys, numpy as np
a=np.array(json.load(open(sys.argv[1]))['0']); b=np.array(json.load(open(sys.argv[2]))['0'])
def un(a,b):
    out=[]
    for r in a:
        d=np.hypot(b[:,0]-r[0], b[:,1]-r[1])+np.abs(b[:,2]-r[2])+np.abs(b[:,3]-r[3])
        if d.min()>2: out.append(r)
    return np.array(out) if out else np.zeros((0,4))
ua=un(a,b); ub=un(b,a)
print(f"{sys.argv[1]}: {len(a)} pieces; {sys.argv[2]}: {len(b)}")
for n,u in (("only in the first",ua),("only in the second",ub)):
    if len(u)==0: print(n, 0); continue
    px=u[:,0]+960; py=540-u[:,1]
    print(f"{n}: {len(u)}; longest {u[:,3].max():.0f} px, over 20 px long {int((u[:,3]>20).sum())}, over 60 px {int((u[:,3]>60).sum())}; highest {u[:,2].max():.0f} px over the floor; page x {px.min():.0f} to {px.max():.0f}, page y {py.min():.0f} to {py.max():.0f}")
    big=u[np.argsort(-u[:,3])][:6]
    print("   largest:", "; ".join(f"({r[0]+960:.0f},{540-r[1]:.0f}) {r[3]:.0f} px" for r in big))
