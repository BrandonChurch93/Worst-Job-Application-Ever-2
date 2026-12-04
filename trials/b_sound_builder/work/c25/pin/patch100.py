def patch(f, reps):
    s = open(f).read()
    for a, b in reps:
        assert s.count(a) == 1, (f, s.count(a), a[:80]); s = s.replace(a, b)
    open(f, 'w').write(s)
AIM = "the aim (6 over the 24 ms before, or 6 under the loudest 10 ms of the 100 ms after it, the higher)"
AIM2 = "the aim (T100: set by ruling, at least 6 dB over the loudest of the 6 frames before it)"
patch('seq3.py', [
 ("V = {'slam': 9.5,", "CK1W = -19.5; GWN = 14; V = {'gw': 7.0, 'slam': 9.5,"),
 ("UNDER = 5.0; T59F", "UNDER = 7.0; T59F"),
 ("    stems = {'carried over from sequence 2': carry / M, 'roll': RL, 'air-rush': AR, 'fire-roar': FRR,", "    gwe = 10 ** (np.interp(np.arange(NB) / SPF, [CLICK - 6 - GWN, CLICK - 6, CLICK, CLICK + 0.001], [0.0, -v['gw'], -v['gw'], 0.0]) / 20)\n    stems = {'carried over from sequence 2': carry / M, 'roll': RL * gwe, 'air-rush': AR * gwe, 'fire-roar': FRR * gwe,"),
 ("CA = click_aim(mix, CLICK); m['wall']", "CA = click_aim(mix, CLICK); CA = (CA[0], CK1W, CA[2], CA[3]); PM = max(mean(mix, n, n + 1) for n in range(CLICK - 6, CLICK)); CAP = CK1W - 6.3; gok = PM <= CAP + 0.15 and (PM >= CAP - 0.3 or V['gw'] <= 0.01); m['wall']"),
 ("and wok and abs(CA[0] - CA[1]) <= 0.3\n", "and wok and abs(CA[0] - CA[1]) <= 0.3 and gok\n"),
 ("V['c1'] = float(np.clip(V['c1'] + 0.9 * (CA[1] - CA[0]), -10, 30))\n", "V['c1'] = float(np.clip(V['c1'] + 0.9 * (CA[1] - CA[0]), -10, 30)); V['gw'] = float(np.clip(V['gw'] + 0.8 * (PM - CAP), 0, 16))\n"),
 ("it is laid 5 dB under click1 by this number", "it is laid 7 dB under click1 by this number"),
 (AIM, AIM2),
 ("LONG = np.r_[mix, over]; rep = {'file': name, 'sha256': h(name), 'ladder met': bool(ok),", "LONG = np.r_[mix, over]; OWN0 = duck_for_click(RL + AR + FRR, CLICK) * M; OWN1 = stems['roll'] + stems['air-rush'] + stems['fire-roar']; OWN1 = duck_for_click(np.r_[OWN1, np.zeros(NB - len(OWN1))], CLICK) * M; SIX = [round(mean(mix, n, n + 1), 1) for n in range(CLICK - 6, CLICK)]; C24 = round(float(10 * np.log10((mix[F(CLICK):F(CLICK) + int(0.024 * SR)] ** 2).mean())), 1)\nrep = {'file': name, 'sha256': h(name), 'ladder met': bool(ok), 'T100 b: click1 stands 6 dB or more over the loudest of the 6 frames before it. MY PICK: both. The click is lifted to its aim and his own sound (roll, air-rush, fire) gives way before it: click1 on its 24 ms; its aim; the six frames before it, by frame; the loudest of them; the click over it; the depth of the give-way in dB; the frame it begins on (it deepens evenly to 6 frames before the click, holds, and is let go on the click, where his fire jumps); the fall of the give-way per 6 frames in dB': [C24, CK1W, SIX, max(SIX), round(C24 - max(SIX), 1), round(V['gw'], 1), N0 + CLICK - 6 - GWN, round(V['gw'] * 6 / GWN, 1)], 'T100 b: his own sound alone by frame from 20 before click1 to 2 after it: by the law, and as laid with the give-way': [r1([mean(OWN0, n, n + 1) for n in range(CLICK - 20, CLICK + 3)]), r1([mean(OWN1, n, n + 1) for n in range(CLICK - 20, CLICK + 3)])],"),
])
patch('seq4c.py', [
 ("DOORA = -15.0; UNDER = 5.0;", "DOORA = -15.0; UNDER = 5.0; CK2W, CK3W, LANDW4 = -25.0, -19.0, -37.7;"),
 ("CA2 = click_aim(mix, C2); CA3 = click_aim(mix, C3); LP", "CA2 = click_aim(mix, C2); CA3 = click_aim(mix, C3); CA2 = (CA2[0], CK2W) + tuple(CA2[2:]); CA3 = (CA3[0], CK3W) + tuple(CA3[2:]); LP"),
 ("and abs(CA2[0] - UNDER - LP) <= 0.3", "and abs(LANDW4 - LP) <= 0.3"),
 ("V['land'] + 0.9 * (CA2[0] - UNDER - LP)", "V['land'] + 0.9 * (LANDW4 - LP)"),
 (AIM, AIM2),
 ("rep = {'file': name, 'sha256': h(name), 'ladder met': bool(ok),", "six = lambda c: [round(mean(mix, n, n + 1), 1) for n in range(c - 6, c)]; c24 = lambda c: round(float(10 * np.log10((mix[F(c):F(c) + w24] ** 2).mean())), 1)\nrep = {'file': name, 'sha256': h(name), 'ladder met': bool(ok), 'T100 b, c: click2 and click3: its 24 ms; its aim; the six frames before it, by frame; the loudest of them; the click over it (6 dB or more asked); the 24 ms before it; the click over that (8 dB or more asked for click2)': [[c24(c), w_, six(c), max(six(c)), round(c24(c) - max(six(c)), 1), round(float(10 * np.log10((mix[F(c) - w24:F(c)] ** 2).mean())), 1), round(c24(c) - float(10 * np.log10((mix[F(c) - w24:F(c)] ** 2).mean())), 1)] for c, w_ in ((C2, CK2W), (C3, CK3W))], 'T100 d: the coal-crackle alone in the 6 frames before click2 and before click3 (-120 is nothing)': [round(mean(stems['coal-crackle'] * M, C2 - 6, C2), 1), round(mean(stems['coal-crackle'] * M, C3 - 6, C3), 1)],"),
])
patch('seq5.py', [
 ("put(sg, sag, F(TORN), g(v['comet'] - 8.0)); put(sg, sag, F(DIN), g(v['comet'] - 10.0))", "put(sg, sag, F(TORN), g(v['comet'] - 8.0))"),
 ("'doorTorn and hqDoorsIn lie this many frames apart (each has its own break of steel and glass)'", "'T100 e: doorTorn and hqDoorsIn lie this many frames apart; ONE break of steel and glass, on doorTorn; hqDoorsIn carries no sound of its own'"),
 ("'doorTorn', 'hqDoorsIn', 'windowFirst',", "'doorTorn', 'windowFirst',"),
])
patch('join9.py', [
 ("J['by half second']", "J['T100 b, c: each click: its frame; its 24 ms; the six frames before it, by frame; the loudest of them; the click over it (6 dB or more asked); the 24 ms before it; the click over that'] = [[k, fr[k], db(m[fr[k] * 800:fr[k] * 800 + 1152]), [t1(n) for n in range(fr[k] - 6, fr[k])], max(t1(n) for n in range(fr[k] - 6, fr[k])), round(db(m[fr[k] * 800:fr[k] * 800 + 1152]) - max(t1(n) for n in range(fr[k] - 6, fr[k])), 1), db(m[fr[k] * 800 - 1152:fr[k] * 800]), round(db(m[fr[k] * 800:fr[k] * 800 + 1152]) - db(m[fr[k] * 800 - 1152:fr[k] * 800]), 1)] for k in ('click1', 'click2', 'click3')]\nJ['by half second']"),
])
patch('run9.sh', [
 ("PINBALL-SEQ-3_LAY-9_* PINBALL-SEQ-4_LAY-9_* PINBALL-SEQ-5_LAY-13_*", "PINBALL-SEQ-3_LAY-10_* PINBALL-SEQ-4_LAY-10_* PINBALL-SEQ-5_LAY-14_*"),
 ("seq3.py $CK 9 _T59f-houseLeaf", "seq3.py $CK 10 _T59f-houseLeaf"),
 ("seq4c.py $CK 9 _WAY-C", "seq4c.py $CK 10 _WAY-C crackle-off-before-clicks"),
 ("seq5.py $CK 13 _T88K-end-holds", "seq5.py $CK 14 _T88K-end-holds"),
 ("seq3-lay9_seq4-lay9_seq5-lay13", "seq3-lay10_seq4-lay10_seq5-lay14_T100"),
])
