exec(open('/tmp/fl/bc-box.py').read())
exec(open('/tmp/fl/bc-count.py').read().split("def cnt")[0])
for f in sorted(set(F+X+S)):
    c=im(path('cb',f)); t=im(path('tip',f)); p=im(path('port',f))
    dtp=np.abs(t-p).max(axis=2); m=dtp>=8
    if m.sum()==0:
        print('played %d: tip and port the same by 8+ (px differing at all: %d)'%(f,int((dtp>0).sum()))); continue
    dpc=np.abs(p-c).max(axis=2); dtc=np.abs(t-c).max(axis=2)
    ys,xs=np.nonzero(m)
    print('played %d: port differs from tip by 8+ on %d px, box (%d, %d, %d, %d). On those px: port within 8 levels of cb4be3a6 on %d, tip within 8 levels of cb4be3a6 on %d; neither on %d'%(f,int(m.sum()),xs.min(),ys.min(),xs.max(),ys.max(),int((dpc[m]<8).sum()),int((dtc[m]<8).sum()),int(((dpc[m]>=8)&(dtc[m]>=8)).sum())))
