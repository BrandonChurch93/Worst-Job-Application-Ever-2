import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def measure(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(int); H, W = a.shape[:2]; s = W / 1920
    org = (a[..., 0] > 190) & (a[..., 1] > 60) & (a[..., 1] < 160) & (a[..., 2] < 110) & (a[..., 0] - a[..., 2] > 110)
    org = ndi.binary_opening(org, iterations=2)
    lab, n = ndi.label(org); sizes = ndi.sum(org, lab, range(1, n + 1)); cap = lab == (1 + int(np.argmax(sizes)))
    ys, xs = np.nonzero(cap); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    med = np.median(a[cap], axis=0).astype(int).tolist()
    th = [np.median(a[cap & (np.arange(W)[None, :] >= x0 + (x1 - x0) * i / 3) & (np.arange(W)[None, :] < x0 + (x1 - x0) * (i + 1) / 3)], axis=0).astype(int).tolist() for i in range(3)]
    hull = ndi.binary_fill_holes(ndi.binary_closing(cap, iterations=int(12 * s)))
    white = hull & (a.min(axis=2) > 200)
    white = ndi.binary_opening(white, iterations=1)
    wy, wx = np.nonzero(white)
    dark = (a.sum(axis=2) < 150)
    box = (slice(max(0, y0 - int(120 * s)), min(H, y1 + int(40 * s))), slice(max(0, x0 - int(160 * s)), int(wx.min())))
    dl, dn = ndi.label(dark[box]); 
    fist = None
    if dn:
        ds = ndi.sum(dark[box], dl, range(1, dn + 1))
        # the dark blob that overlaps the cap hull most
        ov = ndi.sum(hull[box], dl, range(1, dn + 1)); i = int(np.argmax(ov))
        if ov[i] > 0:
            fm = np.zeros_like(dark); fm[box] = dl == i + 1; fist = fm
    out = {'cap box': (int(x0), int(x1), int(y0), int(y1)), 'cap wide': int(x1 - x0 + 1), 'share': round((x1 - x0 + 1) / W, 3), 'cap px': int(cap.sum()), 'median': med, 'thirds': th,
           'word box': (int(wx.min()), int(wx.max()), int(wy.min()), int(wy.max())), 'word wide': int(wx.max() - wx.min() + 1), 'word tall': int(wy.max() - wy.min() + 1), 'cap lowest px under edge': int(H - 1 - y1)}
    if fist is not None:
        dist = ndi.distance_transform_edt(~white); fy, fx = np.nonzero(fist & hull)
        if len(fx):
            out['fist on cap px'] = int(len(fx)); out['fist on cap box'] = (int(fx.min()), int(fx.max()), int(fy.min()), int(fy.max()))
            out['gap fist to word nearest'] = round(float(dist[fist & hull].min()), 1)
            rows = (fy >= wy.min()) & (fy <= wy.max())
            out['gap level (S left minus fist right in the word rows)'] = int(wx.min() - fx[rows].max()) if rows.any() else None
    return out
if __name__ == '__main__':
    for p in sys.argv[1:]:
        print(p.split('/')[-2] + '/' + p.split('/')[-1]); [print('  ', k, v) for k, v in measure(p).items()]
