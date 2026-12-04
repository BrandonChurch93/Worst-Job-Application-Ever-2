cd /home/user/workspace/wjae
rm -rf /tmp/h31
git stash -q || exit 9
node pipeline/change002/pinball-frames.mjs --at 22.7668,22.8001,23.1668 --format hd --tier review --name a --tiles /tmp/h31 2>&1 | tail -1
git stash pop -q
git diff --stat | tail -1
