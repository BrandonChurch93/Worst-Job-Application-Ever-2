import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def word(path, part=(0.45, 1.0)):
    a = np.asarray(Image.open(path).convert('RGB')).astype(float); H, W = a.shape[:2]
    org = (a[..., 0] > 190) & (a[..., 1] > 60) & (a[..., 1] < 160) & (a[..., 2] < 110) & (a[..., 0] - a[..., 2] > 110)
    org = ndi.binary_opening(org, iterations=2); lab, n = ndi.label(org); sizes = ndi.sum(org, lab, range(1, n + 1)); cap = lab == (1 + int(np.argmax(sizes)))
    hull = ndi.binary_fill_holes(ndi.binary_closing(cap, iterations=max(2, int(12 * W / 1920))))
    hull = ndi.binary_erosion(hull, iterations=max(1, int(4 * W / 1920)))
    lum = a.min(axis=2); white = hull & (lum > 200); white = ndi.binary_opening(white, iterations=1)
    wy, wx = np.nonzero(white); x0, x1, y0, y1 = wx.min(), wx.max(), wy.min(), wy.max()
    xa, xb = x0 + (x1 - x0) * part[0], x0 + (x1 - x0) * part[1]
    sel = white & (np.arange(W)[None, :] >= xa) & (np.arange(W)[None, :] <= xb)
    w = np.clip((lum - 150) / 105, 0, 1) * ndi.binary_dilation(sel, iterations=2)
    yy, xx = np.mgrid[0:H, 0:W]
    return {'box': (int(x0), int(x1), int(y0), int(y1)), 'cx': float((w * xx).sum() / w.sum()), 'cy': float((w * yy).sum() / w.sum()), 'n': int(white.sum()), 'W': W}
if __name__ == '__main__':
    prev = None
    for p in sys.argv[1:]:
        m = word(p); s = 1920 / m['W']
        print(p.split('/')[-2], p.split('/')[-1], 'box', m['box'], 'white px', m['n'], 'centre of the right half at 1920: x %.2f y %.2f' % (m['cx'] * s, m['cy'] * s))
