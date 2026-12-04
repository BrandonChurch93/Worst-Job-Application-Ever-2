import json, hashlib, os, subprocess, sys
q = sys.argv[1]; clock = sys.argv[2]; d = json.load(open('seq%s.json' % q)); wav = d['file']; h = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); mp3 = wav[:-4] + '.mp3'; lay = wav.split('_LAY-')[1].split('_')[0]
if isinstance(d['frames'], int): d['count'] = d['frames']; d['frames'] = [0, d['frames'] - 1]; d['on the take'] = True; d['made up'] = []
n0, n1 = d['frames']
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '192k', mp3], check=True)
openly = json.load(open('openly%s.json' % q)); L = []; A = L.append
A(f'# Pinball sequence {q}, lay {lay}: sound sheet\n')
A(f'By the sound helper (/root/b_sound_builder), December 4, 2026, clock read {clock}. Labels: MEASURED, STATED, UNKNOWN.\n')
A('UNHEARD: no person has heard this file and I cannot hear. Every number below is MEASURED on the file; how it sounds is UNKNOWN. Made free from the kept sounds and by code; no paid call; no sound in git. Whether it lies under a rough pass is for the director to say, not for me.\n')
desc = sys.argv[3] if len(sys.argv) > 3 else 'the one clock (wip/scene-pinball e218ee79 over the take of head b5234ebc)'
if d.get('on the take'): A(f"ON THE TAKE, {desc}: n {n0} to {n1}, {d['count']} frames ({d['count'] / 60:.3f} s). His speed, where he is and the film's rate are read from the take frame by frame" + (f". MADE UP by me: {', '.join(d['made up'])}.\n" if d.get('made up') else "; nothing is made up.\n"))
elif d.get('frames read from the take (speed, carried, rate), first and last'): A(f"PARTLY ON THE TAKE, {desc}: n {n0} to {n1}, {d['count']} frames ({d['count'] / 60:.3f} s). LAWFUL from n {d['frames read from the take (speed, carried, rate), first and last'][0]} to {d['frames read from the take (speed, carried, rate), first and last'][1]}: there his speed, where he is and the film's rate are read from the take frame by frame and the names are the take's own. PAST IT ON TARGETS, NOT LAWFUL: the frames of the names are the stand-in's targets, and MADE UP by me, because there is no take for those frames: {', '.join(d['made up'])}. When the rest of the span is lawful it is laid again on the take.\n")
else: A(f"ON TARGETS, NOT LAWFUL, {desc}: n {n0} to {n1}, {d['count']} frames ({d['count'] / 60:.3f} s). The frames of the names are the stand-ins' targets. MADE UP by me, because there is no take for these frames: {', '.join(d['made up'])}. When the span is lawful it is laid again on the take.\n")
if d.get('stand-in'): L[-1] = f"{d['stand-in']} {desc}: n {n0} to {n1}, {d['count']} frames ({d['count'] / 60:.3f} s). MADE UP by me: {', '.join(d['made up'])}.\n"
A('## The names it hangs on\n'); A(', '.join(f'{k} {v}' for k, v in d['ev'].items()) + '.\n')
A('## SAID OPENLY\n')
for s in openly: A('- ' + s)
A('\n## Every number, MEASURED on the file (dBFS unless said)\n')
skip = ('file', 'sha256', 'ev', 'frames', 'count', 'on the take', 'made up', 'stand-in')
for k, v in d.items():
    if k not in skip: A(f"- {k}: {json.dumps(v) if isinstance(v, (dict, list)) else v}")
A('\n## Files\n')
for f in (wav, mp3): A(f"- {f}: {os.path.getsize(f):,} bytes, sha256 {h(f)}")
A(f"- seq{q}.json: {os.path.getsize('seq%s.json' % q):,} bytes, sha256 {h('seq%s.json' % q)}")
out = f'PINBALL-SEQ-{q}_LAY-{lay}_sound-sheet.md'; open(out, 'w').write('\n'.join(L).replace('"', '') + '\n')
for f in (out, wav, mp3, 'seq%s.json' % q): print(f, os.path.getsize(f), h(f))
