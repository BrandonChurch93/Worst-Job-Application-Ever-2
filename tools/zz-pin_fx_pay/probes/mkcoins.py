import re,sys
old=open('wja/src/scenes/pinball/kit/fx-pay.ts').read()
d=open('/tmp/scr.diff').read().split('\n')
hunks=[];cur=None
for l in d[2:]:
    if l.startswith('@@'):
        cur=[];hunks.append(cur)
    elif cur is not None and l!='' or (cur is not None and l==''): 
        if l=='' : continue
        cur.append(l)
def blocks(h):
    o='\n'.join(x[1:] for x in h if x[0] in ' -')
    n='\n'.join(x[1:] for x in h if x[0] in ' +')
    return o,n
keep=[4,5,6,10,11,12,13,14,15,16,17,18]
assert len(hunks)==27,len(hunks)
t=old
for i in keep:
    o,n=blocks(hunks[i-1])
    assert t.count(o)==1,(i,t.count(o))
    t=t.replace(o,n)
def rep(a,b):
    global t
    assert t.count(a)==1,(a[:60],t.count(a))
    t=t.replace(a,b)
# roof numbers (hunk 2, the roof's line only)
o=[x[1:] for x in hunks[1] if x.startswith('-  roof:')][0]; n=[x[1:] for x in hunks[1] if x.startswith('+  roof:')][0]
rep(o,n)
# soft flag: uniform, declaration, ring, pose
rep("uHalo: { value: 0 }, uReach","uHalo: { value: 0 }, uSoft: { value: 0 }, uReach")
rep("uniform float uOpen;\nuniform float uHalo;\nuniform float uReach;","uniform float uOpen;\nuniform float uHalo;\nuniform float uSoft;\nuniform float uReach;")
rep("  float ring = exp(-pow((d - ringAt) * 16.0, 2.0)) * die * (1.0 - u);","  // A glow that stands (the gold in the drain's mouth) has no ring: it is light, not a drawn round.\n  float ring = exp(-pow((d - ringAt) * 16.0, 2.0)) * die * (1.0 - u) * (1.0 - uSoft);")
rep("      u.uHalo!.value = v[9] ?? 0\n","      u.uHalo!.value = v[9] ?? 0\n      u.uSoft!.value = v[10] ?? 0\n")
# the shards' material needs the band too
rep("payGrain: { value: GRAIN.shard }, uGold","payGrain: { value: GRAIN.shard }, payBand: { value: KEEP_BAND }, uGold")
open('/tmp/fx-coins.ts','w').write(t)
