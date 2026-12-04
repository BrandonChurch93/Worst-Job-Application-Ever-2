import sys, json, numpy as np
sys.argv = ['x', 'take2', 'probe']
src = open('seq1.py').read().split("TICK_DB = -5.0;")[0]
exec(src); TICK_DB = -5.0
def lay(ft, fk, lift=(0.0, 0.0)):
    global door
    d0 = door
    def d2(*a, **k):
        k['env'] = (-17.0 + ft, -15.0 + ft, max(-13.5, -15.0 + ft + 0.1), -12.0); k['first_knock'] = fk; return d0(*a, **k)
    door = d2; st, mix, di = build(9.6, 0.7, 12.4, False); door = d0; return st, mix
kn = lambda mix, q: mx(mix, q, q + 2) - 10 * np.log10(np.mean([10 ** (mean(mix, q - 3, q) / 10), 10 ** (mean(mix, q + 2, q + 5) / 10)]))
for ft, fk in ((0, 0), (2, 0), (2, 3), (2.5, 3.5), (3, 4)):
    st, mix = lay(ft, fk); roll0 = mean(mix, 228, 237)
    print(ft, fk, '| 246-254 over roll', round(mean(mix, 246, 255) - roll0, 1), '| 245-253', round(mean(mix, 245, 254) - roll0, 1), '| frames 248..253 over roll', [round(mean(mix, n, n + 1) - roll0, 1) for n in range(248, 254)], '| knocks 249 255 260 265 269 over whirl', [round(kn(mix, q), 1) for q in (249, 255, 260, 265, 269)], '| 3-frame groups 264..', [round(mean(mix, a, a + 3), 1) for a in range(264, 282, 3)])
