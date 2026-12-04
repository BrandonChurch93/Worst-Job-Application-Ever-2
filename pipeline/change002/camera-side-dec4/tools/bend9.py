import math
def sm(x): return x*x*(3-2*x)
def ctrl(S,M,E,kf=(8600-8516)/167):
    k=sm(kf); out=[]
    for i,(s,m,e) in enumerate(zip(S,M,E)):
        if i==4: s,m,e=math.log(s),math.log(m),math.log(e)
        c=(m-(1-k)**2*s-k*k*e)/(2*k*(1-k)); out.append(math.exp(c) if i==4 else c)
    return out
def at(S,C,E,f):
    k=sm((f-8516)/167); out=[]
    for i,(s,c,e) in enumerate(zip(S,C,E)):
        if i==4: s,c,e=math.log(s),math.log(c),math.log(e)
        v=(1-k)**2*s+2*k*(1-k)*c+k*k*e; out.append(math.exp(v) if i==4 else v)
    return out
