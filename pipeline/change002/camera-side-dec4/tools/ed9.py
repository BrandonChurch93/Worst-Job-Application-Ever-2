import re
exec(open('/tmp/k1/tr.py').read())
def sub(folder, old, new, n=1):
    p=P+folder+'/lens.ts'; s=open(p).read(); assert s.count(old)==n,(old,s.count(old)); open(p,'w').write(s.replace(old,new))
S8='s8-bars-046-055'
# end
sub(S8,"from: '54.2', until: '55.4', he","from: '54.2', until: '55.4+', he")
sub(S8,"{ id: 'FI-10', from: '55.4', until: '55.4a'","{ id: 'FI-10', from: '55.4+', until: '55.4a'")
# bars 46 to 48 above the plate
sub(S8,"a: { on: 'arrow', az: -62, el: 8, lift: 30, tall: 170, fov: 45, open: 0 } }","a: { on: 'arrow', az: -62, el: 8, lift: -12, tall: 225, fov: 45, open: 0 } }")
sub(S8,"a: { on: 'arrow', az: -62, el: 8, lift: 30, tall: 170, fov: 45, open: 0, over: [0, 0.12], ease: [0, 1] }, b: { on: 'arrow', az: -75, el: 12, lift: 45, tall: 250, fov: 45, open: 0 }","a: { on: 'arrow', az: -62, el: 8, lift: -12, tall: 225, fov: 45, open: 0, over: [0, 0.12], ease: [0, 1] }, b: { on: 'arrow', az: -75, el: 12, lift: -6, tall: 260, fov: 45, open: 0 }")
sub(S8,"at: [800, 632], az: -90, el: 4, lift: 95, tall: 300","at: [800, 632], az: -90, el: 4, lift: 44, tall: 300",2)
sub(S8,"at: [760, 636], az: -90, el: 2, lift: 100, tall: 275","at: [760, 636], az: -90, el: 2, lift: 40, tall: 275",2)
sub(S8,"at: [709, 640], az: -90, el: 0, lift: 105, tall: 250","at: [709, 640], az: -90, el: 0, lift: 37, tall: 250")
sub(S8,"a: { ...SIDE, lift: 55, tall: 250 }","a: { ...SIDE, lift: -8, tall: 250 }")
sub(S8,"az: -78, el: 25, lift: 45, tall: 310","az: -78, el: 25, lift: 0, tall: 310")
sub(S8,"az: -78, el: 20, lift: 55, tall: 230","az: -78, el: 20, lift: -10, tall: 230")
# bar 15 and 29
sub('s2-bars-009-016',"a: { on: 'arena', at: [1000, 600], az: -90, el: 2, lift: 380, tall: 640, fov: 36","a: { on: 'arena', at: [1000, 600], az: -90, el: 45, lift: 380, tall: 400, fov: 36")
sub('s4-bars-025-032',"b: { on: 'arena', at: [735, 565], az: -100, el: 2, lift: 385, tall: 560, fov: 55","b: { on: 'arena', at: [735, 565], az: -100, el: 45, lift: 300, tall: 420, fov: 55")
sub('s4-bars-025-032',"{ id: 'R2-05', from: '30.1', until: '31.1',","{ id: 'R2-05', from: '30.1', until: '31.1', jolt: ['30.3', '30.3+', '30.4'],")
# bars 17 to 20
S3='s3-bars-017-024'
sub(S3,"{ id: 'WU-01', keep: ['pane.0', 'pillar.2'], from: '17.1', until: '18.3', he: [[390, 520, 0], [330, 518, 0]], a: { on: 'arena', at: [400, 522], az: -112, el: 32, lift: 20, tall: 270, fov: 45, open: 0 } }","{ id: 'WU-01', keep: ['pane.0', 'pillar.2'], from: '17.1', until: '18.3', he: [[390, 520, 0], [330, 518, 0]], side: -0.25, a: { on: 'arrow', az: -138, el: 26, lift: 20, tall: 320, fov: 50, open: 0 }, b: { on: 'arrow', az: -150, el: 24, lift: 20, tall: 230, fov: 50, open: 0 } }")
sub(S3,"a: { on: 'arrow', az: -150, el: 24, lift: 40, tall: 230, fov: 50, open: 0 } }","a: { on: 'arrow', az: -150, el: 24, lift: 20, tall: 230, fov: 50, open: 0 } }")
sub(S3,"at: [490, 565], az: -105, el: 71, lift: 70, tall: 350","at: [490, 592], az: -70, el: 62, lift: 70, tall: 350",2)
k=P+'kit/lens.ts'; s=open(k).read()
a="side?: number; out?"; assert s.count(a)==1; s=s.replace(a,"side?: number; jolt?: readonly string[]; out?")
a="  const drop = r.a.drop ?? 0\n"; assert s.count(a)==1; s=s.replace(a,"  const drop = (r.a.drop ?? 0) + joltOf(r, at.n)\n")
a="export function shotOf("; assert s.count(a)==1
s=s.replace(a,"const JOLT = [0.014, -0.008, 0.004] as const\nconst joltOf = (r: LensRow, n: number): number => {\n  let j = 0\n  for (const m of r.jolt ?? []) { const d = n - frameOf(m); if (d >= 0 && d < 3) j += JOLT[d]! }\n  return j\n}\n\n"+a)
open(k,'w').write(s)
