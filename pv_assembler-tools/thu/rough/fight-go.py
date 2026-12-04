#!/usr/bin/env python3
# fight-go.py : lays the two fight files from fight/pieces.json {"1": span.mp4 of renderer 1, ...} (a missing key = a card). Out dir fight/.
import json, subprocess, sys, time, os
D = __import__('os').environ.get('FIGHT_D', '/tmp/thu/rough/fight'); S = '/home/user/.perplexity/attachments/6e03674bc52b432c9882a5eac7f078ec'; J = '/tmp/thu/p55/out/preview55-silent-words-crf28.mp4'
P = json.load(open(f'{D}/pieces.json')); picks_wav = P.get('picks_wav', f'{S}/FIGHT-PASS-1_WITH-DIRECTORS-PICKS_bars-1-to-55_TRACK-AND-OUR-SOUNDS_48k_UNHEARD.wav'); tag = P.get('tag', ''); PF = int(P.get('picks_from', 6548))  # picks_from: the played frame the PICKS file starts on (6548; pass 5: 6530)
def run(cmd, log, cwd=None):
    t = time.time(); r = subprocess.run(cmd, cwd=cwd, stdout=open(log, 'w'), stderr=subprocess.STDOUT)
    print(f'EXIT {os.path.basename(log)[:-4]} {r.returncode} {time.strftime("%H:%M:%S UTC", time.gmtime())} took {time.time() - t:.0f} s', flush=True); return r.returncode
def seg(k, n0, only=None, name=None):
    a, b = only if only else (n0, n0 + 480)
    if str(k) in P:
        s = {"piece": P[str(k)], "n0": n0}
        if only: s["only"] = only
        return s
    return {"card": f"no picture yet\n{name or 'span ' + str(k)}, scene frames {a} to {b}", "n0": a, "n1": b}
plain = [seg(k, 486 * (k - 1)) for k in range(1, 13)]
tail = all(str(k) in P for k in (13, 14, 15, 16))
if tail:
    x = [seg(k, 486 * (k - 1)) for k in range(1, 10)] + [seg(13, 4374, [4374, 4566]), seg(10, 4374, [4572, 4680]), seg(13, 4488, [4686, 4818]), seg(14, 4824), seg(15, 5160), seg(16, 5496)]
else: x = plain
json.dump({"out": f"{D}/plain.mp4", "crf": 14, "segments": plain}, open(f'{D}/A-plain.json', 'w')); json.dump({"out": f"{D}/basex.mp4", "crf": 14, "segments": x}, open(f'{D}/A-basex.json', 'w'))
ok = run(['python3', 'rough.py', f'{D}/A-plain.json'], f'{D}/A-plain.log') == 0 and run(['python3', 'rough.py', f'{D}/A-basex.json'], f'{D}/A-basex.log') == 0
if not ok: sys.exit(1)
w = 0
for n in ('plain', 'basex'):
    w |= run(['node', 'tools/scene-captions.mjs', '--scene', 'fight', '--onto', f'{D}/{n}.mp4', '--from', '0', '--step', '6', '--out', f'{D}/{n}-words.mp4'], f'{D}/B-{n}.log', cwd='/tmp/thu/rough/cap/tree')
X = '' if w == 0 else '-WITHOUT-WORDS'; sfx = '-words' if w == 0 else ''
json.dump({"out": f"{D}/fight-rough-BASE-from-the-page-break-no-added-bar{X}{tag}.mp4", "sound": {"wav": P.get("base_wav", f"{S}/FIGHT-PASS-1_BASE_from-5.1_no-bar-45_TRACK-AND-OUR-SOUNDS_48k_UNHEARD.wav"), "start": 0.0}, "segments": [{"piece": f"{D}/basex{sfx}.mp4", "n0": 0, "count": 972, "drop": [4572, 4680]}]}, open(f'{D}/C1.json', 'w'))
json.dump({"out": f"{D}/fight-rough-WITH-DIRECTORS-PICKS-bars-1-4-and-bar-45{X}{tag}.mp4", "sound": {"wav": picks_wav, "start": P.get("picks_break", 7.875) - (7004 - PF) / 60}, "segments": [{"held": J, "from": PF, "to": 6998, "step": 6}, {"piece": f"{D}/plain{sfx}.mp4", "n0": 0, "count": 972}]}, open(f'{D}/C2.json', 'w'))
run(['python3', 'rough.py', f'{D}/C1.json'], f'{D}/C1.log'); run(['python3', 'rough.py', f'{D}/C2.json'], f'{D}/C2.log')
print('tail with the clock\'s drop used:', tail, '| words laid:', w == 0)
for l in ('A-plain', 'A-basex', 'C1', 'C2'): print(open(f'{D}/{l}.log').read().strip())
