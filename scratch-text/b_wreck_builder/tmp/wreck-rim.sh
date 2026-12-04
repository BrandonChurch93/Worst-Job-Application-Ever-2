# rim: the Lead's order of 11:45 PM MT. On a scratch copy of the tip a4eee659 (wreck/tip-a4, hard links; film order = wiring's seven-and-wait-j23.json), played 12608 at the
# draft setting, the wounds files put back one commit at a time, newest first; each state counted on cap and ring against the boss helper's cb4be3a6 picture of file 10083.
G=/home/user/workspace/wja-scratch/c8/wreck-wt
T=/home/user/workspace/wja-scratch/c8/wreck/tip-a4
S=/home/user/workspace/wja-scratch/c8/wreck/s47/rim
OV=/home/user/.perplexity/attachments/4799d8f534fd4a03b36161ff9ff0c771/seven-and-wait-j23.json
mkdir -p $S
cat $OV > $T/src/film-order.json.wnew && mv $T/src/film-order.json.wnew $T/src/film-order.json
state() { # name commit
  local name=$1 c=$2
  for f in arrow feet furrow index pairs plan walk; do p=src/arena/wounds/$f.ts
    if git -C $G cat-file -e "$c:$p" 2>/dev/null; then git -C $G show "$c:$p" > $T/$p.wnew && mv $T/$p.wnew $T/$p; else rm -f $T/$p; fi
  done
  rm -rf $T/dist $T/out/work/build-info.json
  a=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); echo "free before $name: $a MB"; if [ "$a" -lt 850 ]; then echo "under 850: not drawn"; echo "EXIT 3"; exit 3; fi
  ( cd $T && WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/$name --frames ${3:-12608} --format preview --tier draft ) > /tmp/wreck-rim-$name.log 2>&1
  rc=$?; echo "$name RENDER EXIT $rc"; grep -E "^frame |rror" /tmp/wreck-rim-$name.log | head -4 | cut -c1-200
  for g in $S/$name/f*.png; do [ -f "$g" ] && python3 -I /tmp/wreck-rimcount.py $g "COUNT $name $(basename $g)"; done
  TZ=America/Boise date +"   at %I:%M %p MT"
}
state R4-as-4426341e 4426341e
state R6-as-cb4-wounds 43b0d557
state R5-as-8e5467a5 8e5467a5
state R0-tip a4eee659
state R2-as-7cbd4bb4 7cbd4bb4
state R3-as-91e46bae 91e46bae
state R1-as-3fd15acc 3fd15acc
for f in arrow feet furrow index pairs plan walk; do p=src/arena/wounds/$f.ts; git -C $G show "a4eee659:$p" > $T/$p.wnew && mv $T/$p.wnew $T/$p; done; rm -rf $T/dist $T/out/work/build-info.json; echo "tree back at the tip's wounds"
echo "RIM DONE"
