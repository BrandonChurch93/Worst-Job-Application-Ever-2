# the way he came in the picture by frame, over several lengths of his way. usage: way.py DIR f...
import sys, json, numpy as np
d=sys.argv[1]; prev=None
print('frame rate  | per length of way (balls): angle in the picture (deg, 0 right, 90 up) / share seen')
for f in sys.argv[2:]:
    try: c=json.load(open(f'{d}/{f}.json'))
    except Exception: continue
    x=c.get('pfx'); m=c.get('pfxCam')
    if not x or not m: print(f,'no body'); continue
    M=np.array(m).reshape(4,4).T
    hv=(M@np.array(x['P']+[1.0]))[:3]; eh=-hv/np.linalg.norm(hv)
    row=[]
    for L,fi,dx,dy,dz in x['out']:
        w=(M@np.array([dx,dy,dz,0.0]))[:3]; n=np.linalg.norm(w)
        if n==0: row.append('   -   '); continue
        w/=n; wp=w-eh*np.dot(w,eh); row.append('%4.0f/%.2f (%.0ff)'%(np.degrees(np.arctan2(wp[1],wp[0])),np.linalg.norm(wp),fi))
    scr='' if prev is None else ' screen %4.0f deg %3.0f px'%(np.degrees(np.arctan2(c['ballY']-prev[1],prev[0]-c['ballX'])),np.hypot(c['ballX']-prev[0],c['ballY']-prev[1]))
    print(f, '%.2f'%x['rate'], '%.2f'%x['bodyK'], ' | '.join(row), scr, 'ball %.0f,%.0f d %.0f'%(c['ballX'],c['ballY'],c['ballScreenPx']))
    prev=(c['ballX'],c['ballY'])
