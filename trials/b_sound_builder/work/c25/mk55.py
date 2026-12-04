import numpy as np, soundfile as sf, hashlib, json
y, sr = sf.read('cut54/arranged.wav', dtype='int16', always_2d=True)
info = sf.info('cut54/arranged.wav')
assert sr == 44100 and len(y) == 4589364, (sr, len(y))
P = 3705053; Z = 84010
print('MEASURED 54-bar file:', len(y), 'samples,', info.subtype, info.channels, 'channels; largest value within 20 ms each side of the set-in point:', int(np.abs(y[P - 882:P + 882]).max()), 'of 32768')
out = np.concatenate([y[:P], np.zeros((Z, y.shape[1]), dtype='int16'), y[P:]])
sf.write('CUT-TRACK_55-bars_UNHEARD.wav', out, sr, subtype='PCM_16')
h = hashlib.sha256(open('CUT-TRACK_55-bars_UNHEARD.wav', 'rb').read()).hexdigest()
import os
print('MEASURED 55-bar file:', len(out), 'samples, %.4f s,' % (len(out) / sr), os.path.getsize('CUT-TRACK_55-bars_UNHEARD.wav'), 'bytes, sha256', h)
print('MEASURED same as the director\'s sha256:', h == '6f67e84c698b2a2bbaf1bedca9dde99bf228774b1551090217075ee63318b45f')
s, _ = sf.read('/home/user/workspace/wja-scratch/music/map/decoded.wav', dtype='int16', always_2d=True)
print('MEASURED source decode:', len(s), 'samples; first sample over 0.1 of full scale: index', int(np.argmax(np.abs(s).max(1) > 3276.8)))
a = np.array_equal(out[:682006], s[:682006])
b = np.array_equal(out[682888:P], s[3791268:3791268 + (P - 682888)])
c = int(np.abs(out[P:P + Z]).max())
d = np.array_equal(out[P + Z:], s[3791268 + (P - 682888):])
print('MEASURED sample for sample against the source: before the join', a, '| after the join to the set-in point', b, '| the added bar, largest value', c, '| after the added bar to the end', d)
print('MEASURED the crossfade: samples 682006 to 682888 of the cut (15.4650 to 15.4850 s)')
bar1 = 0.255024; bar = 1.904995
print('MEASURED bar count: (%d - bar 1 at %.6f s) / bar = %.4f bars with tail; 55 bars end at %.4f s, tail %.4f s' % (len(out), bar1, (len(out) / sr - bar1) / bar, bar1 + 55 * bar, len(out) / sr - bar1 - 55 * bar))
print('MEASURED running 46.1 (source 82.1) in the cut at %.4f s; the set-in point at %.4f s; the zeros end at %.4f s' % (bar1 + 45 * bar, P / sr, (P + Z) / sr))
