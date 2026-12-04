import sys
exec(open('/tmp/k1/tr.py').read())
def setrows(A,B):
    p=P+'s8-bars-046-055/lens.ts'; L=open(p).read().split('\n')
    def g(t): return "a: { on: 'arena', at: [%d, %d], az: %s, el: %s, lift: %s, tall: %s, fov: %s, open: 0 } },"%tuple(t)
    assert "id: 'FI-04'" in L[13] and "id: 'FI-05'" in L[14]
    L[13]="  { id: 'FI-04', from: '49.1', until: '50.1', he: [[600, 644, 0], [600, 644, 0]], "+g(A)
    L[14]="  { id: 'FI-05', out: ['pillar.3'], from: '50.1', until: '51.1', he: [[600, 644, 0], [600, 644, 0]], "+g(B)
    open(p,'w').write('\n'.join(L))
A=[eval(x) for x in sys.argv[1].split(',')]; B=[eval(x) for x in sys.argv[2].split(',')]
setrows(A,B)
dump('12033,12060,12146,12147,12205,12261')
