def patch(f, reps):
    s = open(f).read()
    for a, b in reps:
        assert s.count(a) == 1, (f, s.count(a), a[:80]); s = s.replace(a, b)
    open(f, 'w').write(s)
patch('seq5.py', [
 ("foff = np.where(fn < FO, 2.0, np.interp(fn, [FO, NF - 1], [2.0, -28.0])); FRR = pad(fire_roar(speed, np.ones(NF), lvl_off=foff)[0])", "foff = np.where(fn < FO, 2.0, np.interp(fn, [FO, NF - 1], [2.0, -28.0])); foff = foff if PT1 is None else np.where(fn < PT1, 2.0, np.interp(fn, [PT1, PT1 + 4], [2.0, -40.0])); FRR = pad(fire_roar(speed, np.ones(NF) if PT1 is None else (fn <= PT1 + 4).astype(float), lvl_off=foff)[0])"),
 ("for s in (grat, hiss):\n", "if PT1 is not None: hiss *= np.interp(np.arange(NBUF) / SPF, [PT1, PT1 + 4], [1.0, 0.0])\nfor s in (grat, hiss):\n"),
 ("[s3(runm, PT2), round(mean(runm, NF - 4, NF), 1)]] if PT1", "[s3(runm, PT2), round(mean(runm, NF - 4, NF), 1)], r1([mean((stems['fire-roar'] + stems['fire-hiss']) * M, n, n + 1) for n in range(TUBE, PT1 + 8)]), r1([mean(mix, n, n + 1) for n in range(TUBE, NF)])] if PT1"),
 ("on the three frames from pipeTurn2 and on the last four frames (-120 is nothing)':", "on the three frames from pipeTurn2 and on the last four frames (-120 is nothing); T118 Q3: his fire (roar and hiss) alone by frame from pipeIn to 8 after pipeTurn1; the lay by frame from pipeIn to out':"),
])
