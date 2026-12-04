import sys
from PIL import ImageFont
R=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',int(sys.argv[1]))
for l in sys.argv[2].split('|'): print(int(R.getlength(l)), l[:50])
