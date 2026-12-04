#!/usr/bin/env python3
# proof.py PLAN.json : the fight director's PROOF CLIP (8:09 AM Dec 4): moments x three ways side by side, every frame, 60 a second, each moment twice, silent.
# PLAN = {"out": path, "ways": [["P6","as in pass 6"],["R","inside his own range"],["ONE","at exactly 1.00"]],
#         "moments": [{"name": "the uppercut of bar 25, beat 1", "crop": [x,y,w,h], "files": {"P6": mp4, "R": mp4, "ONE": mp4}, "frames": 61}], "crf": 12}
import json, subprocess, sys, os, time
from PIL import Image, ImageDraw, ImageFont
P = json.load(open(sys.argv[1])); D = os.path.dirname(P['out']); B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
GAP, HEAD = 6, 64; parts = []
for mi, m in enumerate(P['moments']):
    x, y, w, h = m['crop']; W = 3 * w + 2 * GAP; W += W % 2; H = HEAD + h; H += H % 2
    card = Image.new('RGB', (W, H), (16, 16, 16)); d = ImageDraw.Draw(card)
    d.text((8, 4), m['name'], font=ImageFont.truetype(B, 22), fill=(255, 255, 255))
    for i, (k, lab) in enumerate(P['ways']): d.text((i * (w + GAP) + 8, 34), lab, font=ImageFont.truetype(R, 22), fill=(255, 255, 255))
    cp = f'{D}/card-{mi}.png'; card.save(cp)
    ins = []
    for k, lab in P['ways']: ins += ['-i', m['files'][k]]
    # the three films are the clock (the card is laid over them, never under: a looped card as the main input doubled frames, MEASURED 8:34 Dec 4)
    f = ';'.join(f'[{i}:v]crop={w}:{h}:{x}:{y}[c{i}]' for i in range(3))
    f += f';[c0][c1][c2]xstack=inputs=3:layout=0_0|{w+GAP}_0|{2*(w+GAP)}_0:fill=0x101010[s];[s]pad={W}:{H}:0:{HEAD}:color=0x101010[p];[3:v]crop={W}:{HEAD}:0:0[hd];[p][hd]overlay=0:0:eof_action=repeat,format=yuv420p[v]'
    o = f'{D}/moment-{mi}.mp4'
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-i', cp, '-filter_complex', f, '-map', '[v]', '-frames:v', str(m['frames']), '-fps_mode', 'passthrough', '-c:v', 'libx264', '-crf', str(P.get('crf', 12)), '-preset', 'medium', o])
    print(f'EXIT moment {mi} {r.returncode}', flush=True)
    if r.returncode: sys.exit(1)
    parts += [o, o]
# all moments must share one size: pad to the largest
sizes = [tuple(map(int, subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', o]).decode().strip().split(','))) for o in parts]
MW, MH = max(s[0] for s in sizes), max(s[1] for s in sizes)
ins = []; f = ''
for i, o in enumerate(parts): ins += ['-i', o]; f += f'[{i}:v]pad={MW}:{MH}:(ow-iw)/2:0:color=0x101010,setsar=1[p{i}];'
f += ''.join(f'[p{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=1:a=0,format=yuv420p[v]'
r = subprocess.run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', f, '-map', '[v]', '-r', '60', '-c:v', 'libx264', '-crf', str(P.get('crf', 12)), '-preset', 'medium', '-an', P['out']])
print(f"EXIT proof.py {r.returncode} {time.strftime('%H:%M:%S UTC', time.gmtime())} {P['out']} {MW}x{MH}"); sys.exit(r.returncode)
