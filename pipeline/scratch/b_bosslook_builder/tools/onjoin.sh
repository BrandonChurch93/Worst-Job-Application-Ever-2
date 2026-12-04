#!/bin/bash
# usage: onjoin.sh JOINFILE OUTDIR <scene-frames args...>
cd /home/user/workspace/fight || exit 1
J=$(cat "$1"); O="$2"; shift 2
git diff > /tmp/work.patch
git checkout -q -- . && git checkout -q --detach "$J" && { [ -s /tmp/work.patch ] && git apply /tmp/work.patch; }
rm -rf "$O"; timeout 270 node tools/scene-frames.mjs --scene fight "$@" --out "$O" 2>&1 | tail -1 | cut -c1-160
git checkout -q -- . && git checkout -q wip/b_bosslook_builder && { [ -s /tmp/work.patch ] && git apply /tmp/work.patch; }
git status --short
