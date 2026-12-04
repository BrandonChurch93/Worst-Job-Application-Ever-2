# The wreck helper: the pane's lines into an index.ts, written IN PLACE (the file keeps its inode and its hard links).
import sys
p=sys.argv[1]
s=open(p).read()
if 'panesNow' in s: print(p,'already has them'); sys.exit(0)
a="now, pieceGeometry, pieceStuff, puffGeometry, puffStuff, type Puff } from './stuff'"
assert s.count(a)==1
s=s.replace(a,"now, PANE, panesNow, pieceGeometry, pieceStuff, puffGeometry, puffStuff, type Puff } from './stuff'")
a="    rafts.forEach((raft, i) => {\n"
assert s.count(a)==1
s=s.replace(a,"    // (stuff.ts PANE: no light of the heat under a lying pane of glass; each drawn pane's place is written there below, where its body is posed)\n    let paneSlot = 0\n    for (const at of panesNow.at.value) at.w = 0\n"+a)
a="          raft.panes!.setMatrixAt(n, m4)\n"
assert s.count(a)==1
s=s.replace(a,a+"          if (paneSlot < PANE.most) { panesNow.at.value[paneSlot]!.set(l.x, l.y, l.turn, now.after.value); panesNow.size.value[paneSlot]!.set(l.size, l.size * l.flat); paneSlot++ }\n")
f=open(p,'r+'); f.seek(0); f.write(s); f.truncate(); f.close()
print(p,'written')
