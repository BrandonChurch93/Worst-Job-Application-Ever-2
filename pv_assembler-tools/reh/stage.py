# stage.py SRC_DIR... -> /tmp/reh/stage/pieces: each page chunk (<page>-preview-draft.mp4 + .json) is linked under its range name
# <page>-<first>-<last>-preview-draft.mp4 with its record beside it; loose pieces are linked as they are. No file is opened for writing.
import json, os, re, sys
out = '/tmp/reh/stage/pieces'; os.makedirs(out, exist_ok=True)
for f in os.listdir(out): os.remove(os.path.join(out, f))
for src in sys.argv[1:]:
    for base, _, names in os.walk(src):
        for n in sorted(names):
            if not n.endswith('.mp4'): continue
            p = os.path.join(base, n); r = p[:-4] + '.json'
            if not os.path.exists(r): print('NO RECORD', p); continue
            if re.match(r'^[\w.-]+?-\d{6}-\d{6}-preview-draft\.mp4$', n): name = n
            else:
                rec = json.load(open(r)); w = rec['what']['film']
                last = w['first'] + (rec['frames'] - 1) * w['step']
                name = f"{w['unit']}-{w['first']:06d}-{last:06d}-preview-draft.mp4"
            for a, b in ((p, name), (r, name[:-4] + '.json')):
                d = os.path.join(out, b)
                if os.path.lexists(d): print('TWICE', b); continue
                os.symlink(os.path.abspath(a), d)
            print('staged', name, '<-', p)
