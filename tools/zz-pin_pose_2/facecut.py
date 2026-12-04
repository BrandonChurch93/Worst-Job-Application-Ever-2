import cv2, numpy as np, sys
from PIL import Image
def cut(path, cx, cy, save=None):
    a = cv2.imread(path)
    x0, y0 = int(round(cx)) - 60, int(round(cy)) - 60
    c = cv2.resize(a[y0:y0+120, x0:x0+120], (360, 360), interpolation=cv2.INTER_CUBIC)
    m = np.zeros(c.shape[:2], np.uint8); bg = np.zeros((1, 65), np.float64); fg = np.zeros((1, 65), np.float64)
    cv2.grabCut(c, m, (60, 60, 240, 240), bg, fg, 6, cv2.GC_INIT_WITH_RECT)
    f = ((m == 1) | (m == 3)).astype(np.uint8)
    k, lab, st, _ = cv2.connectedComponentsWithStats(f)
    if k > 1: f = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    e = cv2.erode(f, np.ones((3, 3), np.uint8), iterations=6)
    px = c[e > 0][:, ::-1]
    if save is not None:
        o = c.copy(); o[e > 0] = (255, 0, 255); save.append(np.hstack([c, o]))
    return np.median(px, 0) if len(px) else None, int(e.sum())
if __name__ == '__main__':
    import json
    tiles = []
    for spec in sys.argv[2:]:
        name, path, cx, cy = spec.split(',')
        med, npx = cut(path, float(cx), float(cy), tiles)
        print(name, None if med is None else [int(round(v)) for v in med], 'pixels', npx)
    cv2.imwrite(sys.argv[1], np.vstack([np.hstack(tiles[i:i+4] + [np.zeros_like(tiles[0])] * (4 - len(tiles[i:i+4]))) for i in range(0, len(tiles), 4)]))
