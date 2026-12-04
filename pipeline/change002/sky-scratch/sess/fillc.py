import sys, subprocess
t=sys.argv[1]
import os
subprocess.check_call(['python3','/tmp/sess/fill2.py',t], env={**os.environ,'UK':'0.35','UD':'60'})
p=t+'/tests/c8s-sky.test.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep("import { BEYOND, boltOf, channelOf,","import { BEYOND, bedWhole, boltOf, channelOf,")
rep("  it('leaves the plates of the far ground out of every row of the film that starts from 36 degrees above or more,",
"""  it('draws the far ground under the page too in the film\\'s first row only, from the frame after ARRIVAL to that row\\'s cut, and never on the site', () => {
    const first = ROWS.find((r) => r.from === CUE.ARRIVAL + 1)!
    expect(first.until).toBeGreaterThan(first.from)
    expect(bedWhole(null)).toBe(false)
    for (let f = SCENE.first; f <= CUE.ARRIVAL; f++) expect(bedWhole(f)).toBe(false)
    for (let f = first.from; f < first.until; f++) expect(bedWhole(f)).toBe(true)
    for (let f = first.until; f <= SCENE.last; f++) expect(bedWhole(f)).toBe(false)
  })

  it('leaves the plates of the far ground out of every row of the film that starts from 36 degrees above or more,""")
open(p,'w').write(s)
