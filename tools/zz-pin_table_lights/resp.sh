cd /home/user/workspace/wjae
for c in "0 1" "0.01 1" "0.03 1" "0.1 1" "0.3 1" "1 1" "0.1 0" "0.1 0.5" "1 0"; do
  set -- $c
  sed -e "s/__L__/$1/" -e "s/__H__/$2/" /tmp/kit-st.ts > src/scenes/pinball/kit/table-lights.ts
  f=$(free -m | sed -n 2p | awk '{print $4}'); [ $f -lt 850 ] && { echo LOW $f; break; }
  rm -rf /tmp/RS; node tools/scene-frames.mjs --scene pinball --film-frames 4078 --out /tmp/RS > /tmp/RS.log 2>&1
  cp /tmp/RS/f004078.png /tmp/resp-$1-$2.png
  python3 -c "
import numpy as np; from PIL import Image
print('L $1 H $2 mean %.1f' % np.asarray(Image.open('/tmp/resp-$1-$2.png').convert('RGB')).astype(float).mean())"
done
