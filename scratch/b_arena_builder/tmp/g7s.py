# usage: g7s.py JOINTAG TAG[,TAG2] f1,f2,... : the trial's melt ALONE. The trial changes the seams and nothing else, so the px where the trial's picture
# differs from the join's by over 24 levels in a channel are the seams as the trial draws them (the scorch round the button, the sky, the rubble are the
# same in both and drop out). Inside those px: red px (R over 140, R over 1.6 B), hot px (R over 200, G over 110), the mean of R + G over the red px,
# and the summed R + G of the red px in thousands. Beside each: the step from the frame before, in 100.
import sys, numpy as np
from PIL import Image
J, tags, frames = sys.argv[1], sys.argv[2].split(','), [int(x) for x in sys.argv[3].split(',')]
L = lambda f, t: np.asarray(Image.open('/tmp/p197-%d-%s.png' % (f, t)).convert('RGB')).astype(int)
was = {}; top = {}
for f in frames:
    try: j = L(f, J)
    except FileNotFoundError: print('%d | join none' % f); continue
    row = '%d' % f
    for t in tags:
        try: a = L(f, t)
        except FileNotFoundError: row += ' | %s none' % t; continue
        d = np.abs(a - j).max(axis=2) > 24
        m = d & (a[..., 0] > 140) & (a[..., 0] > 1.6 * a[..., 2])
        h = m & (a[..., 0] > 200) & (a[..., 1] > 110)
        r = int(m.sum()); lt = (a[..., 0] + a[..., 1])[m]; s = lt.sum() / 1000.0
        step = ''
        if t in was: step = ' (red %+.1f, sum %+.1f)' % (100.0 * (r - was[t][0]) / max(1, was[t][0]), 100.0 * (s - was[t][1]) / max(1e-9, was[t][1]))
        was[t] = (r, s); top[t] = max(top.get(t, 0), s)
        row += ' | %s differs %d red %d hot %d mean %.0f sum %.0fk = %.0f in 100 of its fullest%s' % (t, int(d.sum()), r, int(h.sum()), lt.mean() if r else 0, s, 100.0 * s / max(1e-9, top[t]), step)
    print(row)
