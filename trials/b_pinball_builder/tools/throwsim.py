import json, math, numpy as np
D=json.load(open('/tmp/throw-cams.json')); BALL=96
C={r['F']:r for r in D}
def proj(F,q):
    r=C[F]; e=np.array(r['eye']); t=np.array(r['target']); up=np.array(r['up'])
    fw=(t-e)/np.linalg.norm(t-e); rt=np.cross(fw,up); rt/=np.linalg.norm(rt); u=np.cross(rt,fw)
    f=270/math.tan(r['fov']*math.pi/360); d=np.array(q)-e; w=d@fw
    return np.array([480+f*(d@rt)/w, 270-f*(d@u)/w, w, f/w])
def chance(serial,n):
    v=math.sin(serial*127.1+n*311.7)*43758.5453123; return v-math.floor(v)
def thrown(out,up,fall,start,t):
    land=(up+math.sqrt(up*up+2*fall*start))/fall
    return (out*t, max(0,start+up*t-0.5*fall*t*t)) if t<=land else (out*land,0)
if __name__=='__main__':
    for F in range(6908,6926):
        r=C[F]; h=proj(F,r['hero'])
        print(F,'eye',[round(x) for x in r['eye']],'fov',r['fov'],'hero film %.0f,%.0f deep %.0f ball %.0f px'%(h[0],h[1],h[2],BALL*h[3]))
        for b in r['bursts']:
            p=proj(F,b['at']); print('   ',b['id'],'age %.1ff'%(b['age']*60),'serial',b['serial'],'at',[round(x) for x in b['at']],'film %.0f,%.0f deep %.0f; ball there %.0f px'%(p[0],p[1],p[2],BALL*p[3]))
    print(C[6917]['steel'][:8])
