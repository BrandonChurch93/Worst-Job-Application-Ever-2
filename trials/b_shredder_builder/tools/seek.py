import sys, itertools, math, him, views, grid, fam
R=grid.R
def seek(name,frames,tilts,azs,ds,tipAt,mouthAt,mark,fov=22,roll=0,tz=14,top=5):
    res=[]
    for tilt,az,d,dx,dy in itertools.product(tilts,azs,ds,range(-40,41,8),range(0,121,8)):
        v=[tilt,az,d,dx,dy,tz,fov,roll]; c=him.cam(views.raw(v))
        if fam.page(c): continue
        mk=views.state(views.box(c,640,827,696,838,36))
        if mk!=mark: continue
        if views.state(views.box(c,330,486,730,520))=='CUT' or views.state(views.box(c,440,534,620,588))=='CUT': continue
        kn=him.proj(c,732.7,825,44)
        if 640<kn[0]<1280 and 360<kn[1]<720: continue
        m=him.proj(c,668,800,34)
        tips=[him.proj(c,R[f]['x'],R[f]['y'],R[f]['z']+20) for f in frames]
        tx=sum(t[0] for t in tips)/len(tips); ty=sum(t[1] for t in tips)/len(tips)
        if min(t[1] for t in tips)<60 or min(t[0] for t in tips)<120 or max(t[0] for t in tips)>1800: continue
        sc=math.hypot(tx-tipAt[0],ty-tipAt[1])+math.hypot(m[0]-mouthAt[0],m[1]-mouthAt[1])
        res.append((sc,v,(round(tx),round(ty)),(round(m[0]),round(m[1])),(round(kn[0]),round(kn[1]))))
    res.sort(key=lambda t:t[0])
    for r in res[:top]: print(name,r[1],'tip',r[2],'mouth',r[3],'knob',r[4],'score %.0f'%r[0])
if __name__=='__main__':
    seek('round',[2533,2556,2579],[50,56],[150,160],[270,300,330],(820,260),(1000,1000),'OUT')
    seek('wide',[2587,2610,2633],[56,62],[195,205],[240,270,300],(1100,280),(900,1010),'OUT')
    seek('near',[2641,2664,2688],[44,50],[170,180],[220,250],(960,330),(1000,1150),'OUT')
    seek('last',[2696,2720,2742],[52,58],[165,172],[300,330],(900,220),(960,860),'WHOLE')
    seek('bite',[2750,2756,2762],[14,20],[180],[280,320],(900,330),(980,1000),'OUT')
    seek('drag',[2766,2792,2806,2820],[34,40],[0,8],[280,310],(760,330),(1150,760),'OUT',fov=26)
