import json
N0, N1 = 750, 1005; ev = [('seq3', 750, 'border'), ('firehouseSlam', 750, 'blow'), ('firehouseThump1', 760, 'blow'), ('firehouseThump2', 770, 'blow'), ('firehouseKick', 780, 'blow'), ('slingHazard', 810, 'blow'), ('loansBlow', 855, 'blow'), ('slowBegin', 918, 'cue'), ('slowFull', 936, 'cue'), ('flipperLand3', 942, 'cue'), ('click1', 990, 'blow'), ('seq4', 1005, 'border')]
rows = ['n,seconds,rate,x,y,z,speed,carried,fire']
for n in range(N0, N1):
    rate = 1.0 if n < 918 else (1 - 0.9 * (n - 918) / 18 if n < 936 else (0.1 if n < 990 else 1.0))
    if n < 780: sp, c = 0.0, 'held'
    elif n < 783: sp, c = 12.0 * (n - 779), 'roll'
    elif n < 855: sp, c = 36.0, 'roll'
    elif n < 870: sp, c = 28.8, 'roll'
    elif n < 900: sp, c = 28.8 + 3.6 * (n - 870) / 30, 'roll'
    elif n < 942: sp, c = 32.4, 'air'
    elif n < 990: sp, c = 32.4, 'roll'
    else: sp, c = min(36.0, 32.4 + 1.2 * (n - 989)), 'roll'
    rows.append('%d,%.6f,%.3f,0,0,0,%.2f,%s,%d' % (n, n / 60, rate, sp, c, 1 if n >= 780 else 0))
open('made3/pinball-take-frames.csv', 'w').write('\n'.join(rows) + '\n'); json.dump([{'name': a, 'n': b, 't': b / 60, 'kind': c} for a, b, c in ev], open('made3/pinball-take-names.json', 'w'))
