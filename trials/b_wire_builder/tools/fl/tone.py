exec(open('/tmp/fl/bc-box.py').read())
exec(open('/tmp/fl/bc-count.py').read().split("def cnt")[0])
f=12885
c=im(path('cb',f)); t=im(path('tip',f))
k=cap(c); print('cap',k[:4])
d=(t-c)
r,g,b=c[:,:,0],c[:,:,1],c[:,:,2]
m=np.zeros(c.shape[:2],bool); m[k[1]:k[3]+1,k[0]:k[2]+1]=True
print('cap box: mean signed diff by channel',[round(float(d[:,:,i][m].mean()),2) for i in range(3)],'std',[round(float(d[:,:,i][m].std()),2) for i in range(3)])
print('whole: mean signed',[round(float(d[:,:,i].mean()),2) for i in range(3)],'std',[round(float(d[:,:,i].std()),2) for i in range(3)], 'px differing',int((np.abs(d).max(axis=2)>0).sum()),'of',d.shape[0]*d.shape[1],'by 8+',int((np.abs(d).max(axis=2)>=8).sum()))
# is it noise: correlation of diff between neighbours
dd=d[:,:,0].astype(float); a=dd[:, :-1].ravel(); bb=dd[:,1:].ravel()
print('neighbour correlation of the red diff, whole', round(float(np.corrcoef(a,bb)[0,1]),3))
h=np.bincount((d[:,:,0][m]+10).clip(0,20),minlength=21); print('red diff histogram in the cap box, -10..10', h.tolist())
# flat sample: a row across the cap
y=(k[1]+k[3])//2; print('row',y,'red diff x',k[0]+20,'..',k[0]+50, d[y,k[0]+20:k[0]+50,0].tolist())
