import glob, sys, hashlib, json
import numpy as np, soundfile as sf
SPF = 800; src = glob.glob('NARRATOR-ONLY_*_a4eee659-wait_*.flac')[0]
n, sr = sf.read(src, dtype='float64'); a, b, to = 3222 * SPF, 3480 * SPF, 3194 * SPF
seg = n[a:b].copy(); assert np.abs(n[3180 * SPF:a]).max() == 0 and np.abs(n[b:3600 * SPF]).max() == 0
n[a:b] = 0; n[to:to + (b - a)] = seg
out = 'NARRATOR-ONLY_all-voice-as-laid_OLD-WORDS-on-lines-2-3-5-6-and-the-shout_LAST-MIX-line5-on-3194_13924-frames.flac'
sf.write(out, n, sr, subtype='PCM_24')
N = sys.argv[1]; A, B = 3180, 3480
full, _ = sf.read('pre-film-layer-%s.wav' % N, start=A * SPF, frames=(B - A) * SPF, dtype='float64'); nov, _ = sf.read('pre-novoice-rider.wav', start=A * SPF, frames=(B - A) * SPF, dtype='float64')
d = np.abs((full - nov) - n[A * SPF:B * SPF]).max(); bts = open(out, 'rb').read()
print(json.dumps(dict(file=out, bytes=len(bts), sha256=hashlib.sha256(bts).hexdigest(), largestDifferenceToTheVoiceMeasuredInTheLastMix3180to3480=float(d), samples=len(n))))
