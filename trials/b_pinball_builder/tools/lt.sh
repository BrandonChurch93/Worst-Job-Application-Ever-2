cd /home/user/workspace/wjae
AT=$(python3 -c "print(','.join('%.4f'%((f-4758)/60+0.0001) for f in (5541,5547,5548,5550)))")
for v in 0.8 1.1; do
  sed -i "s/LAUNCH = { turn: [0-9.]*,/LAUNCH = { turn: $v,/" src/pages/step3/launch.ts; grep -o "LAUNCH = {[^}]*}" src/pages/step3/launch.ts
  rm -rf /tmp/lt$v; mkdir -p /tmp/lt$v
  node pipeline/change002/pinball-frames.mjs --at $AT --format preview --tier draft --name la --tiles /tmp/lt$v 2>&1 | tail -1
  python3 /tmp/mk.py /tmp/lt$v /tmp/lt$v-sheet.png 4 375 "ride view, turn $v kick -0.06"
done
python3 -c "
from PIL import Image
a=Image.open('/tmp/lt0.8-sheet.png'); b=Image.open('/tmp/lt1.1-sheet.png')
S=Image.new('RGB',(a.width,a.height+b.height)); S.paste(a,(0,0)); S.paste(b,(0,a.height)); S.save('/tmp/lt-sheet.png'); print(S.size)"
