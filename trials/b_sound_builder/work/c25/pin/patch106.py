def patch(f, reps):
    s = open(f).read()
    for a, b in reps:
        assert s.count(a) == 1, (f, s.count(a), a[:80]); s = s.replace(a, b)
    open(f, 'w').write(s)
patch('seq1.py', [
 ("e = np.ones(N); a = F(STK) + int(0.045 * SR);", "RUB0 = max(ev['bank4'] + 6, L - 14); rb_ = filt(load('paper-slide'), 'lowpass', 3000)[2400:2400 + (L - RUB0) * SPF]; rb_ = fade(rb_ / rms(rb_), 0.04, 0.008); RUBW = -46.0; rub0 = np.zeros(N); put(rub0, rb_, F(RUB0), g(RUBW - MASTER_DB))\ne = np.ones(N); a = F(STK) + int(0.045 * SR);"),
 ("'spring-release': rel0 * g(v['launch'] + v['rel']),", "'plunger-rod rub': rub0, 'spring-release': rel0 * g(v['launch'] + v['rel']),"),
 ("'T100 i 4: the lay by frame from 3 after lampCorporate to the strike; the lowest single frame there (not under -50 asked)': (lambda q: [q, min(q)])(", "'T100 i 4: a dull rub (the kept paper-slide under 3 kHz) lies between the ticks from frame; to the release on frame; alone it reads (dBFS)': [RUB0, L, round(mean(stems['plunger-rod rub'] * M, RUB0 + 3, L - 1), 1)], 'T100 i 4: the lay by frame from 3 after lampCorporate to the strike; the lowest single frame there (not under -50 asked)': (lambda q: [q, min(q)])("),
])
