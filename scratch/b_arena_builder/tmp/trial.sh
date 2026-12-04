# usage: trial.sh TAG FRAME   (TAG must be new for that frame)
cd /tmp/smk
if rg -q "smk $1 $2 $2 1 EXIT" /tmp/jq.log; then echo "TAG USED"; exit 3; fi
npx tsc --noEmit -p . >/tmp/tsc.out 2>&1; echo "TSC EXIT $? $(date -u +%H:%M:%SZ)"
df -BM --output=avail,target /home/user/workspace | tail -1
flock /tmp/jobs.lock sh -c "printf 'sh sh /tmp/seqrunp.sh /tmp/smk $1 $2 $2 1\n' >> /tmp/jobs.txt"
until rg -q "smk $1 $2 $2 1 EXIT" /tmp/jq.log; do sleep 4; done; tail -1 /tmp/jq.log
python3 /tmp/count4.py $1,Jp $2 | head -5; python3 /tmp/lostmap.py $1 $2; python3 /tmp/ring.py $1 Jp $2 | tail -2
