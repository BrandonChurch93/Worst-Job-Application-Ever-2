L='clean/src/table/real/lights/pinfx.ts'; C='clean/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(src,old,new,cnt=1):
    assert src.count(old)==cnt,(src.count(old),old[:80])
    return src.replace(old,new)
c=rep(c,"crownOffGo: [0.1, 0.45, 0.3, 0.5, 0.5, 0.3, 0.35], crownLead: [0.1, 0.5, 0.12]","crownOffGo: [0.12, 0.5, 0.3, 0.5, 0.5, 0.4, 0.3], crownLead: [0.06, 0.4, 0.02]")
c=rep(c,"crownOff: [[-0.38, 1.1, 0.3], [0.58, 0.72, 0.26], [-0.02, 0.5, 0.24], [-0.95, 0.6, 0.2]]","crownOff: [[-0.38, 1.1, 0.2], [0.58, 0.72, 0.17], [-0.02, 0.5, 0.15], [-0.95, 0.6, 0.13]]")
open(C,'w').write(c)
s=rep(s,"const sp = Math.min(span(K.speed, chance(kk, 276)) * BALL, room / (0.5 * life))","const sp = Math.min(span(K.speed, chance(kk, 276)) * BALL, room / ((0.5 + 0.5 * K.slows) * life))")
open(L,'w').write(s); print('ok')
