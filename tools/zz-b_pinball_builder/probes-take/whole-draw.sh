#!/bin/bash
# usage: draw.sh LABEL alone|run frames...   (film frames)
cd /tmp/pw
label=$1; mode=$2; shift 2
mkdir -p out/whole/$label
if [ "$mode" = alone ]; then
  for f in "$@"; do
    node tools/scene-frames.mjs --scene pinball --film-frames $f --out out/whole/$label >> out/whole/$label.log 2>&1
    echo "EXIT $label $f $? $(date -u +%H:%M:%S)" >> out/whole/$label.log
  done
else
  node tools/scene-frames.mjs --scene pinball --film-frames $(IFS=,; echo "$*") --out out/whole/$label >> out/whole/$label.log 2>&1
  echo "EXIT $label run $? $(date -u +%H:%M:%S)" >> out/whole/$label.log
fi
