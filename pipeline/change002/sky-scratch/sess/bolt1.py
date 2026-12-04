import sys
p='/tmp/p18/src/arena/beyond.ts'; s=open(p).read()
body=sys.argv[1]
def rep(a,b):
    global s
    assert s.count(a)==1, a[:70]
    s=s.replace(a,b)
rep("      { cue: 'FALL', after: 0, big: true, to: ['pillar.1', [1140, 300], [770, 285], [1215, 825]] },","      { cue: 'FALL', after: 0, big: true, to: ['pillar.1', [1140, 300], [770, 285], [1215, 825]], body: [%s] },"%body)
rep("  if (body) for (let i = 0; i < s.boss[2]; i++) for (const z of [0, s.boss[1] / 2, s.boss[1]]) {\n    const turn = (i / s.boss[2]) * Math.PI * 2, q = lens(view.boss.x + Math.cos(turn) * s.boss[0], view.boss.y + Math.sin(turn) * s.boss[0], z)",
    "  const own = n < b.at.length ? (b.at[n] as { body?: readonly number[] }).body : undefined, ring = own ?? s.boss\n  if (body) for (let i = 0; i < s.boss[2]; i++) for (const z of [0, ring[1]! / 2, ring[1]!]) {\n    const turn = (i / s.boss[2]) * Math.PI * 2, q = lens(view.boss.x + Math.cos(turn) * ring[0]!, view.boss.y + Math.sin(turn) * ring[0]!, z)")
open(p,'w').write(s); print('bolt1 applied',body)
