cd /home/user/workspace/wjae
AT=$(python3 -c "print(','.join('%.4f'%((f-4758)/60+0.0001) for f in (6904,6906,6908,6909,6911,6914,6916)))")
run() {
  sed -i "s/fill: 0.1, whole: [01] }/fill: 0.1, whole: $1 }/" src/table/burst.ts
  sed -i "s/SAVE_BLOW = { within: 0.05, long: [01] }/SAVE_BLOW = { within: 0.05, long: $1 }/" src/pages/step3/finale.ts
  grep -o "whole: [01] }" src/table/burst.ts; grep -o "SAVE_BLOW = {[^}]*}" src/pages/step3/finale.ts
  rm -rf /tmp/fr$1; mkdir -p /tmp/fr$1
  node pipeline/change002/pinball-frames.mjs --at $AT --format preview --tier draft --name fa --tiles /tmp/fr$1 2>&1 | tail -1
  python3 /tmp/facerim.py /tmp/fq-discs.json /tmp/fr$1/fa | cut -c1-200
}
run 0
run 1
