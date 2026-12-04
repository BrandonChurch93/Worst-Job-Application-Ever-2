set -e
cd /home/user/workspace/wja
T="Co-authored-by: Perplexity <noreply@perplexity.ai>"
c() { # file, message
  cp "$1" src/scenes/pinball/kit/fx-pay.ts
  npx tsc --noEmit -p . > /tmp/tsc-lc.log 2>&1 || { echo "TSC FAIL $1"; tail -5 /tmp/tsc-lc.log; exit 1; }
  git add src/scenes/pinball/kit/fx-pay.ts
  git -c user.name="Brandon Church" -c user.email="200545962+BrandonChurch93@users.noreply.github.com" commit -q -m "$2

$T"
  echo "$(git log -1 --format='%h %an <%ae> | %cn') amp=$(git log -1 --format=%B | grep -c -e 'lt;' -e 'gt;' -e 'amp;' -e '&' || true) trailer=$(git log -1 --format=%B | grep -c 'Co-authored-by') md5=$(md5sum < src/scenes/pinball/kit/fx-pay.ts | cut -c1-8)"
}
c /tmp/fx-c1.ts "pinball pay-out: the hole in the front stays open, the roof's burst flung from its rim"
c /tmp/fx-c2.ts "pinball pay-out: no coin on the lane before him on the run down"
c /tmp/fx-c3.ts "pinball pay-out: a floor's flash lies on its windows to both sides of him, its coins pour at his row"
c /tmp/fx-c4.ts "pinball pay-out, the pipe: the same few coins go past him, flat at the wall beside him"
git status --short | head -3; git log --oneline -5
