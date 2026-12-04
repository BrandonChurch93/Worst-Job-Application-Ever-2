import math, re, itertools, numpy as np, aim9t as a, aim9u as u
a.T.clear()
for l in open('/home/user/.perplexity/attachments/57323eed8253469ca4e7dd3ea37bdb17/WHERE-HE-IS-9044-9098.md'):
    m=re.match(r'(\d{4}) mid ([\d.]+) ([\d.]+) y (\d+)',l)
    if m: a.T[int(m[1])]=(float(m[2]),float(m[4]),float(m[3]))
P0=a.grid(185,372,38,0,210)
KEY=[9060,9062,9063,9064,9065,9066,9068,9072,9076,9080,9084,9088,9090]
def ev(fov,d,k,A,lift,frames=KEY,full=False):
    r=u.ev(fov,d,k,k,A,lift,frames=frames,full=full,pm=0)
    return r
if __name__=='__main__':
    import sys
    r=ev(50,395/2/math.tan(25*a.R),0.9,(1100,300),5,full=True)
    print('W2 as drawn: worst room',round(r[0]),'gap',round(r[1])); [print(x) for x in r[2]]
