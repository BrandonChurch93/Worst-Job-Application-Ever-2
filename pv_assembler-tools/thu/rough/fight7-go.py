#!/usr/bin/env python3
# fight6-go.py : pass 7 - ONE film, WITH DIRECTORS' PICKS, from $FIGHT_D/pieces.json {"1": span.mp4 of renderer 1, ...} (a missing key = a card) and fight7-spans.json.
import json, subprocess, sys, time, os
D = os.environ.get('FIGHT_D', '/tmp/thu/rough/fight7'); J = '/tmp/thu/p55/out/preview55-silent-words-crf28.mp4'
P = json.load(open(f'{D}/pieces.json')); S = json.load(open('/tmp/thu/rough/fight7-spans.json')); tag = P.get('tag', ''); PF = int(P.get('picks_from', 6530)); wav = P['picks_wav']
def run(cmd, log, cwd=None):
    t = time.time(); r = subprocess.run(cmd, cwd=cwd, stdout=open(log, 'w'), stderr=subprocess.STDOUT)
    print(f'EXIT {os.path.basename(log)[:-4]} {r.returncode} {time.strftime("%H:%M:%S UTC", time.gmtime())} took {time.time() - t:.0f} s', flush=True); return r.returncode
segs = []
for k in range(1, 17):
    a, b, c = S[str(k)]
    segs.append({"piece": P[str(k)], "n0": a} if str(k) in P else {"card": f"no picture yet\nspan {k}, scene frames {a} to {b}", "n0": a, "n1": b})
json.dump({"out": f"{D}/plain.mp4", "crf": 14, "segments": segs}, open(f'{D}/A-plain.json', 'w'))
if run(['python3', 'rough.py', f'{D}/A-plain.json'], f'{D}/A-plain.log') != 0: sys.exit(1)
w = run(['node', 'tools/scene-captions.mjs', '--scene', 'fight', '--onto', f'{D}/plain.mp4', '--from', '0', '--step', '6', '--out', f'{D}/plain-words.mp4'], f'{D}/B-plain.log', cwd='/tmp/thu/rough/cap/tree')
X = '' if w == 0 else '-WITHOUT-WORDS'; sfx = '-words' if w == 0 else ''
out = f"{D}/fight-rough-WITH-DIRECTORS-PICKS-bars-1-4-and-bar-45{X}{tag}.mp4"
json.dump({"out": out, "sound": {"wav": wav, "start": P.get("picks_break", 7.875) - (7004 - PF) / 60}, "segments": [{"held": J, "from": PF, "to": 6998, "step": 6}, {"piece": f"{D}/plain{sfx}.mp4", "n0": 0, "count": 972}]}, open(f'{D}/C2.json', 'w'))
r = run(['python3', 'rough.py', f'{D}/C2.json'], f'{D}/C2.log')
print('words laid:', w == 0, '| cards for spans:', [k for k in range(1, 17) if str(k) not in P], '| out:', out); sys.exit(r)
