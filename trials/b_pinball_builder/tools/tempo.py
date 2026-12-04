import sys, json
hz=240
CLOCK=dict(stop=3.3,gone=6.9,skips=[[9.45,0.9],[12.6,0.15],[13.3,0.75],[23.4,1.3],[31.3,0.5]])
st=lambda s: round(s*hz)
def sceneOf(film):
    n=st(film)
    if n<=st(CLOCK['stop']): return film
    if n<=st(CLOCK['gone']): return st(CLOCK['stop'])/hz
    m=st(CLOCK['stop'])+n-st(CLOCK['gone'])
    for k in CLOCK['skips']:
        if m>=st(k[0]): m+=st(k[1])
    return m/hz
def filmOf(scene):
    if scene<=CLOCK['stop']: return scene
    cut=sum(max(0,min(k[1],scene-k[0])) for k in CLOCK['skips'])
    return scene-cut+CLOCK['gone']-CLOCK['stop']
def build(slows,ease,most=60):
    soft=lambda u:(lambda k:k*k*(3-2*k))(max(0,min(1,u)))
    def rate(sc):
        r=1
        for a,b,q in slows:
            if a<=sc<b: r=1-(1-q)*soft((sc-a)/ease)*soft((b-sc)/ease)
        return r
    plain=[0]; first=[0]; n=0; c=0
    for j in range(1,round(most*hz)+1):
        c+=rate(sceneOf(n/hz))
        if c>=1-1e-9: c-=1; n+=1; first.append(j)
        plain.append(n)
    return plain,first
def newframe(first,oldframe):
    # old film frame -> new film frame (scene start 4758), by the first page step of the frame
    n=(oldframe-4758)*4
    return 4758+first[n]/4
if __name__=='__main__':
    slows=json.loads(sys.argv[1]); ease=float(sys.argv[2])
    plain,first=build(slows,ease)
    for f in [int(x) for x in sys.argv[3:]]:
        print(f, '%.2f'%newframe(first,f))
