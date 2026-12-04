# stand: a spark of the stand is put where the film frame's first sample put it (the ball's place, the picture's axes and the time of that sample), so with the held view it is one picture in every sample and no fan of copies. usage: p177n.py TREE (files at 177m)
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'
s=open(L).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
i=s.index("    if (held > 0 && level > 0 && pic) {\n      const K = CALM.spark\n"); j=s.index("    // The heat round it, and the true light it throws on the table.\n",i)
blk=s[i:j]
blk=rep(blk,"      const K = CALM.spark\n","""      const K = CALM.spark
      // All the samples of one film frame put the sparks as its first sample did: the same time, the same place of the ball, the same axes of the picture.
      const t0 = frameStart(time)
      if (SPARKED.first !== t0) {
        SPARKED.first = t0
        SPARKED.pic = pic.slice()
        SPARKED.at = [path[0]!, path[1]!, path[2]!]
      }
      const sp = SPARKED.pic
      const sa = SPARKED.at
""")
blk=rep(blk,"const u = time / life + chance(c, 272)","const u = t0 / life + chance(c, 272)")
blk=rep(blk,"const ln = pic[6]! *","const ln = sp[6]! *")
old=blk[blk.index("          put(2, path[0]! + pic[3]!"):blk.index("\n",blk.index("          put(2, path[0]! + pic[3]!"))]
new=old.replace("path[0]!","sa[0]!").replace("path[1]!","sa[1]!").replace("path[2]!","sa[2]!").replace("pic[","sp[")
# the speed inside the loop is named sp too: rename the loop's own
assert blk.count("const sp = Math.min(span(K.speed")==1
blk=blk.replace(old,new)
blk=blk.replace("const sp = Math.min(span(K.speed","const fast = Math.min(span(K.speed").replace("const dist = sp * (age","const dist = fast * (age").replace("const v = sp * (1 -","const v = fast * (1 -")
assert "pic[" not in blk.split("SPARKED.at = ")[1], 'pic left'
s=s[:i]+blk+s[j:]
s=rep(s,"const HELD_STEP = 1 / 200\n","""const HELD_STEP = 1 / 200
// The time of the first put of the film frame a time belongs to (the same rule as hold's), and what the stand's sparks were put with then.
const FRAME = { last: -1, first: -1 }
function frameStart(time: number): number {
  const d = time - FRAME.last
  if (d < 0 || d > HELD_STEP) FRAME.first = time
  FRAME.last = time
  return FRAME.first
}
const SPARKED: { first: number; pic: number[]; at: number[] } = { first: -2, pic: [], at: [0, 0, 0] }
""")
open(L,'w').write(s); print('patched',T)
