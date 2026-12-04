import sys
for f in sys.argv[1:]:
    t=open(f).read()
    a="""  // The roof: its burst is the largest thing the pay-out does, to every side and high, with a flash that stands `flashLife` frames; nothing pours
  // after it (the coins that go down the table go with him: streamCoins).
"""
    b="""  // The roof: its burst is the largest thing the pay-out does (ruling T108 a: the largest thing in the picture after HQ), to every side and high,
  // thrown `lead` frames ahead so that it is wide on its own frame, its coins `size` against the old table's coin, with a flash that stands
  // `flashLife` frames. After it `flow` coins a frame keep coming from the roof while he goes down the table (ruling T108 b); the coins that go
  // down the table with him are streamCoins'.
"""
    assert t.count(a)==1; t=t.replace(a,b)
    a=""" *  pipe's mouth, coins go with him: under and behind him, none between the lens and him. Call it on every frame; outside those frames it draws
 *  nothing."""
    b=""" *  pipe's mouth, coins go with him: under and behind him, none between the lens and him; and from `winLand` the pay-out comes down the table
 *  with him into the drain's mouth (LEAD, above). Call it on every frame; outside those frames it draws nothing."""
    assert t.count(a)==1; t=t.replace(a,b)
    open(f,'w').write(t)
