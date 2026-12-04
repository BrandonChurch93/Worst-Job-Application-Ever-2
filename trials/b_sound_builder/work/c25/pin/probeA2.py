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

def meas(mix):
    o = {}
    for q in (249, 255, 260, 265, 269):
        w5 = r5(mix); i = q * 10 // 3; pk5 = w5[i:i + 7].max(); med5 = np.median(w5[i - 10:i + 17]); mn5 = 10 * np.log10(np.mean(10 ** (np.r_[w5[i - 10:i], w5[i + 7:i + 17]] / 10)))
        fr = mean(mix, q, q + 1) - 10 * np.log10(np.mean([10 ** (mean(mix, a, a + 1) / 10) for a in (q - 2, q - 1, q + 2, q + 3)]))
        o[q] = [round(float(pk5 - med5), 1), round(float(pk5 - mn5), 1), round(float(fr), 1)]
    return o
for ft, fk in ((0, 0), (2, 3), (2, 6), (2, 9)):
    st, mix = lay(ft, fk); print(ft, fk, 'knock: [5 ms peak over median of 5 ms windows round it, over mean round it, its frame over the frames round it]', meas(mix)); print('   door stem alone', meas(st['door'] * M))
