# scratch: on a checkout of the builder's head, a copy of the take's tool whose round one is the finder (find.mjs), and a copy of round one's
# module that hands its state to a hook right after the left slingshot's kick
import os
root = os.environ.get('FINDROOT', '/home/user/workspace/film') + '/'
s = open(root + 'pipeline/change002/pinball-take.mjs').read()
a = "import { roundOne } from './pinball-take-round.mjs'\n"
assert s.count(a) == 1
open(root + 'pipeline/change002/zz-take2.mjs', 'w').write(s.replace(a, "import { roundOne } from '/home/user/workspace/film/out/t12/find.mjs'\n"))
s = open(root + 'pipeline/change002/pinball-take-round.mjs').read()
a = "  name('kickUp', t4, 'blow', left.th.id)\n"
assert s.count(a) == 1
open(root + 'pipeline/change002/zz-round2.mjs', 'w').write(s.replace(a, a + "  if (H.hook) return H.hook({ a1, a2, h1, h2, s1, s2, t1, t2, t3, t4, left, back, his })\n"))
