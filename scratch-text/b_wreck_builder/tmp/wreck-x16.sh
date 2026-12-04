# x16: waits for x15. Then (1) the join's 10069 again from the clean copy; (2) in my worktree, no patch: the cause frames of 10069 and 10082 (all of mine off, puffs off, column off), then the heat's third draw h3.
until grep -q "^EXIT" /tmp/wreck-x15.log; do sleep 10; done
S=/home/user/workspace/wja-scratch/c8/wreck/s47
W=/home/user/workspace/wja-scratch/c8/wreck-wt
K=/home/user/workspace/wja-scratch/c8/wreck/clean-cb4
chk() { free=$(df -m / | tail -1 | awk '{print $4}'); echo "$1 free $free MB"; if [ "$free" -lt 850 ]; then echo "STOP under 850 MB"; echo "EXIT 9"; exit 9; fi; }
cd $K; [ "$(git status --short | wc -l)" != "0" ] && { echo "CLEAN COPY NOT CLEAN"; echo "EXIT 8"; exit 8; }
chk b17b
WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/b17 --frames 10069 --format preview --tier draft
echo "b17b RENDER EXIT $? changed after $(git status --short | wc -l)"
cd $W; chk h3
WT=$PWD node /home/user/workspace/wja-scratch/c8/wreck/frames2.mjs --out $S/h3 --frames ${F:-10069@all,10069@puff,10069@smoke,10082@puff,10069,10106,10238,10082,10370} --format preview --tier draft
echo "h3 RENDER EXIT $?"
echo "outside wounds: $(git status --porcelain | grep -v 'src/arena/wounds/' | grep -v 'tests/c8-wounds' | tr '\n' ' ')"
echo "EXIT 0"
