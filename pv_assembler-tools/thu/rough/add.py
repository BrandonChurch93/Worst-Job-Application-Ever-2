#!/usr/bin/env python3
# add.py K PATH [note] : checks a renderer's span.mp4 and enters it in fight/pieces.json and renderers.md
import sys, json, subprocess, hashlib, time
import os; FD = os.environ.get('FIGHT_D', '/tmp/thu/rough/fight'); k, p = sys.argv[1], sys.argv[2]; note = ' '.join(sys.argv[3:])
n = int(subprocess.check_output(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', p]).decode().strip().strip(','))
wh = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'csv=p=0', p]).decode().strip()
b = open(p, 'rb').read(); md5 = hashlib.md5(b).hexdigest(); want = 81 if int(k) <= 12 else 56
P = json.load(open(FD + '/pieces.json')); ok = n == want and wh.startswith('960,540')
if ok: P[k] = p; json.dump(P, open(FD + '/pieces.json', 'w'), indent=1)
line = f"| {k} | SPAN {'IN' if ok else 'NOT AS AWAITED'} {time.strftime('%H:%MZ', time.gmtime())}: {n} pictures ({want} awaited), {wh}, {len(b)} bytes, md5 {md5[:8]}; {note} |"
open('renderers.md', 'a').write(line + '\n'); print(line); print('in:', sorted(int(x) for x in P if x.isdigit()), 'missing:', [x for x in range(1, 17) if str(x) not in P])
