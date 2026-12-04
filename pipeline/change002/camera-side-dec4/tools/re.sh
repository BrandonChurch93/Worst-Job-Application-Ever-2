cd /home/user/workspace/wja
git stash -q; echo "STASH EXIT $? $(git status --short | rg -v '^\?\?' | wc -l)"
bash /tmp/k1/scrm.sh 9920,9929,10084,10090,10150 /tmp/k1/ref57 | sed 's/CHAIN DONE/REF DONE/'
git stash pop -q; echo "POP EXIT $? $(git status --short | rg -v '^\?\?' | wc -l)"
bash /tmp/k1/scrm.sh 9670,9760,9920,9929,9930,9937,9950,9957,9966,9975,9977,9987,9997,10008,10018,10030,10040,10050,10062,10083,10084,10090,10150,10200 /tmp/k1/r4 | sed 's/CHAIN DONE/NEW DONE/'
echo CHAIN DONE
