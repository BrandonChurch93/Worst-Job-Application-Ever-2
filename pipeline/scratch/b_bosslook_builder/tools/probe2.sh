#!/bin/bash
# usage: probe2.sh JOINFILE OUTDIR SCRIPTFILE <scene-frames args...>   (SCRIPTFILE is sourced inside the tree after the join and the uncommitted diff are laid)
cd /home/user/workspace/fight || exit 1
J=$(cat "$1"); O="$2"; S="$3"; shift 3
git diff > /tmp/work.patch
git checkout -q -- . && git checkout -q --detach "$J" && { [ -s /tmp/work.patch ] && git apply /tmp/work.patch; }
bash "$S"; git diff --stat | tail -4
rm -rf "$O"; timeout 270 node tools/scene-frames.mjs --scene fight "$@" --out "$O" 2>&1 | tail -1 | cut -c1-160
git checkout -q -- . && git checkout -q wip/b_bosslook_builder && { [ -s /tmp/work.patch ] && git apply /tmp/work.patch; }
git status --short
