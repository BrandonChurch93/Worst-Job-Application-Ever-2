# lens-sheet.py DIR OUT BX BY "label" head.txt : five frames whole at 480, 6587 with him at film px, 6585 and 6591 and 6600 at 320
import sys, json, subprocess
d, out, bx, by, lab, headf = sys.argv[1:7]; bx = int(bx); by = int(by)
n = {6585: '30.45', 6586: '30.47', 6587: '30.48', 6588: '30.50', 6589: '30.52', 6590: '30.53', 6591: '30.55', 6600: '30.70'}
W = [0, 0, 1920, 1080]; t = []
for i, f in enumerate([6586, 6587, 6588, 6589, 6590]):
    t.append(['%s/ab-%s.png' % (d, n[f]), W, 0.25, (i % 2) * 480, (i // 2) * 288, '%d draft, whole at 480, %s' % (f, lab)])
t.append(['%s/ab-%s.png' % (d, n[6587]), [bx - 240, by - 135, bx + 240, by + 135], 1, 480, 576, '6587 draft, him at film px (480 by 270 cut), %s' % lab])
for i, f in enumerate([6585, 6591, 6600]):
    t.append(['%s/ab-%s.png' % (d, n[f]), W, 1 / 6, i * 320, 864, '%d draft, whole at 320, %s' % (f, lab)])
json.dump({'w': 960, 'head': [l.rstrip('\n') for l in open(headf)], 'tiles': t}, open('/tmp/spec-lens.json', 'w'))
print(subprocess.run(['python3', '/tmp/sheetp.py', '/tmp/spec-lens.json', out], capture_output=True, text=True))
