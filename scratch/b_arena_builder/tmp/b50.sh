d() { # dir, frame, out
  cd $1
  npm run -s seq -- --first $2 --last $2 --tier draft --format hd --force >> /tmp/b50.log 2>&1
  mv out/work/seq/frame-0*$2-hd-draft.png $3 2>> /tmp/b50.log
}
for F in 10106 10166 10250; do d /home/user/workspace/wjae $F /tmp/s50-$F-mine.png; done
for F in 10106 10166 10250; do d /tmp/c8s-head $F /tmp/s50-$F-join.png; done
echo ALLDONE >> /tmp/b50.log
