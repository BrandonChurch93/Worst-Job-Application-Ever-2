exec(open('/tmp/k1/p4.py').read().split("sub('s3-bars")[0])
K="keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], "
def rep(folder, pred, newlines):
    p='/tmp/k1/fs/src/scenes/fight/'+folder+'/lens.ts'
    s=open(p).read(); L=s.split('\n'); idx=[i for i,l in enumerate(L) if pred(l)]
    assert idx, (folder, 'none')
    last = idx[-1]==len([l for l in L if l.strip().startswith('{ id')])-1+min(i for i,l in enumerate(L) if l.strip().startswith('{ id'))
    tail_comma = L[idx[-1]].rstrip().endswith(',')
    new=[('  '+n if not n.startswith('  ') else n) for n in newlines]
    new=[n.rstrip().rstrip(',')+',' for n in new]
    if not tail_comma: new[-1]=new[-1].rstrip(',')
    L[idx[0]:idx[-1]+1]=new
    open(p,'w').write('\n'.join(L)); print(folder, len(idx), '->', len(new))
H5="he: [[515, 650, 150], [515, 650, 150]], "
rep('s8-bars-046-055', lambda l: "id: 'FI-07'" in l, [
"{ id: 'FI-07', "+K+"from: '52.1', until: '53.1', follow: true, "+H5+"a: { on: 'boss', az: -115, el: 38, lift: 110, tall: 420, fov: 45, open: 0, over: [0.75, 0.8], ease: [0, 1] }, b: { on: 'boss', az: -128, el: 50, lift: 110, tall: 320, fov: 45, open: 0 } }"])
rep('s8-bars-046-055', lambda l: "id: 'FI-08'" in l and "from: '53.2'" in l, [
"{ id: 'FI-08', "+K+"from: '53.2', until: '53.3', follow: true, "+H5+"a: { on: 'boss', az: -88, el: 32, lift: 100, tall: 400, fov: 45, open: 0 } }"])
rep('s8-bars-046-055', lambda l: "id: 'FI-09'" in l and "from: '55.2'" in l, [
"{ id: 'FI-09', "+K+"from: '55.2', until: '55.3', he: [[497, 712, 82], [497, 712, 82]], a: { on: 'arena', at: [815, 665], az: -72, el: 20, lift: 115, tall: 400, fov: 50, open: 0 } }"])
p='/tmp/k1/fs/src/scenes/fight/s8-bars-046-055/lens.ts'
s=open(p).read(); assert s.count("side: -0.22, a: { on: 'arrow', az: -62")==2; s=s.replace("side: -0.22, a: { on: 'arrow', az: -62","side: -0.1, a: { on: 'arrow', az: -62"); open(p,'w').write(s)
rep('s2-bars-009-016', lambda l: "id: 'R1-02'" in l, [
"{ id: 'R1-02', from: '10.1', until: '10.3', he: [[1150, 560, 200], [1050, 560, 300]], side: 0.14, a: { on: 'boss', az: -100, el: 55, lift: 130, tall: 380, fov: 40, open: 0 } }",
"{ id: 'R1-02', from: '10.3', until: '11.1', follow: true, he: [[1150, 560, 200], [1050, 560, 300]], side: 0.14, a: { on: 'boss', az: -100, el: 55, lift: 130, tall: 380, fov: 40, open: 0, over: [0, 0.3], ease: [0, 1] }, b: { on: 'arrow', az: -100, el: 45, lift: 0, tall: 440, fov: 40, open: 0 } }"])
rep('s4-bars-025-032', lambda l: "id: 'R2-02'" in l, [
"{ id: 'R2-02', keep: ['pane.0'], from: '27.1', until: '27.3', follow: true, he: [[640, 540, 200], [300, 517, 0]], side: -0.2, a: { on: 'arrow', az: -100, el: 10, lift: 20, tall: 400, fov: 45, open: 0 } }",
"{ id: 'R2-02', keep: ['pane.0'], from: '27.3', until: '28.2+', he: [[640, 540, 200], [300, 517, 0]], a: { on: 'arena', at: [370, 520], az: -130, el: 14, lift: 110, tall: 420, fov: 45, open: 0 } }"])
rep('s4-bars-025-032', lambda l: "id: 'R2-04'" in l, [
"{ id: 'R2-04', from: '29.1', until: '30.1', he: [[505, 763, 138], [721, 767, 180], [742, 540, 533], [760, 540, 560], [718, 540, 300]], a: { on: 'arena', at: [625, 735], az: -85, el: 8, lift: 95, tall: 240, fov: 45, open: 0, over: [0.17, 0.42], ease: [0, 1] }, b: { on: 'arena', at: [735, 565], az: -100, el: 2, lift: 385, tall: 560, fov: 55, open: 0 } }"])
rep('s6-bars-035-041', lambda l: "id: 'FR-04'" in l, [
"{ id: 'FR-04', from: '38.1', until: '38.3', he: [[700, 585, 150], [1215, 585, 250]], follow: true, a: { on: 'arrow', az: -138, el: 22, lift: 60, tall: 300, fov: 50, open: 0 } }",
"{ id: 'FR-04', from: '38.3', until: '39.1', he: [[700, 585, 150], [1215, 585, 250]], follow: true, a: { on: 'arrow', az: -60, el: 58, lift: 20, tall: 300, fov: 45, open: 0 } }"])
rep('s6-bars-035-041', lambda l: "id: 'FR-07'" in l, [
"{ id: 'FR-07', from: '41.1', until: '41.4', he: [[1000, 639, 0], [950, 649, 0], [902, 658, 0], [902, 658, 0], [902, 658, 0]], side: -0.22, a: { on: 'arrow', az: -135, el: 3, lift: 70, tall: 260, fov: 50, open: 0 } }",
"{ id: 'FR-07', from: '41.4', until: '42.1', follow: true, he: [[1000, 639, 0], [950, 649, 0], [902, 658, 0], [902, 658, 0], [902, 658, 0]], side: -0.1, a: { on: 'arrow', az: -100, el: 12, lift: 30, tall: 460, fov: 45, open: 0 } }"])
