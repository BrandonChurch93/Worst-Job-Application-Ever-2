import sys; sys.path.insert(0,'/tmp')
import numpy as np, json
import railsag2 as r
from railsag2 import Fs, onhelix, cross, W, proj
for name in sys.argv[1:]:
    D=json.load(open('/tmp/rail-%s.json'%name)); row={}
    for f in Fs:
        if not onhelix(f): continue
        q,rr,inside=cross(D[str(f)],f); row[f]=(inside,q,rr)
    hit=[f for f in row if row[f][0]>0]; runs=[]
    for f in hit:
        if runs and f==runs[-1][1]+1: runs[-1][1]=f
        else: runs.append([f,f])
    c=D['6611']; v=np.array(c['eye'])-W(r.A['6611']['page'])
    al=[proj(D[str(f)],W(r.A[str(f)]['page'])) for f in Fs]
    step=max(np.linalg.norm(np.array(D[str(f)]['eye'])-np.array(D[str(f-1)]['eye'])) for f in Fs[1:])
    print(name,'lip over his disc on',', '.join('%d..%d'%tuple(x) for x in runs) or 'none','(%d)'%len(hit),'| lens %.1f deg over his level on 6611'%np.degrees(np.arcsin(v[2]/np.linalg.norm(v))),'| he x %.0f..%.0f y %.0f..%.0f ball px %.0f..%.0f'%(min(a[0] for a in al),max(a[0] for a in al),min(a[1] for a in al),max(a[1] for a in al),min(2*270/np.tan(np.radians(20))*48/a[2] for a in al),max(2*270/np.tan(np.radians(20))*48/a[2] for a in al)),'| eye z lowest %.0f, most eye px a frame %.1f'%(min(D[str(f)]['eye'][2] for f in Fs),step))
    for f in (6609,6613,6617): print('   ',f,'he at %.0f,%.0f ball %.0f px, lip points %d'%(al[f-6564][0],al[f-6564][1],2*270/np.tan(np.radians(20))*48/al[f-6564][2],row[f][0] if f in row else -1))
