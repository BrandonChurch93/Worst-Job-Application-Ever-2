import json, hashlib, subprocess, numpy as np, soundfile as sf
SR = 48000; M = '/home/user/.perplexity/attachments/52cadce37113464bbe2a94b662d60a4b/map-55-bar-cut.json'; m = json.load(open(M)); beat = m['meter']['beat_s']; bars = {b['bar']: b['t'] for b in m['bars']}
SRC = '/home/user/workspace/wjae/public/audio/line.boss.finish.0.mp3'; MEND = '/tmp/wjae-m55/audio/shout-test/round3/take-1-mended.mp3'; h = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); assert h(SRC) == h(MEND)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', SRC, '-ar', str(SR), '-ac', '1', '-c:a', 'pcm_s24le', 'shout-stand-in.wav'], check=True)
v, sr = sf.read('shout-stand-in.wav'); assert sr == SR; lay = json.load(open('lay.json')); trim = 10 ** (lay['trim_dB on all three files'] / 20)
P = 'FIGHT-PASS-1_WITH-DIRECTORS-PICKS_bars-1-to-55_'; tr, _ = sf.read(P + 'TRACK-ALONE_48k_UNHEARD.wav'); hi, _ = sf.read(P + 'OUR-SOUNDS-ALONE_48k_UNHEARD.wav'); N = len(tr)
FIRST_WORD = 0.10; SOUNDS_TO = 3.65; t451 = bars[45]; t0 = t451 - FIRST_WORD; i0 = int(round(t0 * SR)); voice = np.zeros((N, 2)); voice[i0:i0 + len(v)] = (v * trim)[:, None]
row = [r for r in lay['table'] if r['at'] == '46.1'][0]; b0 = int(round(row['seconds_of_cut'] * SR)); b1 = b0 + int(round(row['seconds_laid'] * SR)); ve = int(round((t0 + SOUNDS_TO) * SR)); up = int(0.3 * SR)
others = [r['at'] for r in lay['table'] if r['at'] != '46.1' and r['seconds_of_cut'] < b1 / SR and r['seconds_of_cut'] + r['seconds_laid'] > b0 / SR]; assert not others, others
e = np.ones(N); e[b0:ve] = 10 ** (-6 / 20); e[ve:ve + up] = 10 ** (np.linspace(-6, 0, up) / 20); hi2 = hi * e[:, None]; mix = tr + hi2 + voice
db = lambda x: round(float(10 * np.log10((x ** 2).mean() + 1e-12)), 1); pk = lambda x: round(float(20 * np.log10(np.abs(x).max() + 1e-12)), 2); s = slice(i0 + int(FIRST_WORD * SR), ve)
names = {'sum': 'FIGHT-PASS-1_WITH-DIRECTORS-PICKS-with-shout-stand-in_bars-1-to-55_TRACK-OUR-SOUNDS-AND-VOICE_48k_UNHEARD.wav', 'voice': 'FIGHT-PASS-1_WITH-DIRECTORS-PICKS-with-shout-stand-in_VOICE-ALONE_48k_UNHEARD.wav', 'hits': 'FIGHT-PASS-1_WITH-DIRECTORS-PICKS-with-shout-stand-in_OUR-SOUNDS-ALONE_48k_UNHEARD.wav'}
sf.write(names['sum'], mix, SR, subtype='PCM_16'); sf.write(names['voice'], voice, SR, subtype='PCM_16'); sf.write(names['hits'], hi2, SR, subtype='PCM_16')
bb = lambda t: (t - t451) / beat
def place(t):
    q = bb(t); B = 45 + int(q // 4); return '%d.%d and %.2f of a beat' % (B, int(q % 4) + 1, q % 1)
out = {'take': 'audio/shout-test/round3/take-1-mended.mp3 = public/audio/line.boss.finish.0.mp3', 'take sha256': h(SRC), 'take seconds': round(len(v) / SR, 3), 'first word at s of the file': FIRST_WORD, 'sounding to s of the file': SOUNDS_TO,
 '45.1 at s of the cut': round(t451, 4), 'file starts at s': round(t0, 4), 'last sound at s': round(t0 + SOUNDS_TO, 3), 'last sound falls': place(t0 + SOUNDS_TO), 'file ends at s': round(t0 + len(v) / SR, 3), 'file ends': place(t0 + len(v) / SR),
 'voice gain dB (the same trim as the track and our sounds)': lay['trim_dB on all three files'], 'voice while it sounds dBFS': db(voice[s]), 'track in the same span dBFS': db(tr[s]), 'voice peak dBFS': pk(voice),
 'beam 46.1: turned down 6 dB from s': round(b0 / SR, 3), 'to s (the last sound of the voice)': round(ve / SR, 3), 'back at full by s': round((ve + up) / SR, 3), 'beam ends s': round(b1 / SR, 3), 'beam under the voice dBFS before and after the turn': [db(hi[b0:ve]), db(hi2[b0:ve])],
 'peak of the sum dBFS: before, with the voice': [pk(tr + hi), pk(mix)], 'samples': N, 'seconds': round(N / SR, 4), 'largest change outside the voice and the beam (before the file starts; after the file and the beam\'s return), in 16-bit steps': [round(float(np.abs((mix - tr - hi)[:i0]).max() * 32768), 6), round(float(np.abs((mix - tr - hi)[max(ve + up, i0 + len(v)):]).max() * 32768), 6)],
 'voice against the track, dB, in bar 45 and in bar 46 to its last sound': [round(db(voice[int((t451 + 0.0) * SR):int(bars[46] * SR)]) - db(tr[int(t451 * SR):int(bars[46] * SR)]), 1), round(db(voice[int(bars[46] * SR):ve]) - db(tr[int(bars[46] * SR):ve]), 1)],
 'files': {k: {'name': n, 'bytes': __import__('os').path.getsize(n), 'sha256': h(n)} for k, n in names.items()}}
json.dump(out, open('shout.json', 'w'), indent=1)
for k, q in out.items(): print(k, ':', q)
