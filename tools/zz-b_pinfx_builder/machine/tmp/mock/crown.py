import sys, numpy as np
from PIL import Image
from mock import *
P = dict(
 crown=[[-1.2,-0.2,0.5,0.16,0.25,0,1],[-0.95,-0.1,0.8,0.2,0.2,0,0.94],[-0.62,0.2,1.2,0.25,-0.15,0,1],[-0.3,-0.2,0.6,0.18,0.22,0,0.93],[0.02,0.12,1.7,0.28,-0.2,0,1],[0.36,-0.2,0.75,0.2,0.1,0,1],[0.7,0.2,1.3,0.25,-0.2,0,0.95],[1.0,-0.05,0.6,0.18,0.15,0,1],[1.22,0.2,0.45,0.15,-0.2,0,1]],
 out=0.1, foot=0.5, quick=[30,34], flow=[16,20], torn=[1.1,1.0,0.0], gaps=[-0.46,0.53], rim=[0.14,0.26,1.3,1.75],
 heat=[[0.62,0.045,0.0],[0.8,0.085,0.008],[1.35,0.42,0.03],[1.45,0.85,0.1],[1.5,1.3,0.6]],
 wob=0.0, point=0.7, edge=0.3, deep=1.3, new=1)
def fb1(x, y): return 0.5 + 0.6 * (noise(x, y) - 0.5)
def flame(P, px, py, t, phi, lean, tall, wide, bend, idn):
    sx, sy = np.sin(phi) * 0.96, np.cos(phi) * 0.96
    dx, dy = np.sin(lean), np.cos(lean); nx, ny = dy, -dx
    gx, gy = px - sx, py - sy
    BR = P.get('breath', [0.5, 0.75])
    lt = tall * (BR[0] + BR[1] * np.clip((fb1(t * P['quick'][0] + idn * 17.0, idn * 5.3) - 0.5) * 2.6 + 0.5, 0, 1))
    al = (gx * dx + gy * dy) / lt; ac = np.clip(al, 0, 1)
    sway = (fb1(ac * 2.2 - t * P['quick'][1] + idn * 31.0, idn * 9.1) - 0.5) * 1.2 * ac * lt
    bow = bend + (fb1(t * P['quick'][0] * 0.8 + idn * 3.0, idn * 13.7) - 0.5) * 0.5
    b = gx * nx + gy * ny - bow * ac * ac * lt - sway
    if P['wob'] > 0: b = b - (fbm(ac * 6.5 - t * P['quick'][1] * 1.7 + idn * 7.7, idn * 4.3) - 0.5) * P['wob'] * wide * ss(0.05, 0.3, ac)
    wa = wide * np.power(1 - ac, P['point']) * (1 + P['foot'] * (1 - ss(0, 0.3, ac)))
    sd = wa - np.hypot(b, np.minimum(al, 0) * lt) - np.maximum(al - 1, 0) * lt
    return sd, al, b / np.maximum(wa, 0.02)
def crown(P, px, py, t, seed=0.3, lean=0.0, age=0.0):
    best = np.full(px.shape, -9.0); by = np.zeros(px.shape); bz = np.zeros(px.shape)
    inTo = np.ones(px.shape); hot = np.full(px.shape, 2.0)
    for k, c in enumerate(P['crown']):
        sd, al, z = flame(P, px, py, t, c[0], lean * P.get('leanShare', [0.4, 0.6])[0] + c[1] + P['out'] * c[0], c[2], c[3], lean * P.get('leanShare', [0.4, 0.6])[1] + c[4], k + 1 + seed)
        m = sd > best; best = np.where(m, sd, best); by = np.where(m, al, by); bz = np.where(m, z, bz)
        hot = np.minimum(hot, mix(2.0, np.maximum(al, 0), ss(0, 0.1, sd)))
        if c[6] < 1:
            inTo = np.minimum(inTo, 1 - (1 - c[6]) * (0.6 + 0.8 * fbm(t * 9.0, k * 3.7 + 0.5 + seed)) * np.maximum(0, 1 - np.power(z + (fbm(t * 7.0, k * 5.1 + 2.5 + seed) - 0.5) * 0.4, 2) / 0.1) * (al <= 0.2))
    phiP = np.arctan2(px, py); rr = np.hypot(px, py); rad = rr - 0.96
    R = P['rim']; ends = 1 - ss(R[2], R[3], np.abs(phiP))
    hb = (R[0] + R[1] * fbm(phiP * 3.0 + seed * 5.0, t * P['quick'][0])) * ends * mix(1.0, 0.35, ss(0.7, 1.3, np.abs(phiP)))
    m = hb - rad > best; best = np.where(m, hb - rad, best); by = np.where(m, np.clip(rad / 1.2, 0, 1), by); bz = np.where(m, 0.5, bz)
    best = best - (1 - ends) * 0.5 * (1 - ss(0, 0.6, rad))
    sd = best; al = np.clip(np.minimum(by, hot), 0, 1.4)
    fx_, fy_ = np.sin(lean * 0.6), np.cos(lean * 0.6); ax_, ay_ = fy_, -fx_
    F = P['flow']
    n1 = fbm(px * 2.4 - fx_ * t * F[0] + seed * 13.0, py * 2.4 - fy_ * t * F[0] + seed * 13.0)
    n2 = fbm(px * 8.0 - fx_ * t * F[1] + seed * 29.0, py * 8.0 - fy_ * t * F[1] + seed * 29.0)
    st = fbm((px * ax_ + py * ay_) * 11.0 + seed * 3.0, (px * fx_ + py * fy_) * 1.6 - t * F[1])
    T = P['torn']
    dens = sd / 0.2 - (n1 - 0.42) * T[0] * (0.15 + al) - (n2 - 0.45) * T[1] * 0.45 * (1 - ss(0.35, 0.8, al)) - (st - 0.5) * T[2] * (0.2 + al) * (1 - P.get('stTip', 0.0) * ss(0.45, 0.85, al))
    notch = np.zeros(px.shape)
    for k, g in enumerate(P['gaps']):
        notch = np.maximum(notch, 1 - ss(0.02, 0.075, np.abs(phiP - g - (fbm(t * 6.0, k * 7.3 + 1.1 + seed) - 0.5) * 0.12)))
    dens = dens - notch * 4.0 * (1 - ss(0.08, 0.38, rad)) - 0.5 * ss(0.75, 1.1, al) + 0.45 * age
    H = P['heat']
    if P['new'] == 1:
        fa = ss(0.0, P['edge'], dens)
        fa = fa * ss(inTo - 0.05 + (n2 - 0.5) * 0.05, inTo + (n2 - 0.5) * 0.05, rr)
        fa = fa * (1 - P.get('thin', 0.8) * ss(0.5, 1.0, al))
        MV = P.get('move', [0.0, 0.0, 0.0])
        depth = ss(0.1 + MV[0] * age, P['deep'] + MV[1] * age, dens)
        heart = (1 - ss(0.1, P.get('heartW', 0.35), np.abs(bz))) * ss(-0.02, 0.12, al) * (1 - ss(0.08, P.get('heartH', 0.3), al)) * ss(0.4, 1.2, dens) * (1 - MV[2] * age)
        heat = P.get('h0', 0.1) + depth * (P.get('h1', 0.5) - P.get('h2', 0.3) * ss(0.3, 0.95, al)) * (0.75 + 0.5 * st) + P.get('h3', 0.35) * heart * (0.3 + 1.4 * st)
    elif P['new'] == 2:
        # Three tones in every tongue: a yellow core in its lower half, orange round it, deep red at tip and edge; brightness falls from root to tip. The tip breaks into loose licks and thins.
        K = P['k2']
        lick = fbm(bz * K['lickAcross'] + seed * 17.0 + np.floor(phiP * 3.0) * 5.0, al * K['lickAlong'] - t * F[1] * 0.6)
        dens = dens - K['lick'] * ss(K['lickFrom'][0], K['lickFrom'][1], al) * ss(0.42, 0.62, lick) * 3.0
        fa = ss(0.0, P['edge'], dens)
        fa = fa * ss(inTo - 0.05 + (n2 - 0.5) * 0.05, inTo + (n2 - 0.5) * 0.05, rr)
        fa = fa * (1 - K['thin'] * ss(K['thinFrom'], 1.0, al))
        MV = P.get('move', [0.0, 0.0, 0.0])
        depth = ss(0.1 + MV[0] * age, P['deep'] + MV[1] * age, dens)
        core = (1 - ss(K['coreW'][0], K['coreW'][1], np.abs(bz))) * (1 - ss(K['coreH'][0], K['coreH'][1], al)) * ss(K['coreIn'][0], K['coreIn'][1], dens) * (1 - MV[2] * age)
        heart = core
        heat = K['h0'] + depth * (K['h1'] - K['h2'] * ss(K['fall'][0], K['fall'][1], al)) * (0.8 + 0.4 * st) + K['h3'] * core * (0.7 + 0.6 * st)
    elif P['new'] == 3:
        # As 2, with the outline broken: torn at the scale of a few px, the outermost part see-through, a piece loose above some tips, some tongues forked, the red edge of no even width.
        K = P['k2']; K3 = P['k3']
        lick = fbm(bz * K['lickAcross'] + seed * 17.0 + np.floor(phiP * 3.0) * 5.0, al * K['lickAlong'] - t * F[1] * 0.6)
        dens = dens - K['lick'] * ss(K['lickFrom'][0], K['lickFrom'][1], al) * ss(0.42, 0.62, lick) * 3.0
        n3 = fbm(px * K3['fine'] - fx_ * t * K3.get('fineV', F[1] * 1.5) + seed * 41.0, py * K3['fine'] - fy_ * t * K3.get('fineV', F[1] * 1.5) + seed * 41.0)
        n4 = fbm(px * K3['mid'] - fx_ * t * K3.get('midV', F[1] * 1.2) + seed * 53.0, py * K3['mid'] - fy_ * t * K3.get('midV', F[1] * 1.2) + seed * 53.0)
        dens = dens - (n4 - 0.5) * K3['midAmp'] * (0.25 + al)
        tid = np.floor(phiP * 3.0 + 0.5)
        gapn = fbm(tid * 7.0 + seed * 3.0, t * F[1] * 0.3 + bz * 0.8)
        gap = ss(K3['gapAt'][0], K3['gapAt'][1], al) * (1 - ss(K3['gapAt'][2], K3['gapAt'][3], al)) * ss(0.45, 0.58, gapn)
        dens = dens - K3['gap'] * gap
        forkn = fbm(tid * 11.0 + seed * 9.0, t * F[1] * 0.2)
        fork = ss(K3['forkFrom'], K3['forkFrom'] + 0.3, al) * (1 - ss(0.0, K3['forkW'], np.abs(bz - (forkn - 0.5) * 0.8))) * ss(0.42, 0.55, forkn)
        dens = dens - K3['fork'] * fork
        # the fine tear bites only the outer part
        dens = dens - (n3 - 0.5) * K3['fineAmp'] * (1 - ss(0.4, 1.6, dens))
        dens = dens - K3.get('tipCut', 0.0) * ss(K3.get('tipFrom', 0.5), 0.95, al)
        fa = np.power(ss(0.0, K3['edge'], dens), K3['soft'])
        fa = fa * ss(inTo - 0.05 + (n2 - 0.5) * 0.05, inTo + (n2 - 0.5) * 0.05, rr)
        fa = fa * (1 - K['thin'] * ss(K['thinFrom'], K.get('thinTo', 1.0), al))
        MV = P.get('move', [0.0, 0.0, 0.0])
        depth = ss(0.1 + MV[0] * age, (P['deep'] + MV[1] * age) * (K3['rim'][0] + K3['rim'][1] * n1), dens)
        K4 = P.get('k4')
        if K4:
            n5 = fbm(px * K4['redScale'] + seed * 71.0, py * K4['redScale'] + seed * 71.0 - t * K4['redV'])
            redW = mix(K4['red'][0], K4['red'][1], ss(K4['redAt'][0], K4['redAt'][1], n5)) * (K4['redTip'][0] + K4['redTip'][1] * al) + MV[1] * age
            depth = ss(0.02 + MV[0] * age, redW, dens)
        core = (1 - ss(K['coreW'][0], K['coreW'][1], np.abs(bz))) * (1 - ss(K['coreH'][0], K['coreH'][1], al)) * ss(K['coreIn'][0], K['coreIn'][1], dens) * (1 - MV[2] * age)
        heart = core
        heat = K['h0'] + K3['h0n'] * (n4 - 0.3) + depth * (K['h1'] - K['h2'] * ss(K['fall'][0], K['fall'][1], al)) * (0.8 + 0.4 * st) + K['h3'] * core * (0.7 + 0.6 * st)
        if K4:
            if K4.get('veinGlobal'):
                vn = fbm((px * ax_ + py * ay_) * K4['veinAcross'] + (n1 - 0.5) * K4.get('veinWarp', 0.0) + seed * 7.0, (px * fx_ + py * fy_) * K4['veinAlong'] - t * K4['veinV'])
            else:
                vn = fbm(np.clip(bz, -1.5, 1.5) * K4['veinAcross'] + (n1 - 0.5) * K4.get('veinWarp', 0.0) + tid * 5.0 + seed * 7.0, al * K4['veinAlong'] - t * K4['veinV'])
            vein = ss(K4['veinAt'][0], K4['veinAt'][1], vn) * ss(K4['veinIn'][0], K4['veinIn'][1], dens)
            heat = heat - K4['vein'] * vein
            if K4.get('stream'):
                sn = fbm((px * ax_ + py * ay_) * K4['streamAcross'] + (n1 - 0.5) * K4.get('streamWarp', 0.0) + seed * 13.0 + 31.0, (px * fx_ + py * fy_) * K4['streamAlong'] - t * K4['streamV'])
                heat = heat + K4['stream'] * ss(K4['streamAt'][0], K4['streamAt'][1], sn) * (1 - ss(K4['streamTo'][0], K4['streamTo'][1], al)) * ss(K4['veinIn'][0], K4['veinIn'][1], dens)
    else:
        fa = ss(0, 0.3, dens); fa = fa * ss(inTo - 0.05 + (n2 - 0.5) * 0.05, inTo + (n2 - 0.5) * 0.05, rr) * (1 - 0.88 * ss(0.45, 1.0, al))
        gap = ss(0.52, 0.7, n2) * ss(0.25, 0.5, al) * (1 - ss(0.55, 0.8, al))
        heart = (1 - ss(0.1, 0.55, np.abs(bz))) * (1 - ss(0.08, 0.5, al)) * ss(0.2, 0.9, dens)
        heat = (0.58 - 0.42 * ss(0.3, 0.95, al)) * mix(0.75 + 0.5 * st, 1.0, ss(0.4, 0.8, al)) + 0.5 * heart * (0.25 + 1.5 * st) - 0.25 * gap * heart
    heat = np.clip(heat, 0, 1)[..., None]
    h = [np.array(v) for v in H]
    fc = np.where(heat < 0.3, mix(h[0], h[1], heat / 0.3), np.where(heat < 0.6, mix(h[1], h[2], (heat - 0.3) / 0.3), mix(h[2], h[3], (heat - 0.6) / 0.4)))
    wk = ((1 - ss(0.1 if P['new'] else 0.03, 0.22 if P['new'] else 0.14, al)) * heart * ss(0.5, 0.72, st))[..., None] * P.get('white', 1.0)
    fc = mix(fc, h[4], wk)
    sm = np.zeros(px.shape); S = P.get('smoke', [0.1, 2.6, 0.0, 0.25, 1.5])
    if S[2] > 0:
        for k, drift in P.get('smokeOf', [[1, -0.3], [3, -0.12], [5, 0.2], [7, 0.35]]):
            c = P['crown'][k]; idn = k + 1 + seed
            lt = c[2] * (0.5 + 0.75 * np.clip((fb1(t * P['quick'][0] + idn * 17.0, idn * 5.3) - 0.5) * 2.6 + 0.5, 0, 1))
            ln = lean * P.get('leanShare', [0.4, 0.6])[0] + c[1] + P['out'] * c[0]; dx, dy = np.sin(ln), np.cos(ln)
            bow = lean * P.get('leanShare', [0.4, 0.6])[1] + c[4] + (fb1(t * P['quick'][0] * 0.8 + idn * 3.0, idn * 13.7) - 0.5) * 0.5
            side = bow * 0.52 * lt + (fb1(1.58 - t * P['quick'][1] + idn * 31.0, idn * 9.1) - 0.5) * 1.2 * lt
            tx = np.sin(c[0]) * 0.96 + dx * lt * 0.72 + dy * side; ty = np.cos(c[0]) * 0.96 + dy * lt * 0.72 - dx * side
            sux, suy = dx * 0.3 + drift, dy * 0.3 + 0.7; sl = np.hypot(sux, suy); sux /= sl; suy /= sl
            gx, gy = px - tx, py - ty
            hh = gx * sux + gy * suy
            W = P.get('wisp', [0.8, 0.9, 0.0, 1.2])
            x = gx * suy - gy * sux - (fbm(hh * W[0] - t * 1.3 + idn * 7.0, idn * 3.0) - 0.5) * W[1] * ss(0, W[3], hh) - W[2] * (1 if k % 2 else -1) * np.maximum(hh, 0) ** 2
            hw = S[0] * (1 + S[4] * np.maximum(hh, 0))
            torn = fbm(x * 2.5 + idn * 5.0, hh * 1.2 - t * 1.6)
            sm = np.maximum(sm, (1 - ss(hw * 0.15, hw, np.abs(x))) * ss(0, 0.35, hh) * (1 - ss(S[1] * 0.35, S[1], hh)) * ss(0.25, 0.6, torn + 0.15))
        sm = sm * S[2] * ss(1.0, 1.1, rr)
    sc = np.array([S[3], S[3] * 0.96, S[3] * 0.94])
    fa3 = fa[..., None]; sm3 = sm[..., None]
    rgb = fc * fa3 * (1 - sm3) + sc * (0.75 + 0.5 * n1)[..., None] * sm3
    return rgb, fa + sm * (1 - fa)
def lin(u): u = u / 255.0; return np.where(u <= 0.04045, u / 12.92, np.power((u + 0.055) / 1.055, 2.4))
def enc(l): l = np.clip(l, 0, 1); return (np.where(l <= 0.0031308, l * 12.92, 1.055 * np.power(l, 1 / 2.4) - 0.055) * 255 + 0.5).astype('uint8')
def draw(P, frame, bgpath, cx, cy, r, box, samples=1, shutter=0.5, seed=0.3, lean=0.0, age=0.0):
    x0, y0, x1, y1 = box
    bg = Image.open(bgpath).convert('RGB')
    if bg.size[0] != 1920: bg = bg.resize((1920, 1080), Image.LANCZOS)
    bgl = lin(np.asarray(bg.crop(box), float))
    xs, ys = np.meshgrid(np.arange(x0, x1) + 0.5, np.arange(y0, y1) + 0.5)
    px = (xs - cx) / r; py = (cy - ys) / r
    acc = np.zeros(bgl.shape)
    for i in range(samples):
        t = (frame - 4758 + (i + 0.5) / samples * shutter * (samples > 1)) / 60.0
        rgb, a = crown(P, px, py, t, seed, lean, age)
        acc += bgl * (1 - a[..., None]) + rgb
    return enc(acc / samples)
def stats(img):
    a = img.astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    orange = (r > 200) & (g > 80) & (g < 215) & (b < 110) & (r - b > 110)
    pale = (r > 240) & (g > 215) & (b > 120)
    red = (r > 150) & (g < 95) & (b < 50)
    return dict(orange=int(orange.sum()), pale=int(pale.sum()), red=int(red.sum()))
if __name__ == '__main__':
    import importlib
    name = sys.argv[1]; over = eval(sys.argv[2]) if len(sys.argv) > 2 else {}
    samples = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    Q = dict(P); Q.update(over)
    bgp = '/home/user/workspace/pin741/out/work/pinfx/s164off/6912.png'
    im = draw(Q, 6912, bgp, 959, 538, 222, (620, 0, 1300, 520), samples)
    Image.fromarray(im).save(f'/home/user/workspace/tmp/mock/{name}.png'); print(name, im.shape, stats(im))
