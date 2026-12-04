until grep -q "^EXIT" /tmp/wreck-x5.log; do sleep 10; done
free=$(df -m / | tail -1 | awk '{print $4}'); echo "free $free MB"
if [ "$free" -lt 800 ]; then echo "STOP under 800 MB"; echo "EXIT 9"; exit 9; fi
cd /home/user/workspace/wja-scratch/c8/wreck/clean-cb4
sed -i 's/\(m\|s\)\.castShadow = true/\1.castShadow = false/' src/arena/wounds/index.ts
echo "scratch lines changed in the clean copy: $(git diff --stat | tail -1)"
WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames.mjs --out /home/user/workspace/wja-scratch/c8/wreck/s47/x7 --frames 10069,10060 --format preview --tier draft
echo "RENDER EXIT $?"
git checkout -- src/arena/wounds/index.ts
echo "clean copy changed files after: $(git status --short | wc -l)"
echo "EXIT 0"
