set -o pipefail
L=/tmp/fl/sky.log
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 950 ] && { echo "STOP disk $avail" >> $L; exit 9; }
rm -rf /tmp/sk; cp -a /tmp/m1 /tmp/sk
F=7601,7602,7610,7620,7640,7644,7645,7650,7660,7680,7699,7700,7701,7720
T=6,15,24,27.5,30,33,36,38,41,45,50
prev=efccfe7c
for c in a04eb18d e1611833 837582cd 22ef551e aa9abbb7 8d8652f3; do
  for f in $(git -C /tmp/dr diff --name-only $prev $c -- src tests); do mkdir -p /tmp/sk/$(dirname $f); git -C /tmp/dr show $c:$f > /tmp/sk/$f; done
  prev=$c
  [ $c = 22ef551e ] && continue
  cd /tmp/sk && node scratch-frames.mjs --frames $F --out /tmp/fl/sky-$c --format preview --tier draft >> $L 2>&1; echo "EXIT sky-$c $? $(date -u)" >> $L
  case $c in e1611833|837582cd|8d8652f3) cd /tmp/sk && node scratch-live.mjs --at $T --live high --out /tmp/fl/sky-live-$c --format preview >> $L 2>&1; echo "EXIT sky-live-$c $? $(date -u)" >> $L; python3 /tmp/fl/cmpdir.py /tmp/fl/mend-live-gated /tmp/fl/sky-live-$c >> $L 2>&1; echo "EXIT sky-live-0px-$c $? $(date -u)" >> $L;; esac
done
