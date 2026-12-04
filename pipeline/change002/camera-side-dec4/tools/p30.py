import re,sys
P='/tmp/k1/fs/src/scenes/fight/'
def rep(folder, pred, newlines):
    p=P+folder+'/lens.ts'
    s=open(p).read(); L=s.split('\n'); idx=[i for i,l in enumerate(L) if pred(l)]
    assert idx, (folder,'none'); assert idx==list(range(idx[0],idx[-1]+1)), 'not contiguous'
    tail=L[idx[-1]].rstrip().endswith(',')
    new=['  '+n.strip().rstrip(',')+',' for n in newlines]
    if not tail: new[-1]=new[-1].rstrip(',')
    L[idx[0]:idx[-1]+1]=new; open(p,'w').write('\n'.join(L)); print(folder,len(idx),'->',len(new))
K="keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], "
H5="he: [[515, 650, 150], [515, 650, 150]], "
