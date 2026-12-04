import sys,re,numpy as np
sys.path.insert(0,'/tmp'); import coil3 as c3
tree=sys.argv[1]; v=list(map(float,sys.argv[2:14])); p0=v[:6]; p1=v[6:]; ez=sys.argv[14] if len(sys.argv)>14 else None
(e0,a0),(e1,a1)=c3.ends(p0),c3.ends(p1)
p=tree+'/src/pages/step3/views.ts'; s=open(p).read()
s,n=re.subn(r"coil: \{ eye: \[[^\]]*\], at: \[[^\]]*\] \}", "coil: { eye: %s, at: %s }"%(e0,a0), s); assert n==1; open(p,'w').write(s)
p=tree+'/src/pages/step3/moves.ts'; s=open(p).read()
s,n=re.subn(r"\{ shot: 'street-coil', nth: 0, tier: 2, [^\n]*?\] \},", "{ shot: 'street-coil', nth: 0, tier: 2, round: true,%s eye: %s, at: %s },"%(' ease: %s,'%ez if ez else '',e1,a1), s); assert n==1; open(p,'w').write(s)
print('coil from',e0,a0,'to',e1,a1)
