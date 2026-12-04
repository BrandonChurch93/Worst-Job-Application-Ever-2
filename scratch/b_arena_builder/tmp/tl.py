p='src/arena/lava/index.ts'; L=open(p).read().split('\n')
def find(sub):
    i=[k for k,l in enumerate(L) if sub in l]; assert len(i)==1, (sub, i); return i[0]
i=find("spat.visible = spitList.length > 0 && frame >= POWER_BURST"); L.insert(i+1, "    spat.visible = false // TESTLINE")
i=find("lavaBeamK.value.set(B.reach, burns * s.lava)"); L.insert(i+1, "    lavaBeamK.value.y = 0 // TESTLINE")
i=find("lavaSurge.value.set(hero ?"); L.insert(i+1, "    lavaSurge.value.w = 0 // TESTLINE")
i=find("if (line) crossings(line.from, line.to).forEach((p, j) => add('blast'"); L.insert(i, "  if (false as boolean) // TESTLINE")
open(p,'w').write('\n'.join(L))
p='src/arena/lava/slabs.ts'; L=open(p).read().split('\n')
i=find("if (share > 0) for (const pulse of [POWER_BURST, ...POWER_PULSES])"); L.insert(i, "    if (false as boolean) // TESTLINE")
open(p,'w').write('\n'.join(L))
