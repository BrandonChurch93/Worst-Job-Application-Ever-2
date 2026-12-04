import sys, numpy as np
from PIL import Image
def load(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
for name, f, cx, cy, r in (('ab-29.80.png', 6546, 990, 314, 160), ('ab-35.87.png', 6910, 962, 533, 222)):
    base = load('/tmp/woff-d/' + name); old = load('/tmp/w8-d/' + name); new = load('/tmp/w9-d/' + name)
    H, W, _ = base.shape
    yy, xx = np.mgrid[0:H, 0:W]
    rho = np.hypot(xx - cx, yy - cy)
    th = np.degrees(np.arctan2(yy - cy, xx - cx))
    for tag, im in (('w8 (wide 0.085, side 0 to 1)', old), ('w9 (px 13.5, side 0.5 to 1)', new)):
        d = np.abs(im - base).sum(2)
        ch = d > 24
        inside = ch & (rho < 0.8 * r)
        ring = ch & (rho >= 0.8 * r) & (rho <= r + 6)
        out = ch & (rho > r + 6)
        print(f, tag, 'px changed over 24 levels: inside 0.8 r', int(inside.sum()), '| rim 0.8 r to r+6', int(ring.sum()), '| outside r+6', int(out.sum()))
        if ring.sum():
            rr = rho[ring]; print('   changed rim px lie', '%.1f to %.1f px from the middle' % (rr.min(), rr.max()))
            # heart: angle bin with most change
            bins = np.zeros(72)
            for b in range(72):
                m = ring & (th >= -180 + b * 5) & (th < -175 + b * 5)
                bins[b] = d[m].sum()
            hb = int(bins.argmax()); ha = -177.5 + hb * 5
            lit = [i for i in range(72) if bins[i] > 0.05 * bins.max()]
            print('   heart at %.0f degrees (0 right, 90 down); bins of 5 degrees with over a twentieth of the heart: %d (%d degrees)' % (ha, len(lit), len(lit) * 5))
            m = ring & (np.abs(((th - ha + 180) % 360) - 180) < 4)
            rs = rho[m]; print('   width along the radius at the heart: %.1f to %.1f px (%.1f px)' % (rs.min(), rs.max(), rs.max() - rs.min()))
            strong = m & (d > 0.5 * d[m].max())
            print('   heart colour (median of the strong half):', tuple(int(x) for x in np.median(im[strong], axis=0)), 'was', tuple(int(x) for x in np.median(base[strong], axis=0)))
        # the arrow's face: bright near-white px inside 0.6 r on the base
        face = (rho < 0.62 * r) & (base.min(2) > 150) & (base.max(2) - base.min(2) < 40)
        print('   face px', int(face.sum()), 'median without', tuple(int(x) for x in np.median(base[face], axis=0)), 'with', tuple(int(x) for x in np.median(im[face], axis=0)), 'px of the face over 235 in every channel: without', int((base[face].min(1) > 235).sum()), 'with', int((im[face].min(1) > 235).sum()))
