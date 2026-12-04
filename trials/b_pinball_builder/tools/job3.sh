cd /home/user/workspace/wjae
git stash -u -q && echo "stashed: $(git status --short | wc -l) changed" 
node pipeline/change002/pinball-frames.mjs --at 23.5668,23.6001 --format hd --tier final --name g --tiles /tmp/f-head; echo "head render exit $?"
git stash pop -q && git status --short
node pipeline/change002/pinball-frames.mjs --at 23.5668,23.6001 --format hd --tier final --name g --tiles /tmp/f-trial; echo "trial render exit $?"
