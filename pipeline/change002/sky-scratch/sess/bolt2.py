import sys
p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
extra=sys.argv[1]
def rep(a,b):
    global s
    assert s.count(a)==1, a[:70]
    s=s.replace(a,b)
rep("      { cue: 'FALL', after: 0, big: true, to: ['pillar.1', [1140, 300], [770, 285], [1215, 825]] },","      { cue: 'FALL', after: 0, big: true, to: ['pillar.1', [1140, 300], [770, 285], [1215, 825]], %s },"%extra)
rep("  if (body) for (let i = 0; i < s.boss[2]; i++) for (const z of [0, s.boss[1] / 2, s.boss[1]]) {\n    const turn = (i / s.boss[2]) * Math.PI * 2, q = lens(view.boss.x + Math.cos(turn) * s.boss[0], view.boss.y + Math.sin(turn) * s.boss[0], z)",
    "  const own = n < b.at.length ? (b.at[n] as { body?: readonly number[] }).body : undefined, ring = own ?? s.boss\n  if (body) for (let i = 0; i < s.boss[2]; i++) for (const z of [0, ring[1]! / 2, ring[1]!]) {\n    const turn = (i / s.boss[2]) * Math.PI * 2, q = lens(view.boss.x + Math.cos(turn) * ring[0]!, view.boss.y + Math.sin(turn) * ring[0]!, z)")
rep("    const aim = b.aim[n % b.aim.length]!\n","    const aim = (b.at[n] as { aim?: number } | undefined)?.aim ?? b.aim[n % b.aim.length]!\n")
rep("    const sharpAt = bolt.visible && down && glows > 0 && frame !== null ? ","    const sharpAt = bolt.visible && down && glows > 0 && frame !== null && !(bo.at[called.n] as { soft?: boolean } | undefined)?.soft ? ")
rep("  const turn = Math.atan2(fy - (PAGE.h / 2 - lens.eye[1]), fx - (lens.eye[0] - PAGE.w / 2)) + Math.PI / 2\n","  const turn = Math.atan2(fy - (PAGE.h / 2 - lens.eye[1]), fx - (lens.eye[0] - PAGE.w / 2)) + Math.PI / 2 + ((b.at[n] as { flip?: boolean } | undefined)?.flip ? Math.PI : 0)\n")
open(p,'w').write(s); print('bolt2 applied',extra)
