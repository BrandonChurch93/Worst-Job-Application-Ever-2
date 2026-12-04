import sys, math, numpy as np, him, views, grid, scan
R=grid.R
def ground(c,px,py):
    eye,f,r,u,k=c; d=f*k+r*(px-960)-u*(py-540)
    if d[2]>=0: return None
    t=-eye[2]/d[2]; g=eye+d*t; return (g[0]+960, 540-g[1])
def page(c):
    bad=[]
    for px,py in [(0,0),(1920,0),(0,1080),(1920,1080),(960,0),(960,1080),(0,540),(1920,540)]:
        g=ground(c,px,py)
        if g is None or not(0<=g[0]<=1920 and 0<=g[1]<=1080): bad.append((px,py,None if g is None else (round(g[0]),round(g[1]))))
    return bad
def rep(name,v,frames):
    c=him.cam(views.raw(v)); e=grid.ev(v,frames)
    pr=views.state(views.box(c,330,486,730,520)); br=views.state(views.box(c,440,534,620,588))
    print(name,v,'| model him w %d top %d bot %d x %d..%d | mouth (%d,%d) | glass %.2f | mark %s prompt %s browse %s knob (%d,%d) | off page: %s'%(e['w'],e['top'],e['bot'],e['x0'],e['x1'],e['m'][0],e['m'][1],e['glass'],e['mark'],pr,br,e['kn'][0],e['kn'][1],page(c) or 'none'))
if __name__=='__main__':
    for line in sys.stdin:
        p=line.split()
        if p and p[0][0]!='#': rep(p[0],[float(x) for x in p[1:9]],[int(x) for x in p[9].split(',')])
