import sys, numpy as np; sys.path.insert(0,'/tmp')
import coil18 as h, coil13 as t
def M(y):
    t.ROLL=float(y[12]); return h.met(list(y[:6]),list(y[6:12]),0)
def f(y):
    m=M(y)
    p=max(0,118-m['slo'])+max(0,m['yhi']-357)*3+max(0,183-m['ylo'])*3+max(0,488-m['ex'][0])+max(0,m['ex'][1]-610)
    p+=m['cutearly']*3+max(0,m['cutrun']-3)*3+max(0,35.5-m['pitch0'])*6+max(0,0.56-m['floor0'])*100+max(0,0.56-m['floor'])*100
    p+=max(0,m['grey']-0.10)*200+max(0,m['police']-0.09)*200+max(0,104-m['turn'])*5+max(0,m['turn']-130)*2
    p+=m['front']*5+m['behind']*1.0+len(m['across'])*0.3+max(0,2.5-m['near'])*20+(20 if m['inbox'] else 0)+max(0,m['east']-9.9)*20+m['ring']*1.0
    p+=max(0,m['roof']-m['roof0']-3)*8+m['roof0']*8+max(0,20-m['xlo'])+max(0,m['xhi']-940)+max(0,m['shi']-230)+y[12]*0.3
    return p
def show(x):
    m=M(x); print('pen %.1f | '%f(x)+' '.join('%.2f'%v for v in x))
    print('   ball %d..%d y %d..%d x %d..%d endx %d..%d board early %d run %d floor %.2f/%.2f police %.2f grey %.2f turn %d pitch %.0f/%.0f roofcut %d front %d behind %d across %d ring %d'%(m['slo'],m['shi'],m['ylo'],m['yhi'],m['xlo'],m['xhi'],m['ex'][0],m['ex'][1],m['cutearly'],m['cutrun'],m['floor'],m['floor0'],m['police'],m['grey'],m['turn'],m['pitch0'],m['pitch1'],m['roof'],m['front'],m['behind'],len(m['across']),m['ring']))
if __name__=='__main__':
    if sys.argv[1]=='show': show([float(v) for v in sys.argv[2:15]]); sys.exit()
    rng=np.random.default_rng(int(sys.argv[1])); n=int(sys.argv[2])
    x=np.array([float(v) for v in sys.argv[3:16]])
    step=np.array([5,0.2,0.2,0.15,0.15,0.15, 5,0.15,0.15,0.1,0.1,0.1, 2])
    best=f(x)
    for i in range(n):
        y=x+rng.normal(size=13)*step*(rng.random(13)<0.35)*(0.4 if i>n*0.6 else 1)
        y[12]=min(14,max(0,y[12])); y=np.round(y,2)
        p=f(y)
        if p<best: best=p; x=y
    show(x)
