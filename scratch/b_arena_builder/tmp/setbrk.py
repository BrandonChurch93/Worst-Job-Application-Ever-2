import sys,re
cell,a0,a1,torn,fine,sx,sy=sys.argv[1:8]
p='/tmp/smk/src/arena/lava/under.ts'; s=open(p).read()
n=re.subn(r"export const LAVA_DAY_BREAK = \{ cell: [\d.]+, at: \[[\d.]+, [\d.]+\] as readonly \[number, number\], torn: [\d.]+, fine: [\d.]+, seed: \[[\d.]+, [\d.]+\]",
 "export const LAVA_DAY_BREAK = { cell: %s, at: [%s, %s] as readonly [number, number], torn: %s, fine: %s, seed: [%s, %s]"%(cell,a0,a1,torn,fine,sx,sy), s)
assert n[1]==1; open(p,'w').write(n[0]); print('set')
