# python3 tmp/m70s.py BASE MINE frames...  : the short line of m70 (run from .../wreck)
import subprocess, sys, re
for f in sys.argv[3:]:
    t = subprocess.run(['python3', 'tmp/m70.py', sys.argv[1], sys.argv[2], f], capture_output=True, text=True).stdout.strip().splitlines()[-1]
    g = lambda k: (re.search(r"'" + k + r"': (\([^)]*\)|[^,}]*)", t) or [None, None])[1]
    print(f, 'face', g('f_face'), 'word', g('f_word'), 'housing edge', g('f_edge'), 'ring', g('f_ring'), 'letters', g('letters'), 'words10', g('words10'), 'figure', g('arrow'), 'of', g('arrowpx'), 'fig ring', g('arrow10'), 'word px', g('word'), 'pieces', g('pieces'), 'face colour', g('facecol'))
