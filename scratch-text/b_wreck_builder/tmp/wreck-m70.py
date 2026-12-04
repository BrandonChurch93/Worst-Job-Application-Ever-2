# measures of one frame of mine against the join's same frame (draft 960 by 540): returns a dict and the button's box
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def load(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
def button(j):
    R, G, B = j[..., 0], j[..., 1], j[..., 2]
    org = (R > 200) & (G > 70) & (G < 140) & (B < 70)
    lab, n = nd.label(org); sz = nd.sum(org, lab, range(1, n + 1)); k = int(np.argmax(sz)) + 1
    return nd.binary_fill_holes(lab == k)
def arrow(j, m, box):
    # his white head: the largest pure white piece left of the button (within 430 px of its left end at the home view, scaled by the button's width at other lenses), in both pictures;
    # his black limbs: near-black px in the join's picture within 70 px of the head
    x0, y0, x1, y1 = box; s = (x1 - x0 + 1) / 175.0; cy = (y0 + y1) // 2
    w = (j.min(2) > 238) & (m.min(2) > 238); keepbox = np.zeros_like(w); keepbox[max(0, int(cy - 140 * s)):int(cy + 80 * s), max(0, int(x0 - 430 * s)):int(x0 + 12 * s)] = True; w &= keepbox
    lab, n = nd.label(w)
    if n == 0: return None
    sz = nd.sum(w, lab, range(1, n + 1)); k = int(np.argmax(sz)) + 1
    if sz[k - 1] < 150 * s * s: return None
    head = lab == k
    near = nd.binary_dilation(head, iterations=max(4, int(70 * s)))
    blk = (j.max(2) < 30) & near
    lab2, n2 = nd.label(blk | head); keep = np.zeros_like(head)
    for i in range(1, n2 + 1):
        piece = lab2 == i
        if piece.sum() >= 40 * s * s and (nd.binary_dilation(piece, iterations=max(2, int(14 * s))) & head).any(): keep |= piece
    return keep | head
def measure(jp, mp):
    j, m = load(jp), load(mp); d = np.abs(j - m).max(2) > 0
    up = (m - j).max(2) > 8
    out = {'mean': m.mean(), 'jmean': j.mean()}
    b = button(j); ys, xs = np.where(b); out['box'] = (xs.min(), ys.min(), xs.max(), ys.max())
    out['face'] = int((d & b).sum()); out['facepx'] = int(b.sum())
    ring = nd.binary_dilation(b, iterations=10) & ~b; out['ring'] = int((d & ring).sum()); out['ringpx'] = int(ring.sum())
    hring = nd.binary_dilation(b, iterations=17) & ~nd.binary_dilation(b, iterations=7); out['hring_up'] = int((up & hring).sum()); out['hringpx'] = int(hring.sum()); out['hring_lv'] = (round(float(j[hring].mean()), 1), round(float(m[hring].mean()), 1))
    # the housing: the dark rim round the face in the join's picture (within 10 px, darker than 90)
    house = ring & (j.mean(2) < 90) & nd.binary_dilation(b, iterations=7); out['house'] = int((d & house).sum()); out['housepx'] = int(house.sum())
    # the words Click to submit: dark letters on the pale floor above the button
    x0, y0, x1, y1 = out['box']; cx = (x0 + x1) // 2
    sc = (x1 - x0 + 1) / 175.0; reg = np.zeros_like(b); reg[max(0, int(y0 - 300 * sc)):max(0, int(y0 - 250 * sc)), max(0, int(cx - 110 * sc)):int(cx + 110 * sc)] = True
    let = reg & (j.mean(2) < 120); out['letters'] = int((d & let).sum()); out['letterspx'] = int(let.sum())
    lr = nd.binary_dilation(let, iterations=10) & ~let; out['words10'] = int((d & lr).sum()); out['words10px'] = int(lr.sum()); out['words_up'] = int((up & lr).sum())
    a = arrow(j, m, out['box'])
    if a is None: out['arrow'] = None
    else:
        core = nd.binary_erosion(a, iterations=1)
        out['arrow'] = int((d & core).sum()); out['arrowpx'] = int(core.sum())
        ar = nd.binary_dilation(a, iterations=10) & ~a; out['arrow10'] = int((d & ar).sum()); out['arrow10px'] = int(ar.sum()); out['arrow_up'] = int((up & ar).sum()); out['arrow_lv'] = (round(float(j[ar].mean()), 1), round(float(m[ar].mean()), 1))
        ys, xs = np.where(a); out['abox'] = (xs.min(), ys.min(), xs.max(), ys.max())
    out['all'] = int(d.sum())
    # the five things the Builder and the critic named, each by itself. face: the orange of the cap 2 px inside its edge in the join's picture, without the word; word: the white px in it;
    # edge: from there out to 9 px past the orange (the cap's rim rows, the 1 px slit between cap and housing where the ground under the button is seen, and the housing);
    # ring: the 10 px of ground beyond that.
    dist = nd.distance_transform_edt(~b); core = nd.binary_erosion(b, iterations=2); wj = core & (j.min(2) > 150); sgn = (m - j).max(2)
    out['f_face'] = (int((d & core & ~wj).sum()), int((core & ~wj).sum())); out['f_word'] = (int((d & wj).sum()), int(wj.sum()))
    e9 = max(4.0, 9.0 * (out['box'][2] - out['box'][0] + 1) / 175.0); out['e9'] = round(e9, 1)
    z2 = (dist <= e9) & ~core; out['f_edge'] = (int((d & z2).sum()), int(z2.sum()), int((np.abs(j - m).max(2)[z2] > 8).sum()), int((sgn[z2] > 8).sum()))
    z3 = (dist > e9) & (dist <= e9 + 10); out['f_ring'] = (int((d & z3).sum()), int(z3.sum()), int((sgn[z3] > 8).sum()), round(float(j[z3].mean()), 1), round(float(m[z3].mean()), 1))
    # the word Submit: white px inside the face, and how many pieces
    wd = b & (m.min(2) > 215); lab, n = nd.label(wd); out['word'] = int(wd.sum()); out['pieces'] = n
    fc = b & ~nd.binary_dilation(wd, iterations=3); out['facecol'] = tuple(int(v) for v in np.median(m[fc], axis=0))
    return out
if __name__ == '__main__':
    import sys
    J, M = sys.argv[1], sys.argv[2]
    for f in sys.argv[3].split(','):
        o = measure(f'{J}/f{f}.png', f'{M}/f{f}.png'); print(f, o)
