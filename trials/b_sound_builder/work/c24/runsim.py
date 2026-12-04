import json, subprocess, sys
from lib import *
fr = [1893,1923,1929,1934,1940,1945,1951,1956,1957,1967,1973,1978,1984,1989,1995,2001,2006,2012,2017,2023,2025,2033]
def sim(get):
    buf = np.zeros(int(SR * 3.2))
    for k, f in enumerate(fr):
        x = get(k % 6 + 1); i = (f - 1885) * 800; buf[i:i + len(x)] += x * 0.7071 * 10 ** (4.83 / 20)
    save('/tmp/runsim.wav', np.stack([buf, buf], axis=1))
    e = subprocess.run(['ffmpeg', '-nostats', '-i', '/tmp/runsim.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float([l for l in e.splitlines() if l.strip().startswith('I:')][-1].split()[1])
now = sim(lambda i: load('key-press.%d' % i)); res = {'now': now}
for d in 'ABC': res[d] = sim(lambda i: load('keys/key-press.%s.%d.wav' % (d, i)))
print(res); print({d: round(now - res[d], 1) for d in 'ABC'})
